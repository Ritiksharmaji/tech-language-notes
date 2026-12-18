# Locks — JavaScript vs Java

> Companion to [07-locks.md](../../geeksforgeeks-notes/14-multithreading/07-locks.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Node has **no built-in lock class** (`navigator.locks` exists in browsers, not in Node 20/22). For async code you write a small Promise-based lock; for workers sharing memory you build one from `Atomics`. Java ships ready-made ones in `java.util.concurrent.locks`.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Exclusive lock | hand-written (Promise queue / `Atomics`) | `ReentrantLock` |
| Release safely | `try { ... } finally { release() }` | `lock(); try { ... } finally { unlock(); }` |
| Try without waiting | `Atomics.compareExchange(lock, 0, 0, 1) === 0` | `tryLock()` |
| Many readers / one writer | hand-written | `ReentrantReadWriteLock` |
| Wait for a condition | a Promise resolved later / `Atomics.wait` | `Condition.await()` / `signal()` |

## 1. Lock / unlock in `finally`

**JavaScript**
```js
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

const lock = new Lock();
const log = [];
async function job(name) {
  const release = await lock.acquire();
  try {
    log.push(name + " in");
    await new Promise((r) => setTimeout(r, 5));
    if (name === "Ravi") throw new Error("oops");
    log.push(name + " out");
  } finally {
    release();                         // runs even when the job throws
  }
}
await Promise.allSettled([job("Asha"), job("Ravi"), job("Meena")]);
console.log(log.join(", ")); // Asha in, Asha out, Ravi in, Meena in, Meena out
```

**Java**
```java
import java.util.concurrent.locks.*;

Lock lock = new ReentrantLock();
List<String> log = new ArrayList<>();
void job(String name) {
    lock.lock();               // before try
    try {
        log.add(name + " in");
        if (name.equals("Ravi")) throw new RuntimeException("oops");
        log.add(name + " out");
    } finally {
        lock.unlock();         // always released
    }
}
for (String n : List.of("Asha", "Ravi", "Meena")) {
    Thread t = new Thread(() -> { try { job(n); } catch (RuntimeException e) { } });
    t.start(); t.join();
}
System.out.println(String.join(", ", log));   // Asha in, Asha out, Ravi in, Meena in, Meena out
```

**What changed:** the shape is identical — acquire, `try`, release in `finally`. Java's lock blocks a thread; the JS lock suspends an async function.

## 2. A real lock between workers (`Atomics`)

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// cells[0] = lock (0 free, 1 held), cells[1] = counter updated with a NON-atomic ++
const sab = new SharedArrayBuffer(8);
const code = `
  const { workerData } = require("node:worker_threads");
  const cells = new Int32Array(workerData);
  function lock()   { while (Atomics.compareExchange(cells, 0, 0, 1) !== 0) Atomics.wait(cells, 0, 1, 10); }
  function unlock() { Atomics.store(cells, 0, 0); Atomics.notify(cells, 0, 1); }
  for (let i = 0; i < 50000; i++) {
    lock();
    try { cells[1]++; } finally { unlock(); }
  }
`;
await Promise.all([1, 2].map(() => new Promise((res) =>
  new Worker(code, { eval: true, workerData: sab }).on("exit", res))));
console.log(new Int32Array(sab)[1]); // 100000
```

**Java**
```java
import java.util.concurrent.locks.*;

Lock lock = new ReentrantLock();
int[] counter = {0};
Runnable work = () -> {
    for (int i = 0; i < 50_000; i++) {
        lock.lock();
        try { counter[0]++; } finally { lock.unlock(); }
    }
};
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start(); a.join(); b.join();
System.out.println(counter[0]);   // 100000
```

**What changed:** Java's `ReentrantLock` is one line; in JS the lock is a slot in shared memory flipped with `compareExchange`, with `Atomics.wait`/`notify` to sleep instead of spinning.

## 3. `tryLock` — don't wait

**JavaScript**
```js
const cells = new Int32Array(new SharedArrayBuffer(4));
const tryLock = () => Atomics.compareExchange(cells, 0, 0, 1) === 0;
const unlock = () => Atomics.store(cells, 0, 0);

console.log("first try:", tryLock());  // first try: true
console.log("second try:", tryLock()); // second try: false  (already held)
unlock();
console.log("after unlock:", tryLock()); // after unlock: true
```

**Java**
```java
import java.util.concurrent.locks.*;

ReentrantLock lock = new ReentrantLock();
lock.lock();                                    // main holds it
Thread other = new Thread(() ->
    System.out.println("other got it? " + lock.tryLock()));   // returns at once
other.start(); other.join();
lock.unlock();
Thread again = new Thread(() -> {
    boolean ok = lock.tryLock();
    System.out.println("after unlock? " + ok);
    if (ok) lock.unlock();
});
again.start(); again.join();
// other got it? false
// after unlock? true
```

**What changed:** note the JS lock isn't reentrant — even the *same* code trying twice fails. Java's `tryLock` from the owning thread would succeed (see `08-reentrant-lock.md`), which is why the demo uses other threads.

## 4. Read-write lock

**JavaScript**
```js
// Minimal async read-write lock: readers share, a writer waits for readers to leave.
class RWLock {
  #readers = 0; #writer = false; #queue = [];
  #wake() { const q = this.#queue; this.#queue = []; q.forEach((f) => f()); }
  async read(fn) {
    while (this.#writer) await new Promise((r) => this.#queue.push(r));
    this.#readers++;
    try { return await fn(); } finally { this.#readers--; this.#wake(); }
  }
  async write(fn) {
    while (this.#writer || this.#readers > 0) await new Promise((r) => this.#queue.push(r));
    this.#writer = true;
    try { return await fn(); } finally { this.#writer = false; this.#wake(); }
  }
}

const rw = new RWLock();
const events = [];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
await Promise.all([
  rw.read(async () => { events.push("R1 start"); await pause(20); events.push("R1 end"); }),
  rw.read(async () => { events.push("R2 start"); await pause(20); events.push("R2 end"); }),
  rw.write(async () => { events.push("W start"); await pause(5); events.push("W end"); }),
]);
console.log(events.join(", ")); // R1 start, R2 start, R1 end, R2 end, W start, W end
```

**Java**
```java
import java.util.concurrent.locks.*;

ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
rw.readLock().lock();
rw.readLock().lock();                     // a second reader — allowed together
System.out.println("readers: " + rw.getReadLockCount());   // readers: 2
Thread writer = new Thread(() ->
    System.out.println("writer got it while reading? " + rw.writeLock().tryLock()));
writer.start(); writer.join();            // writer got it while reading? false
rw.readLock().unlock();
rw.readLock().unlock();
Thread writer2 = new Thread(() -> {
    boolean ok = rw.writeLock().tryLock();
    System.out.println("writer after readers left? " + ok);   // writer after readers left? true
    if (ok) rw.writeLock().unlock();
});
writer2.start(); writer2.join();
```

**What changed:** Java has the read/write split built in (with counts and fairness options); in JS you write it yourself — and in single-threaded code you only need it when reads and writes are separated by `await`s.

## 5. Waiting for a condition

**JavaScript**
```js
// A "condition" in async JS is just a Promise you resolve later.
const queue = [];
let wakeConsumer = null;

async function take() {
  while (queue.length === 0) await new Promise((r) => (wakeConsumer = r)); // await
  return queue.shift();
}
function put(item) {
  queue.push(item);
  if (wakeConsumer) { wakeConsumer(); wakeConsumer = null; }               // signal
}
setTimeout(() => put("order #1"), 20);
console.log("consumer got", await take()); // consumer got order #1
```

**Java**
```java
import java.util.concurrent.locks.*;

ReentrantLock lock = new ReentrantLock();
Condition notEmpty = lock.newCondition();
Deque<String> queue = new ArrayDeque<>();

Thread consumer = new Thread(() -> {
    lock.lock();
    try {
        while (queue.isEmpty()) notEmpty.await();   // releases the lock while waiting
        System.out.println("consumer got " + queue.poll());
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally { lock.unlock(); }
});
consumer.start();
Thread.sleep(20);
lock.lock();
try { queue.add("order #1"); notEmpty.signal(); } finally { lock.unlock(); }
consumer.join();
// consumer got order #1
```

**What changed:** Java's `Condition.await()` blocks a thread and atomically gives up the lock; in JS awaiting a Promise already "gives up" the thread, so no lock is needed around it.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Mutex for async code | Promise-queue lock | `ReentrantLock` / `synchronized` |
| Mutex across workers | `Atomics.compareExchange` + `wait`/`notify` | `ReentrantLock` |
| Non-blocking attempt | `compareExchange(...) === 0` | `tryLock()` |
| Readers share, writer exclusive | hand-written | `ReentrantReadWriteLock` |
| Wait for state change | Promise / `Atomics.wait` | `Condition.await()` / `signal()` |
