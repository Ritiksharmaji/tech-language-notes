# ReentrantLock — JavaScript vs Java

> Companion to [08-reentrant-lock.md](../../geeksforgeeks-notes/14-multithreading/08-reentrant-lock.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Node has no lock class at all, so there is no built-in `ReentrantLock` either. Below, each JS example builds the small piece it needs (a Promise-queue lock, or an `Atomics` cell) so you can see what Java's class does for you.

## At a glance

| Feature | JavaScript (Node.js) | Java `ReentrantLock` |
|---|---|---|
| Re-acquire by the same owner | hand-written lock **deadlocks itself** unless you track the owner (e.g. `AsyncLocalStorage`) | built in — hold count goes up |
| Try without waiting | `Atomics.compareExchange(cell, 0, 0, 1) === 0` | `tryLock()` |
| Wait with a timeout | `Atomics.wait(cell, 0, 1, ms)` / `Promise.race` with a timer | `tryLock(ms, unit)` |
| Cancel a waiting acquire | `AbortController` (if your lock supports it) | `lockInterruptibly()` + `interrupt()` |
| Fairness | a Promise queue is FIFO by construction | `new ReentrantLock(true)` |
| Release when not owner | whatever your lock does (throw yourself) | `IllegalMonitorStateException` |

## 1. Reentrancy and the hold count

**JavaScript**
```js
import { AsyncLocalStorage } from "node:async_hooks";

// A plain Promise lock is NOT reentrant: taking it twice in the same flow waits forever.
class Lock {
  #tail = Promise.resolve();
  acquire() {
    let release;
    const held = new Promise((r) => (release = r));
    const ready = this.#tail.then(() => release);
    this.#tail = held;
    return ready;
  }
}
const plain = new Lock();
const release1 = await plain.acquire();
const timer = new Promise((r) => setTimeout(() => r("timed out — not reentrant"), 30));
console.log(await Promise.race([plain.acquire().then(() => "got it again"), timer]));
release1();

// Reentrant version: remember which locks the current async flow already holds.
const heldHere = new AsyncLocalStorage();
class ReentrantLock {
  #inner = new Lock();
  holdCount = 0;
  async withLock(fn) {
    if (heldHere.getStore()?.has(this)) {            // same owner → just count
      this.holdCount++;
      try { return await fn(); } finally { this.holdCount--; }
    }
    const release = await this.#inner.acquire();
    this.holdCount = 1;
    try {
      return await heldHere.run(new Set([...(heldHere.getStore() ?? []), this]), fn);
    } finally {
      this.holdCount = 0;
      release();
    }
  }
}
const lock = new ReentrantLock();
await lock.withLock(async () => {
  console.log("outer, hold count", lock.holdCount);
  await lock.withLock(async () => console.log("inner, hold count", lock.holdCount));
});
console.log("after, hold count", lock.holdCount);
// timed out — not reentrant
// outer, hold count 1
// inner, hold count 2
// after, hold count 0
```

**Java**
```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lock = new ReentrantLock();
void inner() {
    lock.lock();                       // same thread already owns it → no blocking
    try {
        System.out.println("inner, hold count " + lock.getHoldCount());
    } finally {
        lock.unlock();
    }
}
lock.lock();
try {
    System.out.println("outer, hold count " + lock.getHoldCount());
    inner();
} finally {
    lock.unlock();
}
System.out.println("after, hold count " + lock.getHoldCount() + ", locked? " + lock.isLocked());
// outer, hold count 1
// inner, hold count 2
// after, hold count 0, locked? false
```

**What changed:** Java knows the owner (the current thread) for free, so reentrancy is automatic. JS has no "current thread" to compare with — you have to carry the owner yourself, here through `AsyncLocalStorage`.

## 2. `tryLock()` and waiting with a timeout

**JavaScript**
```js
// An Atomics cell as a lock: 0 = free, 1 = held. Works across workers too.
const cell = new Int32Array(new SharedArrayBuffer(4));
const tryLock = () => Atomics.compareExchange(cell, 0, 0, 1) === 0;

console.log(tryLock());                    // true  (got it)
console.log(tryLock());                    // false (held — and not reentrant)
console.log(Atomics.wait(cell, 0, 1, 30)); // timed-out  (waited up to 30 ms for a change)
Atomics.store(cell, 0, 0);                 // unlock
console.log(tryLock());                    // true
```

**Java**
```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lock = new ReentrantLock();
CountDownLatch held = new CountDownLatch(1), done = new CountDownLatch(1);
Thread owner = new Thread(() -> {
    lock.lock();
    try { held.countDown(); done.await(); }
    catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    finally { lock.unlock(); }
});
owner.start();
held.await();                                                   // owner now holds the lock
System.out.println(lock.tryLock());                             // false
System.out.println(lock.tryLock(30, TimeUnit.MILLISECONDS));    // false (gave up after 30 ms)
done.countDown();
owner.join();
System.out.println(lock.tryLock());                             // true
lock.unlock();
```

**What changed:** same idea; Java returns a plain `boolean` and handles the timed wait for you. `Atomics.wait` blocks the calling thread (allowed on Node's main thread, not in browsers' main thread) and returns `"ok"`, `"not-equal"` or `"timed-out"`.

## 3. Cancelling a waiting acquire — `lockInterruptibly()`

**JavaScript**
```js
class Lock {
  #locked = false;
  #waiters = [];
  acquire(signal) {
    if (!this.#locked) { this.#locked = true; return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      const w = { resolve };
      this.#waiters.push(w);
      signal?.addEventListener("abort", () => {
        const i = this.#waiters.indexOf(w);
        if (i !== -1) { this.#waiters.splice(i, 1); reject(signal.reason); }
      }, { once: true });
    });
  }
  release() {
    const next = this.#waiters.shift();
    if (next) next.resolve(); else this.#locked = false;
  }
  get queueLength() { return this.#waiters.length; }
}

const lock = new Lock();
await lock.acquire();                                  // main flow holds it
const ac = new AbortController();
const waiting = lock.acquire(ac.signal).then(() => "got lock", (e) => "gave up: " + e.message);
console.log("queue length", lock.queueLength);         // queue length 1
ac.abort(new Error("cancelled"));
console.log(await waiting);                            // gave up: cancelled
console.log("queue length", lock.queueLength);         // queue length 0
lock.release();
```

**Java**
```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lock = new ReentrantLock();
lock.lock();                                           // main holds it
Thread t = new Thread(() -> {
    try {
        lock.lockInterruptibly();
        try { System.out.println("got lock"); } finally { lock.unlock(); }
    } catch (InterruptedException e) {
        System.out.println("gave up: interrupted");
    }
});
t.start();
while (!lock.hasQueuedThread(t)) Thread.sleep(1);
System.out.println("queue length " + lock.getQueueLength());   // queue length 1
t.interrupt();
t.join();                                                       // gave up: interrupted
System.out.println("queue length " + lock.getQueueLength());   // queue length 0
lock.unlock();
```

**What changed:** Java's cancel signal is the thread's interrupt flag; JS's is an `AbortSignal` you pass in. Plain `lock()` in Java ignores interrupts — the same as a JS lock that takes no signal.

## 4. Fairness

**JavaScript**
```js
class Lock {
  #locked = false;
  #waiters = [];
  acquire() {
    if (!this.#locked) { this.#locked = true; return Promise.resolve(); }
    return new Promise((resolve) => this.#waiters.push(resolve));   // FIFO queue
  }
  release() {
    const next = this.#waiters.shift();
    if (next) next(); else this.#locked = false;
  }
}

const lock = new Lock();
const order = [];
await lock.acquire();
const jobs = ["Asha", "Ravi", "Meena"].map((name) =>
  lock.acquire().then(() => { order.push(name); lock.release(); }));
lock.release();
await Promise.all(jobs);
console.log(order.join(" → ")); // Asha → Ravi → Meena
```

**Java**
```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lock = new ReentrantLock(true);           // fair: longest waiter goes next
List<String> order = Collections.synchronizedList(new ArrayList<>());
lock.lock();
List<Thread> ts = new ArrayList<>();
for (String name : List.of("Asha", "Ravi", "Meena")) {
    Thread t = new Thread(() -> { lock.lock(); try { order.add(name); } finally { lock.unlock(); } });
    t.start();
    while (!lock.hasQueuedThread(t)) Thread.sleep(1);   // make sure they queue in this order
    ts.add(t);
}
lock.unlock();
for (Thread t : ts) t.join();
System.out.println(lock.isFair() + " " + String.join(" → ", order));   // true Asha → Ravi → Meena
```

**What changed:** a JS Promise queue is naturally FIFO (there's only one thread, nobody can "barge"). A default Java lock is **non-fair** — a newly arriving thread may jump the queue — so you opt in with `true` and pay some speed.

## 5. Releasing a lock you don't hold

**JavaScript**
```js
class Lock {
  #locked = false;
  acquire() { this.#locked = true; }
  release() {
    if (!this.#locked) throw new Error("release() without acquire()");  // your own check
    this.#locked = false;
  }
}
const lock = new Lock();
lock.acquire();
lock.release();
try {
  lock.release();
} catch (e) {
  console.log(e.message); // release() without acquire()
}
```

**Java**
```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lock = new ReentrantLock();
lock.lock();
lock.unlock();
try {
    lock.unlock();                      // hold count is already 0
} catch (IllegalMonitorStateException e) {
    System.out.println(e.getClass().getSimpleName());   // IllegalMonitorStateException
}
```

**What changed:** Java tracks ownership and rejects a bad `unlock()` for you; in JS a hand-written lock only catches it if you add the check.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Re-enter from the same owner | track the owner yourself (`AsyncLocalStorage`) | automatic, `getHoldCount()` |
| Try now | `Atomics.compareExchange(...) === 0` | `tryLock()` |
| Try with timeout | `Atomics.wait(cell, i, v, ms)` / `Promise.race` | `tryLock(ms, unit)` |
| Cancel a waiter | `AbortController` | `lockInterruptibly()` + `interrupt()` |
| Fair order | Promise queue is FIFO | `new ReentrantLock(true)` |
| Wrong release | your own check | `IllegalMonitorStateException` |
