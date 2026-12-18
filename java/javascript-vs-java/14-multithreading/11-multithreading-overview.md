# Multithreading Overview — JavaScript vs Java

> Companion to [11-multithreading-overview.md](../../geeksforgeeks-notes/14-multithreading/11-multithreading-overview.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

A quick map of the whole topic, side by side. JS gives you three layers: the **event loop** (one thread, Promises), **worker threads** (real threads, separate memory, messages), and **`SharedArrayBuffer` + `Atomics`** (the only shared memory). Java starts from shared-memory threads and adds tools on top.

## At a glance

| Topic | JavaScript (Node.js) | Java |
|---|---|---|
| Separate process | `child_process.spawn` / `fork` | `ProcessBuilder` |
| Thread | `new Worker(...)` | `new Thread(...)` / executors / virtual threads |
| Lifecycle | events: `online`, `message`, `error`, `exit` | `Thread.State`: 6 values |
| Talking between threads | `postMessage` (copied) / `MessageChannel` | shared objects + `BlockingQueue`, `wait/notify` |
| Wait for N things | `Promise.all` / `Atomics.wait` | `join()`, `CountDownLatch`, `invokeAll` |
| Background helper | `worker.unref()` / `timer.unref()` | `setDaemon(true)` |
| Cancel | `AbortController`, `worker.terminate()` | `interrupt()` (cooperative) |
| Async pipeline | `Promise.then` / `async`/`await` | `CompletableFuture` |

## 1. Process vs thread

**JavaScript**
```js
import { spawnSync } from "node:child_process";
import { Worker } from "node:worker_threads";

// Another PROCESS: own memory, own pid; talk through stdin/stdout.
const child = spawnSync(process.execPath, ["-e", "console.log(process.pid !== " + process.pid + ")"], { encoding: "utf8" });
console.log("child process has a different pid:", child.stdout.trim());

// Another THREAD in the same process: same pid, separate JS heap.
const w = new Worker(`require("node:worker_threads").parentPort.postMessage(process.pid)`, { eval: true });
const workerPid = await new Promise((r) => w.once("message", r));
console.log("worker shares our pid:", workerPid === process.pid);
// child process has a different pid: true
// worker shares our pid: true
```

**Java**
```java
// Another PROCESS
Process p = new ProcessBuilder("java", "-version").redirectErrorStream(true).start();
p.getInputStream().readAllBytes();
System.out.println("child process has a different pid: " + (p.pid() != ProcessHandle.current().pid()));
p.waitFor();

// Another THREAD in the same process: same pid AND same heap
long[] seenPid = new long[1];
Thread t = new Thread(() -> seenPid[0] = ProcessHandle.current().pid());
t.start(); t.join();
System.out.println("thread shares our pid: " + (seenPid[0] == ProcessHandle.current().pid()));
// child process has a different pid: true
// thread shares our pid: true
```

**What changed:** the process/thread split is the same. The twist is that a Java thread also shares every object (the `seenPid` array above), while a Node worker shares the process but **not** the JS heap.

## 2. Lifecycle

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const w = new Worker(`require("node:worker_threads").parentPort.postMessage("working")`, { eval: true });
const events = ["created"];
w.on("online", () => events.push("online"));
w.on("message", (m) => events.push("message: " + m));
await new Promise((r) => w.on("exit", (code) => { events.push("exit " + code); r(); }));
console.log(events.join(" → ")); // created → online → message: working → exit 0
```

**Java**
```java
Object gate = new Object();
Thread t = new Thread(() -> {
    synchronized (gate) {
        try { gate.wait(); } catch (InterruptedException e) { }
    }
});
System.out.println(t.getState());          // NEW
t.start();
while (t.getState() != Thread.State.WAITING) Thread.sleep(1);
System.out.println(t.getState());          // WAITING
synchronized (gate) { gate.notify(); }
t.join();
System.out.println(t.getState());          // TERMINATED
System.out.println(Arrays.toString(Thread.State.values()));
// [NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED]
```

**What changed:** Java exposes a state you can poll (`getState()`, never "RUNNING"); a Node worker tells you about changes through events instead.

## 3. Talking between threads — producer / consumer

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// The worker consumes orders; messages queue up automatically (copied, not shared).
const consumer = new Worker(`
  const { parentPort } = require("node:worker_threads");
  parentPort.on("message", (order) => {
    if (order === "STOP") return parentPort.close();
    parentPort.postMessage("packed " + order);
  });
`, { eval: true });
const replies = [];
consumer.on("message", (m) => replies.push(m));
for (const o of ["tea", "rice", "dal"]) consumer.postMessage(o);   // producer
consumer.postMessage("STOP");
await new Promise((r) => consumer.once("exit", r));
console.log(replies); // [ 'packed tea', 'packed rice', 'packed dal' ]
```

**Java**
```java
BlockingQueue<String> queue = new ArrayBlockingQueue<>(10);
List<String> replies = Collections.synchronizedList(new ArrayList<>());
Thread consumer = new Thread(() -> {
    try {
        for (String order; !(order = queue.take()).equals("STOP"); )   // take() waits if empty
            replies.add("packed " + order);
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
consumer.start();
for (String o : List.of("tea", "rice", "dal")) queue.put(o);           // producer
queue.put("STOP");
consumer.join();
System.out.println(replies);   // [packed tea, packed rice, packed dal]
```

**What changed:** a worker's message port is already a thread-safe queue, so JS has no `BlockingQueue` / `wait()` / `notify()` to get wrong. Messages from one sender arrive in order in both cases.

## 4. Waiting for several threads — latch / `Atomics.wait`

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// Shared counter = a home-made CountDownLatch. Workers count down; main blocks until 0.
const latch = new Int32Array(new SharedArrayBuffer(4));
latch[0] = 3;
const code = `
  const { workerData } = require("node:worker_threads");
  if (Atomics.sub(workerData, 0, 1) === 1) Atomics.notify(workerData, 0);   // last one wakes main
`;
const workers = [1, 2, 3].map(() => new Worker(code, { eval: true, workerData: latch }));
let v;
while ((v = Atomics.load(latch, 0)) !== 0) Atomics.wait(latch, 0, v, 1000);  // blocks main thread
console.log("all 3 workers counted down, latch =", latch[0]);
await Promise.all(workers.map((w) => new Promise((r) => w.once("exit", r))));
// all 3 workers counted down, latch = 0
```

**Java**
```java
CountDownLatch latch = new CountDownLatch(3);
for (int i = 0; i < 3; i++) new Thread(latch::countDown).start();
latch.await();                                         // blocks until 0
System.out.println("all 3 threads counted down, latch = " + latch.getCount());
// all 3 threads counted down, latch = 0
```

**What changed:** Java has ready synchronizers (`CountDownLatch`, `CyclicBarrier`, `Semaphore`, `Phaser`); JS has the raw parts (`Atomics.wait`/`notify`) — or, in normal async code, just `Promise.all`. Which worker finishes first is not fixed in either language.

## 5. Daemon threads and cancellation

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// unref(): don't keep the process alive just for this helper (like a daemon thread).
const helper = new Worker(`setInterval(() => {}, 1000);`, { eval: true });
helper.unref();

// Cancellation is cooperative via AbortController.
const ac = new AbortController();
async function job(signal) {
  for (let step = 1; ; step++) {
    if (signal.aborted) return "stopped at step " + step;
    await new Promise((r) => setTimeout(r, 5));
  }
}
const running = job(ac.signal);
setTimeout(() => ac.abort(), 30);
console.log((await running).startsWith("stopped at step")); // true
// the process exits here even though `helper` never finishes
```

**Java**
```java
Thread helper = new Thread(() -> { while (true) { try { Thread.sleep(1000); } catch (InterruptedException e) { return; } } });
helper.setDaemon(true);                     // JVM may exit while it's still running
helper.start();

Thread job = new Thread(() -> {
    int step = 0;
    while (!Thread.currentThread().isInterrupted()) {
        step++;
        try { Thread.sleep(5); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); }   // keep the flag
    }
    System.out.println("stopped after " + (step > 0 ? "some" : "no") + " steps");
});
job.start();
Thread.sleep(30);
job.interrupt();
job.join();
// stopped after some steps
```

**What changed:** `unref()` ≈ `setDaemon(true)`. Java cancels by setting a thread's interrupt flag (deprecated `stop()` is gone in Java 20+); JS cancels by passing an `AbortSignal`. Both are cooperative — the task must check.

## 6. Async pipelines — Promise vs `CompletableFuture`

**JavaScript**
```js
const fetchUser = async (id) => ({ id, name: "Asha" });
const fetchOrders = async (user) => [`${user.name}#1`, `${user.name}#2`];

const summary = await fetchUser(7)
  .then(fetchOrders)
  .then((orders) => orders.length + " orders")
  .catch(() => "fallback");
console.log(summary); // 2 orders
```

**Java**
```java
record User(int id, String name) { }
CompletableFuture<User> fetchUser(int id) { return CompletableFuture.supplyAsync(() -> new User(id, "Asha")); }
CompletableFuture<List<String>> fetchOrders(User u) {
    return CompletableFuture.supplyAsync(() -> List.of(u.name() + "#1", u.name() + "#2"));
}
String summarize(int id) {
    return fetchUser(id)
        .thenCompose(u -> fetchOrders(u))          // like .then returning a Promise
        .thenApply(orders -> orders.size() + " orders")
        .exceptionally(e -> "fallback")
        .join();
}
System.out.println(summarize(7));   // 2 orders
```

**What changed:** same chaining idea; Java splits `then` into `thenApply` (plain value) and `thenCompose` (returns another future), and runs the steps on pool threads (common `ForkJoinPool`) instead of the event loop.

## Summary

| Area | JavaScript | Java |
|---|---|---|
| Concurrency model | event loop + workers (no shared heap) | shared-heap threads |
| Create | `new Worker(code, { eval: true })` | `new Thread(r).start()`, executors |
| State | events | `Thread.State` (6 values) |
| Communication | `postMessage` (copy), `SharedArrayBuffer` | shared objects, `BlockingQueue` |
| Synchronizers | `Promise.all`, `Atomics.wait/notify` | `CountDownLatch`, `Semaphore`, `CyclicBarrier` |
| Background | `unref()` | `setDaemon(true)` |
| Cancel | `AbortController`, `terminate()` | `interrupt()` |
| Pipelines | Promise / `async`-`await` | `CompletableFuture` |
| Pools | libuv (internal), DIY worker pool | `ExecutorService` |
