# Thread Pools — JavaScript vs Java

> Companion to [10-thread-pools.md](../../geeksforgeeks-notes/14-multithreading/10-thread-pools.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Node already runs a hidden thread pool: **libuv's pool** (4 threads by default, `UV_THREADPOOL_SIZE`) does file I/O, DNS lookups, `crypto.pbkdf2`, `zlib` etc. for you. But there is no public `ExecutorService` — for your own CPU work you build a small pool of `Worker`s, and for async I/O you just limit how many Promises run at once.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Built-in pool | libuv pool (internal, for fs/crypto/zlib/dns) | `Executors.newFixedThreadPool(n)` & friends |
| Your own CPU pool | hand-written pool of `Worker`s (or an npm package) | `ExecutorService` |
| Cap concurrent async tasks | a tiny limiter (queue + counter) | fixed pool size / `Semaphore` |
| Result handle | `Promise` | `Future` / `CompletableFuture` |
| Task failure | Promise rejects | `ExecutionException` from `Future.get()` |
| Delayed / repeated task | `setTimeout` / `setInterval` | `ScheduledExecutorService` |
| Shut down | `worker.terminate()`, `clearInterval` | `shutdown()` + `awaitTermination()` / `shutdownNow()` |

## 1. A fixed pool of reusable workers

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const code = `
  const { parentPort } = require("node:worker_threads");
  parentPort.on("message", (n) => {          // stays alive, handles task after task
    let sum = 0;
    for (let i = 1; i <= n; i++) sum += i;
    parentPort.postMessage(sum);
  });
`;
class Pool {
  #idle = []; #queue = []; #all = [];
  constructor(size) {
    for (let i = 0; i < size; i++) {
      const w = new Worker(code, { eval: true });
      this.#all.push(w); this.#idle.push(w);
    }
  }
  run(n) {
    return new Promise((resolve) => { this.#queue.push({ n, resolve }); this.#next(); });
  }
  #next() {
    if (!this.#idle.length || !this.#queue.length) return;
    const w = this.#idle.pop();
    const { n, resolve } = this.#queue.shift();
    w.once("message", (result) => { resolve(result); this.#idle.push(w); this.#next(); });
    w.postMessage(n);
  }
  close() { return Promise.all(this.#all.map((w) => w.terminate())); }
}

const pool = new Pool(2);                                   // 2 threads, 4 tasks
console.log(await Promise.all([10, 100, 1000, 10000].map((n) => pool.run(n))));
await pool.close();                                         // or the process never exits
// [ 55, 5050, 500500, 50005000 ]
```

**Java**
```java
ExecutorService pool = Executors.newFixedThreadPool(2);     // 2 threads, 4 tasks
Set<String> threadsUsed = ConcurrentHashMap.newKeySet();
List<Future<Long>> futures = new ArrayList<>();
for (int n : new int[]{10, 100, 1000, 10000}) {
    futures.add(pool.submit(() -> {
        threadsUsed.add(Thread.currentThread().getName());
        long sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        return sum;
    }));
}
List<Long> results = new ArrayList<>();
for (Future<Long> f : futures) results.add(f.get());        // submit all first, then collect
pool.shutdown();
pool.awaitTermination(5, TimeUnit.SECONDS);
System.out.println(results);                                // [55, 5050, 500500, 50005000]
System.out.println(threadsUsed.size() <= 2);                // true
```

**What changed:** Java gives you the pool, the queue and the `Future`s in one call. In JS you write the queue yourself and the results come back as Promises; the workers' code lives in a separate script (here an inline string).

## 2. Capping concurrency for I/O-style tasks

**JavaScript**
```js
function limit(max) {
  let active = 0;
  const queue = [];
  const next = () => {
    if (active >= max || !queue.length) return;
    active++;
    const { fn, resolve, reject } = queue.shift();
    fn().then(resolve, reject).finally(() => { active--; next(); });
  };
  return (fn) => new Promise((resolve, reject) => { queue.push({ fn, resolve, reject }); next(); });
}

let running = 0, peak = 0;
const fakeDbCall = (id) => async () => {
  running++; peak = Math.max(peak, running);
  await new Promise((r) => setTimeout(r, 10));
  running--;
  return "row " + id;
};
const run = limit(2);                          // at most 2 "DB calls" at once
const rows = await Promise.all([1, 2, 3, 4, 5].map((id) => run(fakeDbCall(id))));
console.log(rows.length, "rows, peak concurrency", peak); // 5 rows, peak concurrency 2
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger running = new AtomicInteger(), peak = new AtomicInteger();
ExecutorService pool = Executors.newFixedThreadPool(2);       // at most 2 "DB calls" at once
List<Callable<String>> calls = new ArrayList<>();
for (int id = 1; id <= 5; id++) {
    int rowId = id;
    calls.add(() -> {
        peak.accumulateAndGet(running.incrementAndGet(), Math::max);
        Thread.sleep(10);
        running.decrementAndGet();
        return "row " + rowId;
    });
}
List<Future<String>> rows = pool.invokeAll(calls);             // waits for all
pool.shutdown();
System.out.println(rows.size() + " rows, peak concurrency ≤ 2: " + (peak.get() <= 2));
// 5 rows, peak concurrency ≤ 2: true
```

**What changed:** in Java the pool size *is* the limit (each task holds a thread while it sleeps). In JS waiting costs no thread, so you don't need a pool for I/O at all — only a counter that stops too many Promises starting at once.

## 3. When a task throws

**JavaScript**
```js
const tasks = [
  async () => "ok from Asha",
  async () => { throw new Error("Ravi's task failed"); },
];
const settled = await Promise.allSettled(tasks.map((t) => t()));
for (const s of settled) console.log(s.status, s.value ?? s.reason.message);
// fulfilled ok from Asha
// rejected Ravi's task failed
```

**Java**
```java
ExecutorService pool = Executors.newFixedThreadPool(2);
Future<String> ok = pool.submit(() -> "ok from Asha");
Future<String> bad = pool.submit(() -> { throw new IllegalStateException("Ravi's task failed"); });
System.out.println(ok.get());                                // ok from Asha
try {
    bad.get();                                               // the exception is stored until get()
} catch (ExecutionException e) {
    System.out.println("wrapped: " + e.getCause().getMessage());   // wrapped: Ravi's task failed
}
pool.shutdown();
```

**What changed:** a failed Java task hides its exception inside the `Future` until you call `get()` (wrapped in `ExecutionException`). A rejected Promise is similar, but Node also warns/crashes on an **unhandled** rejection, so failures are harder to lose silently.

## 4. Delayed and repeating tasks

**JavaScript**
```js
let ticks = 0;
await new Promise((done) => {
  const id = setInterval(() => {
    console.log("tick", ++ticks);
    if (ticks === 3) { clearInterval(id); done(); }
  }, 10);
});
setTimeout(() => console.log("one-off after 20 ms"), 20);
// tick 1
// tick 2
// tick 3
// one-off after 20 ms
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

ScheduledExecutorService sched = Executors.newScheduledThreadPool(1);
AtomicInteger ticks = new AtomicInteger();
CountDownLatch three = new CountDownLatch(3);
ScheduledFuture<?> repeating = sched.scheduleAtFixedRate(() -> {
    int n = ticks.incrementAndGet();
    if (n <= 3) { System.out.println("tick " + n); three.countDown(); }
}, 0, 10, TimeUnit.MILLISECONDS);
three.await();
repeating.cancel(false);
sched.schedule(() -> System.out.println("one-off after 20 ms"), 20, TimeUnit.MILLISECONDS).get();
sched.shutdown();
// tick 1
// tick 2
// tick 3
// one-off after 20 ms
```

**What changed:** JS timers are built into the event loop and run on the main thread. Java needs a scheduler with its own thread(s), which you must shut down.

## 5. Shutting down

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// This worker would run forever (an endless interval keeps it alive).
const w = new Worker(`setInterval(() => {}, 1000);`, { eval: true });
await new Promise((r) => w.once("online", r));
const exitCode = await w.terminate();          // like shutdownNow(): stops it mid-work
console.log("worker stopped, exit code", exitCode); // worker stopped, exit code 1
```

**Java**
```java
ExecutorService pool = Executors.newSingleThreadExecutor();
pool.submit(() -> {
    try { Thread.sleep(10_000); }
    catch (InterruptedException e) { System.out.println("task interrupted"); }
});
pool.submit(() -> System.out.println("never started"));
Thread.sleep(50);
pool.shutdown();                                          // polite: finish queued work...
if (!pool.awaitTermination(50, TimeUnit.MILLISECONDS)) {  // ...but we won't wait 10 s
    List<Runnable> notStarted = pool.shutdownNow();       // interrupts the running task
    System.out.println("never-started tasks: " + notStarted.size());
}
System.out.println("terminated: " + pool.awaitTermination(1, TimeUnit.SECONDS));
// task interrupted            (these two lines can come in either order)
// never-started tasks: 1
// terminated: true
```

**What changed:** both runtimes stay alive while pool threads exist. Node's `terminate()` stops a worker immediately; Java's `shutdown()` is polite and `shutdownNow()` only *interrupts* — a task that ignores interrupts keeps running.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Pool of CPU threads | hand-written `Worker` pool | `newFixedThreadPool(n)` |
| Limit concurrent I/O | Promise limiter (no threads needed) | pool size / `Semaphore` |
| Result / error | Promise, `allSettled` | `Future.get()`, `ExecutionException` |
| Run many, wait for all | `Promise.all` | `invokeAll` |
| Scheduling | `setTimeout` / `setInterval` | `ScheduledExecutorService` |
| Stop | `terminate()`, `clearInterval` | `shutdown()` → `awaitTermination()` → `shutdownNow()` |
| Hidden built-in pool | libuv (fs, crypto, zlib, dns) | common `ForkJoinPool` (parallel streams, `CompletableFuture`) |
