# Deadlock — JavaScript vs Java

> Companion to [09-deadlock.md](../../geeksforgeeks-notes/14-multithreading/09-deadlock.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JS has no threads blocking on monitors in normal code, so the classic Java deadlock looks different: two **async** flows each `await` a lock the other holds. Nothing blocks the thread — the two Promises just never settle. Workers that block with `Atomics.wait` can deadlock the "real" way.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| What gets stuck | Promises that never settle (async locks), or workers in `Atomics.wait` | threads in `BLOCKED` / `WAITING` state |
| What you notice | the program **exits early** with work undone (or hangs if a timer/worker is alive) | the program **hangs** forever |
| Built-in detector | none (Node 20+ warns about an unsettled top-level `await`, exit code 13) | `ThreadMXBean.findDeadlockedThreads()`, `jstack`, `jcmd Thread.print` |
| Main fix | same lock order everywhere | same lock order everywhere |
| Give-up fix | `Promise.race` with a timer / `AbortSignal` | `tryLock(timeout)` and release what you hold |

## 1. The classic cycle: locks taken in opposite order

**JavaScript**
```js
class Lock {
  #locked = false;
  #waiters = [];
  acquire() {
    if (!this.#locked) { this.#locked = true; return Promise.resolve(); }
    return new Promise((r) => this.#waiters.push(r));
  }
  release() { const n = this.#waiters.shift(); if (n) n(); else this.#locked = false; }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const fork = new Lock(), knife = new Lock();

async function asha() { await fork.acquire(); await pause(5); await knife.acquire(); return "Asha ate"; }
async function ravi() { await knife.acquire(); await pause(5); await fork.acquire(); return "Ravi ate"; }

const both = Promise.all([asha(), ravi()]);
const watchdog = pause(100).then(() => "stuck: each waits for the other's lock");
console.log(await Promise.race([both, watchdog]));
// stuck: each waits for the other's lock
```

**Java**
```java
import java.lang.management.*;

void sleepQuietly() { try { Thread.sleep(50); } catch (InterruptedException e) { } }

Object fork = new Object(), knife = new Object();
Thread asha = new Thread(() -> {
    synchronized (fork) { sleepQuietly(); synchronized (knife) { System.out.println("Asha ate"); } }
}, "asha");
Thread ravi = new Thread(() -> {
    synchronized (knife) { sleepQuietly(); synchronized (fork) { System.out.println("Ravi ate"); } }
}, "ravi");

asha.setDaemon(true); ravi.setDaemon(true);   // so the JVM can still exit
asha.start(); ravi.start();
Thread.sleep(300);
long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
System.out.println("deadlocked threads: " + ids.length);         // deadlocked threads: 2
System.out.println(asha.getState() + " " + ravi.getState());     // BLOCKED BLOCKED
```

**What changed:** the cause is identical (circular wait). In Java two real threads sit in `BLOCKED` and the JVM can find the cycle; in JS the "threads" are suspended async functions and nothing can detect it — a watchdog timer is the only way to notice.

## 2. What happens to the whole program

**JavaScript**
```js
import { spawnSync } from "node:child_process";

// A child Node process that awaits a Promise nobody will ever resolve.
const child = spawnSync(process.execPath, [
  "--input-type=module", "-e",
  "await new Promise(() => {}); console.log('never printed');",
], { encoding: "utf8" });
console.log("exit code:", child.status);                         // exit code: 13
console.log(child.stderr.includes("unsettled top-level await")); // true
```

**Java**
```java
// no-run — this program never ends: two non-daemon threads stay BLOCKED forever.
public class Main {
    public static void main(String[] args) {
        Object a = new Object(), b = new Object();
        new Thread(() -> { synchronized (a) { pause(); synchronized (b) { } } }).start();
        new Thread(() -> { synchronized (b) { pause(); synchronized (a) { } } }).start();
    }
    static void pause() { try { Thread.sleep(50); } catch (InterruptedException e) { } }
}
// `jstack <pid>` then shows: Found one Java-level deadlock
```

**What changed:** a deadlocked Java program **hangs** (non-daemon threads keep the JVM alive). A deadlocked Node program usually **exits** — once the event loop has nothing left to do it quits, leaving the stuck Promises behind (exit code 13 for a stuck top-level `await`).

## 3. Fix 1 — always lock in the same order

**JavaScript**
```js
class Lock {
  #locked = false;
  #waiters = [];
  acquire() {
    if (!this.#locked) { this.#locked = true; return Promise.resolve(); }
    return new Promise((r) => this.#waiters.push(r));
  }
  release() { const n = this.#waiters.shift(); if (n) n(); else this.#locked = false; }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const accounts = { 1: { id: 1, balance: 100, lock: new Lock() }, 2: { id: 2, balance: 100, lock: new Lock() } };

async function transfer(from, to, amount) {
  const [first, second] = from.id < to.id ? [from, to] : [to, from];  // order by id
  await first.lock.acquire();
  try {
    await pause(5);
    await second.lock.acquire();
    try { from.balance -= amount; to.balance += amount; }
    finally { second.lock.release(); }
  } finally { first.lock.release(); }
}
await Promise.all([transfer(accounts[1], accounts[2], 30), transfer(accounts[2], accounts[1], 10)]);
console.log(accounts[1].balance, accounts[2].balance); // 80 120
```

**Java**
```java
class Account {
    final int id; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}
void transfer(Account from, Account to, int amount) {
    Account first = from.id < to.id ? from : to;      // order by id
    Account second = first == from ? to : from;
    synchronized (first) {
        try { Thread.sleep(5); } catch (InterruptedException e) { }
        synchronized (second) { from.balance -= amount; to.balance += amount; }
    }
}
Account a1 = new Account(1, 100), a2 = new Account(2, 100);
Thread t1 = new Thread(() -> transfer(a1, a2, 30));
Thread t2 = new Thread(() -> transfer(a2, a1, 10));
t1.start(); t2.start(); t1.join(); t2.join();
System.out.println(a1.balance + " " + a2.balance);    // 80 120
```

**What changed:** nothing — breaking the circular wait with a global order is the same idea in both languages.

## 4. Fix 2 — give up after a timeout and release what you hold

**JavaScript**
```js
class Lock {
  #locked = false;
  #waiters = [];
  acquire(signal) {
    if (!this.#locked) { this.#locked = true; return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      this.#waiters.push(resolve);
      signal?.addEventListener("abort", () => {
        const i = this.#waiters.indexOf(resolve);
        if (i !== -1) { this.#waiters.splice(i, 1); reject(signal.reason); }
      }, { once: true });
    });
  }
  release() { const n = this.#waiters.shift(); if (n) n(); else this.#locked = false; }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// AbortSignal.timeout() uses an unref'd timer: if every flow is waiting, Node would just exit.
// A plain setTimeout keeps the event loop alive until the timeout fires.
function timeoutSignal(ms) {
  const c = new AbortController();
  setTimeout(() => c.abort(new Error("timeout")), ms);
  return c.signal;
}
const fork = new Lock(), knife = new Lock();

async function eat(name, first, second, backoff) {
  for (;;) {
    await first.acquire();
    try {
      await pause(5);
      await second.acquire(timeoutSignal(20));        // don't wait forever
      second.release();
      return `${name} ate`;           // attempts needed vary with timing
    } catch {
      // timed out → fall through, release `first`, back off, retry
    } finally {
      first.release();
    }
    await pause(backoff);                              // different back-off avoids livelock
  }
}
console.log(await Promise.all([eat("Asha", fork, knife, 5), eat("Ravi", knife, fork, 40)]));
// [ 'Asha ate', 'Ravi ate' ]
```

**Java**
```java
import java.util.concurrent.locks.*;

ReentrantLock fork = new ReentrantLock(), knife = new ReentrantLock();
String eat(String name, Lock first, Lock second, long backoff) throws InterruptedException {
    for (int attempt = 1; ; attempt++) {
        first.lock();
        try {
            Thread.sleep(5);
            if (second.tryLock(20, TimeUnit.MILLISECONDS)) {   // don't wait forever
                try { return name + " ate (attempt " + attempt + ")"; }
                finally { second.unlock(); }
            }
        } finally {
            first.unlock();                                    // release what we hold
        }
        Thread.sleep(backoff);                                 // different back-off avoids livelock
    }
}
ExecutorService ex = Executors.newFixedThreadPool(2);
Future<String> a = ex.submit(() -> eat("Asha", fork, knife, 5));
Future<String> r = ex.submit(() -> eat("Ravi", knife, fork, 40));
System.out.println(a.get().startsWith("Asha ate") + " " + r.get().startsWith("Ravi ate"));  // true true
ex.shutdown();
```

**What changed:** Java has `tryLock(timeout)` ready-made; in JS the lock must accept an `AbortSignal` (here from a small `timeoutSignal(20)` helper — `AbortSignal.timeout()` would not keep Node alive while everyone waits). In both, the key is releasing the first lock before retrying, with **different** back-offs so the two sides don't retry in lock-step (livelock). How many attempts each side needs depends on timing (nondeterministic), so both examples only show that everyone finished.

## 5. Deadlocking yourself

**JavaScript**
```js
// A non-reentrant lock taken twice by the same flow, or a Promise that waits for itself.
let resolveSelf;
const self = new Promise((r) => (resolveSelf = r));
const waitsForItself = self.then(() => "done");
const outcome = await Promise.race([
  waitsForItself,
  new Promise((r) => setTimeout(() => r("still waiting after 30 ms"), 30)),
]);
console.log(outcome); // still waiting after 30 ms
resolveSelf();        // only an outside party can unblock it
console.log(await waitsForItself); // done
```

**Java**
```java
import java.util.concurrent.locks.*;

ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
rw.readLock().lock();
// Upgrading read → write would wait for ALL readers, including ourselves, forever:
System.out.println(rw.writeLock().tryLock(30, TimeUnit.MILLISECONDS));   // false
rw.readLock().unlock();
System.out.println(rw.writeLock().tryLock());                            // true
rw.writeLock().unlock();

// Thread.currentThread().join() would also wait for itself; with a timeout it just returns:
Thread.currentThread().join(30);
System.out.println("joined myself for 30 ms, still " + Thread.currentThread().getState());  // joined myself for 30 ms, still RUNNABLE
```

**What changed:** one-party deadlocks exist in both: Java's read-to-write lock upgrade (or `join()` on yourself), JS's non-reentrant lock taken twice or a Promise only you could resolve.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Typical cause | two async flows awaiting each other's locks | two threads taking locks in opposite order |
| Symptom | Promises never settle; process often exits early | threads stuck `BLOCKED`; JVM hangs |
| Detection | watchdog timer; exit code 13 for stuck top-level `await` | `findDeadlockedThreads()`, `jstack`, JConsole |
| Prevention | global lock order | global lock order |
| Recovery | abortable acquire + release + different back-offs | `tryLock(timeout)` + release + different back-offs |
| Self-deadlock | non-reentrant lock twice, self-waiting Promise | read→write upgrade, `join()` on self |
