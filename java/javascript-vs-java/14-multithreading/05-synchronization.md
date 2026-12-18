# Synchronization — JavaScript vs Java

> Companion to [05-synchronization.md](../../geeksforgeeks-notes/14-multithreading/05-synchronization.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Where races come from | `await` gaps in async code; `SharedArrayBuffer` between workers | any shared field touched by two threads |
| Plain `count++` in sync code | always safe (one thread) | racy across threads |
| Mutual exclusion | hand-written async mutex (Promise queue); `Atomics` lock for workers | `synchronized` method / block |
| Atomic counter | `Atomics.add` on an `Int32Array` | `synchronized`, `AtomicInteger` |
| Wait / notify | `Atomics.wait` / `Atomics.notify` (workers only) | `wait()` / `notify()` |
| Visibility (`volatile`) | `Atomics.load` / `Atomics.store` | `volatile` field |

## 1. The race condition

**JavaScript**
```js
// No threads needed: an await between "read" and "write" is enough.
let balance = 1000;
const pause = () => new Promise((r) => setTimeout(r, 5));

async function withdraw(who, amount) {
  const seen = balance;            // read
  await pause();                   // other code runs here!
  if (seen >= amount) {
    balance = seen - amount;       // write based on a stale read
    console.log(who, "withdrew", amount);
  }
}
await Promise.all([withdraw("Asha", 800), withdraw("Ravi", 800)]);
console.log("balance", balance);
// Asha withdrew 800
// Ravi withdrew 800
// balance 200   ← 1600 paid out of 1000
```

**Java**
```java
class Counter { int count; void inc() { count++; } }   // read → add → write, not atomic
Counter c = new Counter();
Runnable work = () -> { for (int i = 0; i < 100_000; i++) c.inc(); };
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start(); a.join(); b.join();
System.out.println(c.count <= 200_000);   // true
System.out.println(c.count);              // e.g. 131072 — often less than 200000; varies run to run (can even be 200000)
```

**What changed:** in JS the interleaving can only happen at an `await`; in Java it can happen between *any* two machine instructions.

## 2. Mutual exclusion

**JavaScript**
```js
// A tiny async mutex: each caller waits for the previous one's promise.
class Mutex {
  #last = Promise.resolve();
  lock() {
    let release;
    const next = new Promise((r) => (release = r));
    const ready = this.#last.then(() => release);
    this.#last = next;
    return ready;                         // resolves to the release function
  }
}

let balance = 1000;
const mutex = new Mutex();
const pause = () => new Promise((r) => setTimeout(r, 5));

async function withdraw(who, amount) {
  const release = await mutex.lock();
  try {
    const seen = balance;
    await pause();
    if (seen >= amount) { balance = seen - amount; console.log(who, "withdrew", amount); }
    else console.log(who, "refused");
  } finally {
    release();                            // like leaving a synchronized block
  }
}
await Promise.all([withdraw("Asha", 800), withdraw("Ravi", 800)]);
console.log("balance", balance);
// Asha withdrew 800
// Ravi refused
// balance 200
```

**Java**
```java
class Account {
    private int balance = 1000;
    synchronized void withdraw(String who, int amount) {      // lock = this
        if (balance >= amount) { balance -= amount; System.out.println(who + " withdrew " + amount); }
        else System.out.println(who + " refused");
    }
    synchronized int balance() { return balance; }
}
Account acc = new Account();
Thread a = new Thread(() -> acc.withdraw("Asha", 800));
Thread b = new Thread(() -> acc.withdraw("Ravi", 800));
a.start(); a.join();     // joined in order so the output is fixed for this demo
b.start(); b.join();
System.out.println("balance " + acc.balance());
// Asha withdrew 800
// Ravi refused
// balance 200
```

**What changed:** Java gives every object a built-in lock and the `synchronized` keyword; JS has no keyword, so you build a lock out of Promises (and release it in `finally`, which `synchronized` does for you).

## 3. Real shared memory: `SharedArrayBuffer` + `Atomics`

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const sab = new SharedArrayBuffer(8);
const cells = new Int32Array(sab);    // cells[0] = plain ++, cells[1] = Atomics.add
const code = `
  const { workerData } = require("node:worker_threads");
  const cells = new Int32Array(workerData);
  for (let i = 0; i < 200000; i++) {
    cells[0]++;                         // racy read-modify-write
    Atomics.add(cells, 1, 1);           // atomic
  }
`;
await Promise.all([1, 2].map(() => new Promise((res) =>
  new Worker(code, { eval: true, workerData: sab }).on("exit", res))));
console.log("plain  :", cells[0] <= 400000); // plain  : true  (value itself is often < 400000, varies)
console.log("atomic :", cells[1]);           // atomic : 400000
```

**Java**
```java
class Counter {
    int count;
    synchronized void inc() { count++; }
}
Counter c = new Counter();
Runnable work = () -> { for (int i = 0; i < 200_000; i++) c.inc(); };
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start(); a.join(); b.join();
System.out.println(c.count);   // 400000 — always
```

**What changed:** a `SharedArrayBuffer` is the only memory JS workers truly share, and it only holds raw numbers; Java threads can share any object, so `synchronized` works on whole objects.

## 4. Wait and notify

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const flag = new Int32Array(new SharedArrayBuffer(4));
const code = `
  const { workerData, parentPort } = require("node:worker_threads");
  const r = Atomics.wait(workerData, 0, 0, 5000);   // sleep while flag[0] === 0 (5 s safety timeout)
  parentPort.postMessage("worker woke up: " + r);
`;
const w = new Worker(code, { eval: true, workerData: flag });
w.on("message", (m) => console.log(m));
setTimeout(() => {
  Atomics.store(flag, 0, 1);
  Atomics.notify(flag, 0);                         // wake the waiting worker
}, 50);
// worker woke up: ok
```

**Java**
```java
public class Main {
    static boolean ready = false;
    static final Object lock = new Object();

    public static void main(String[] args) throws InterruptedException {
        Thread waiter = new Thread(() -> {
            synchronized (lock) {
                while (!ready) {                     // while, not if — spurious wakeups
                    try { lock.wait(); } catch (InterruptedException e) { return; }
                }
                System.out.println("waiter woke up");
            }
        });
        waiter.start();
        Thread.sleep(50);
        synchronized (lock) {                        // must hold the lock to notify
            ready = true;
            lock.notifyAll();
        }
        waiter.join();
    }
}
// waiter woke up
```

**What changed:** Java's `wait()`/`notify()` work on any object's monitor and need `synchronized`; JS's `Atomics.wait`/`notify` work on one slot of a shared `Int32Array`, and `Atomics.wait` is not allowed on Node's main thread (only in workers).

## 5. Visibility — `volatile` vs `Atomics.load/store`

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const stop = new Int32Array(new SharedArrayBuffer(4));
const code = `
  const { workerData, parentPort } = require("node:worker_threads");
  let spins = 0;
  while (Atomics.load(workerData, 0) === 0) spins++;   // sees the change guaranteed
  parentPort.postMessage("stopped");
`;
const w = new Worker(code, { eval: true, workerData: stop });
w.on("message", (m) => console.log(m));
setTimeout(() => Atomics.store(stop, 0, 1), 30);
// stopped
```

**Java**
```java
public class Main {
    static volatile boolean stop = false;   // without volatile the loop might never see the change

    public static void main(String[] args) throws InterruptedException {
        Thread spinner = new Thread(() -> {
            long spins = 0;
            while (!stop) spins++;
            System.out.println("stopped");
        });
        spinner.start();
        Thread.sleep(30);
        stop = true;
        spinner.join();
    }
}
// stopped
```

**What changed:** same idea — a stop flag that must be *seen* by the other thread. Java marks the field `volatile`; JS uses `Atomics.load`/`store` on shared memory. Neither makes `x++` atomic.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Critical section | Promise-based mutex + `finally` | `synchronized` |
| Atomic number | `Atomics.add/sub/compareExchange` | `synchronized` / `AtomicInteger` |
| Block until signalled | `Atomics.wait` / `Atomics.notify` (workers) | `wait()` / `notifyAll()` |
| Visible flag | `Atomics.load` / `Atomics.store` | `volatile` |
| Class-level lock | — | `static synchronized` (locks `Main.class`) |
