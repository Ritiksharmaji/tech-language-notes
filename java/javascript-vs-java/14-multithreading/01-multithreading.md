# Multithreading — JavaScript vs Java

> Companion to [01-multithreading.md](../../geeksforgeeks-notes/14-multithreading/01-multithreading.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Default model | **one** main thread + event loop | many threads, all sharing one heap |
| "Run this in the background" | `setTimeout` / Promise (same thread) or `new Worker(...)` (real thread) | `new Thread(task).start()` |
| Memory between threads | **not shared** — messages are copied (except `SharedArrayBuffer`) | **shared** — every thread sees the same objects |
| Getting a result back | `postMessage` / Promise | `join()` + shared field, or `Callable` + `Future` |
| Order of output | event loop order is fixed; worker order is not | not fixed — scheduler decides |
| Thread states | no enum — worker emits `online` / `exit` events | `Thread.State` enum (6 values) |

## 1. One thread vs many threads

In JS, "async" code does **not** run in parallel — callbacks wait until the main thread is free.

**JavaScript**
```js
console.log("start");
setTimeout(() => console.log("timer callback"), 0);
Promise.resolve().then(() => console.log("promise callback"));
for (let i = 0; i < 1e6; i++) {} // busy loop blocks everything — no other thread to help
console.log("end of main code");
// start
// end of main code
// promise callback
// timer callback
```

**Java**
```java
Thread t = new Thread(() -> System.out.println("hi from " + Thread.currentThread().getName()), "asha-worker");
t.start();   // a real second thread starts running now
t.join();    // main waits until it finishes
System.out.println("back in " + Thread.currentThread().getName());
// hi from asha-worker
// back in main
```

**What changed:** a Java `Thread` really runs at the same time as `main`; a JS callback only runs after the current code finishes.

## 2. Creating a real thread

JS's closest thing to a `Thread` is a **worker** from `node:worker_threads`. With `eval: true` you can pass the worker's code as a string.

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const code = `
  const { parentPort, workerData, threadId } = require("node:worker_threads");
  parentPort.postMessage("hi from worker " + threadId + " for " + workerData);
`;
const w = new Worker(code, { eval: true, workerData: "Asha" }); // starts immediately
w.on("message", (msg) => console.log(msg));
w.on("exit", (code) => console.log("worker exited with", code));
// hi from worker 1 for Asha
// worker exited with 0
```

**Java**
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread a = new Worker();
        Runnable task = () -> System.out.println("Runnable: " + Thread.currentThread().getName());
        Thread b = new Thread(task, "ravi-worker");   // way 2: Runnable (preferred)
        a.start(); a.join();
        b.start(); b.join();
    }
}

class Worker extends Thread {                 // way 1: extend Thread
    public void run() { System.out.println("extends Thread: " + getName()); }
}
// extends Thread: Thread-0
// Runnable: ravi-worker
```

**What changed:** a JS worker is a separate JS engine instance with its own globals, started by its constructor; a Java thread is a lightweight path of execution that shares everything and needs `start()`.

## 3. Order is not fixed

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const code = `require("node:worker_threads").parentPort.postMessage(require("node:worker_threads").workerData);`;
const names = ["Asha", "Ravi", "Meena"];
const got = [];
await Promise.all(names.map((n) => new Promise((resolve) => {
  const w = new Worker(code, { eval: true, workerData: n });
  w.on("message", (m) => got.push(m));
  w.on("exit", resolve);
})));
console.log(got.length);        // 3
console.log(got.join(" "));     // e.g. Ravi Asha Meena — order varies run to run
```

**Java**
```java
List<String> got = Collections.synchronizedList(new ArrayList<>());
List<Thread> threads = new ArrayList<>();
for (String n : List.of("Asha", "Ravi", "Meena")) {
    Thread t = new Thread(() -> got.add(n));
    threads.add(t);
    t.start();
}
for (Thread t : threads) t.join();
System.out.println(got.size());   // 3
System.out.println(got);          // e.g. [Asha, Meena, Ravi] — order varies run to run
```

**What changed:** nothing really — once there are real threads, both languages give no ordering guarantee. Only `join()` / `await` gives you "after".

## 4. Shared memory vs copied messages

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const user = { name: "Asha", score: 1 };
const code = `
  const { parentPort, workerData } = require("node:worker_threads");
  workerData.score = 99;                    // changes the worker's COPY
  parentPort.postMessage(workerData.score);
`;
const w = new Worker(code, { eval: true, workerData: user });
w.on("message", (m) => console.log("worker sees", m)); // worker sees 99
w.on("exit", () => console.log("main sees", user.score)); // main sees 1
```

**Java**
```java
class User { String name = "Asha"; int score = 1; }
User user = new User();
Thread t = new Thread(() -> user.score = 99);   // same object, not a copy
t.start();
t.join();
System.out.println("main sees " + user.score);  // main sees 99
```

**What changed:** Java threads share objects by default (fast, but every shared write needs care); JS workers copy data with structured clone, so races only happen if you opt into `SharedArrayBuffer`.

## 5. Getting a result back

**JavaScript**
```js
import { Worker } from "node:worker_threads";

function runInWorker(n) {
  const code = `
    const { parentPort, workerData } = require("node:worker_threads");
    let sum = 0;
    for (let i = 1; i <= workerData; i++) sum += i;
    parentPort.postMessage(sum);
  `;
  return new Promise((resolve, reject) => {
    const w = new Worker(code, { eval: true, workerData: n });
    w.once("message", resolve);
    w.once("error", reject);
  });
}
console.log(await runInWorker(100)); // 5050
```

**Java**
```java
ExecutorService ex = Executors.newSingleThreadExecutor();
Callable<Integer> sumTask = () -> {
    int sum = 0;
    for (int i = 1; i <= 100; i++) sum += i;
    return sum;
};
Future<Integer> f = ex.submit(sumTask);
System.out.println(f.get());   // 5050 — get() blocks until ready
ex.shutdown();
```

**What changed:** JS wraps the result in a **Promise** you `await`; Java uses a **`Future`** whose `get()` blocks the calling thread.

## 6. Thread lifecycle

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// No state enum — you only get events.
const w = new Worker(`setTimeout(() => {}, 50);`, { eval: true });
console.log("created");
w.on("online", () => console.log("online (running)"));
w.on("exit", (code) => console.log("exit", code));
// created
// online (running)
// exit 0
```

**Java**
```java
Thread t = new Thread(() -> {
    try { Thread.sleep(200); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
System.out.println(t.getState());   // NEW
t.start();
Thread.sleep(50);
System.out.println(t.getState());   // TIMED_WAITING (sleeping)
t.join();
System.out.println(t.getState());   // TERMINATED
```

**What changed:** Java exposes the exact state (`NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, `TERMINATED`); a JS worker only tells you when it came online and when it exited.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Parallel work | `new Worker(code, { eval: true })` | `new Thread(runnable).start()` |
| Background without threads | Promises, `setTimeout` (event loop) | — (everything is a thread or executor) |
| Wait for finish | `await` / `exit` event | `join()` |
| Return a value | `postMessage` → Promise | `Callable` → `Future.get()` |
| Shared data | copied, unless `SharedArrayBuffer` | shared heap — needs synchronization |
| Ordering | unordered across workers | unordered across threads |
