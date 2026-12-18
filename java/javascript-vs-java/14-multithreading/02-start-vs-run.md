# Thread.start() vs Thread.run() — JavaScript vs Java

> Companion to [02-start-vs-run.md](../../geeksforgeeks-notes/14-multithreading/02-start-vs-run.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| "The task" | a function | `run()` / a `Runnable` |
| Run it here, right now | `task()` | `t.run()` — ordinary method call |
| Run it on another thread | `new Worker(code, { eval: true })` — starts in the constructor | `t.start()` |
| Separate "start" step? | ❌ no — a Worker has no `start()` | ✅ `new Thread(...)` then `start()` |
| Run it again | call the function again / make a new Worker | `run()` again is fine; `start()` again → `IllegalThreadStateException` |
| Wait for it | `await` the `exit` event | `join()` |

## 1. Calling the task directly = same thread

**JavaScript**
```js
import { threadId } from "node:worker_threads";

function task() {
  console.log("task runs on thread", threadId);
}
task();                                   // plain call
console.log("main is thread", threadId);
// task runs on thread 0
// main is thread 0
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        Thread t = new Thread(() -> System.out.println("task runs on " + Thread.currentThread().getName()));
        t.run();   // just a method call — no new thread
        System.out.println("main is " + Thread.currentThread().getName());
    }
}
// task runs on main
// main is main
```

**What changed:** nothing — `t.run()` in Java is exactly like calling a JS function: it runs on the caller's thread and blocks until it returns.

## 2. Really starting a new thread

**JavaScript**
```js
import { Worker, threadId } from "node:worker_threads";

const w = new Worker(
  `console.log("task runs on thread", require("node:worker_threads").threadId);`,
  { eval: true }
);                                         // already starting — the constructor returns immediately
console.log("main is thread", threadId);   // printed first: the worker is still booting
w.on("exit", () => console.log("worker done"));
// main is thread 0
// task runs on thread 1
// worker done
```

**Java**
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread t = new Thread(() -> System.out.println("task runs on " + Thread.currentThread().getName()), "worker-1");
        t.start();   // creates the new thread, which calls run()
        t.join();
        System.out.println("main is " + Thread.currentThread().getName());
    }
}
// task runs on worker-1
// main is main
```

**What changed:** Java separates *create* (`new Thread`) from *launch* (`start()`); a JS `Worker` launches as soon as it's constructed.

## 3. Starting twice

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// There is no start() to call twice. To "run again", make a new Worker.
const code = `require("node:worker_threads").parentPort.postMessage("ran");`;
for (let i = 1; i <= 2; i++) {
  await new Promise((resolve) => {
    const w = new Worker(code, { eval: true });
    w.on("message", (m) => console.log(`worker #${i}:`, m));
    w.on("exit", resolve);
  });
}
// worker #1: ran
// worker #2: ran
```

**Java**
```java
Thread t = new Thread(() -> System.out.println("ran"));
t.start();
t.join();
try {
    t.start();   // a Thread object is single-use
} catch (IllegalThreadStateException e) {
    System.out.println("second start(): " + e.getClass().getSimpleName());
}
t.run();         // allowed (just a method) — but prints nothing: a finished Thread drops its Runnable
// ran
// second start(): IllegalThreadStateException
```

**What changed:** both languages make you create a **new** thread object to run again; Java just tells you loudly with an exception if you try to reuse one.

## 4. `start()` returns immediately — wait for the result

**JavaScript**
```js
import { Worker } from "node:worker_threads";
import { once } from "node:events";

const shared = new Int32Array(new SharedArrayBuffer(4));
const w = new Worker(
  `const { workerData } = require("node:worker_threads"); Atomics.store(workerData, 0, 42);`,
  { eval: true, workerData: shared }
);
console.log("right after new Worker:", Atomics.load(shared, 0)); // right after new Worker: 0
await once(w, "exit");                                           // like join()
console.log("after exit:", Atomics.load(shared, 0));             // after exit: 42
```

**Java**
```java
int[] result = new int[1];
Thread t = new Thread(() -> result[0] = 42);
t.start();
// reading result[0] here could still give 0 — the thread may not have run yet
t.join();                                   // wait for it
System.out.println("after join: " + result[0]);   // after join: 42
```

**What changed:** `await once(worker, "exit")` plays the role of `join()` — in both, code right after the start does not see the thread's work.

## 5. A `Runnable` has no `start()`

**JavaScript**
```js
// A plain function can't start a thread by itself either —
// you hand it (as source code) to something that can.
import { Worker } from "node:worker_threads";

const greet = () => console.log("hello from a worker");
// greet.start();  // ❌ TypeError: greet.start is not a function
try { greet.start(); } catch (e) { console.log(e.constructor.name); } // TypeError
const w = new Worker(`(${greet.toString()})()`, { eval: true });
w.on("exit", () => console.log("done"));
// TypeError
// hello from a worker
// done
```

**Java**
```java
Runnable greet = () -> System.out.println("hello from a thread");
// greet.start();   // ❌ error: cannot find symbol  symbol: method start()
Thread t = new Thread(greet);   // wrap it
t.start();
t.join();
// hello from a thread
```

**What changed:** in Java the task (`Runnable`) and the thread (`Thread`) are separate objects; in JS the "task" for a worker has to be code the worker can load (a file or an eval string), not a live function object.

## Summary

| Question | JavaScript | Java |
|---|---|---|
| Run on the current thread | `task()` | `t.run()` |
| Run on a new thread | `new Worker(code, { eval: true })` | `t.start()` |
| Returns immediately? | yes (constructor) | yes (`start()`) |
| Reuse the same thread object | not possible — new Worker | `IllegalThreadStateException` — new Thread |
| Wait for completion | `await once(w, "exit")` | `t.join()` |
