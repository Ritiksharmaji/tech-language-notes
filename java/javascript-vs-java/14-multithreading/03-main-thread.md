# Main Thread — JavaScript vs Java

> Companion to [03-main-thread.md](../../geeksforgeeks-notes/14-multithreading/03-main-thread.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Who runs your entry code | the main thread (runs the module + event loop) | the `main` thread calls `main(String[])` |
| Identify it | `isMainThread`, `threadId === 0` | `Thread.currentThread().getName()` → `"main"` |
| Program keeps running while… | there are pending handles (timers, sockets, workers) | any **non-daemon** thread is alive |
| "Don't keep the program alive" | `timer.unref()`, `worker.unref()` | `setDaemon(true)` before `start()` |
| Uncaught error in main | whole process exits | only the main thread dies; other threads continue |
| Waiting on yourself | an unresolved Promise — process may just exit | `currentThread().join()` hangs forever |

## 1. Which thread am I on?

**JavaScript**
```js
import { isMainThread, threadId, Worker } from "node:worker_threads";

console.log("main?", isMainThread, "id", threadId); // main? true id 0
const w = new Worker(
  `const wt = require("node:worker_threads"); console.log("main?", wt.isMainThread, "id", wt.threadId);`,
  { eval: true }
);
// main? false id 1
```

**Java**
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread me = Thread.currentThread();
        System.out.println(me.getName() + " priority " + me.getPriority() + " daemon " + me.isDaemon());
        Thread t = new Thread(() -> System.out.println("I am " + Thread.currentThread().getName()));
        t.start();
        t.join();
    }
}
// main priority 5 daemon false
// I am Thread-0
```

**What changed:** Java gives the main thread a name, a priority and a daemon flag you can read and change; Node only tells you *whether* you're on the main thread and its numeric id.

## 2. Renaming / tagging threads

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// The main thread has no name to change; you can tag the PROCESS and pass a label to workers.
process.title = "asha-app";
console.log(process.title); // asha-app
const w = new Worker(
  `const { workerData } = require("node:worker_threads"); console.log("worker label:", workerData.label);`,
  { eval: true, workerData: { label: "ravi-worker" } }
);
// worker label: ravi-worker
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        Thread.currentThread().setName("asha-main");
        System.out.println(Thread.currentThread().getName()); // asha-main
    }
}
```

**What changed:** Java threads carry their own name (handy in logs and thread dumps); in Node you label work yourself.

## 3. When does the program end?

**JavaScript**
```js
// A pending timer keeps Node alive ...
setTimeout(() => console.log("timer fired"), 20);
// ... unless it is unref()'d — then it's like a daemon thread.
setTimeout(() => console.log("never printed"), 1000).unref();
console.log("main code finished");
// main code finished
// timer fired
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        Thread user = new Thread(() -> {
            sleep(50);
            System.out.println("user thread still finished");
        });
        Thread daemon = new Thread(() -> {
            sleep(5000);
            System.out.println("never printed");
        });
        daemon.setDaemon(true);   // must be before start()
        user.start();
        daemon.start();
        System.out.println("main() returned");
    }   // JVM waits for 'user', but not for 'daemon'

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}
// main() returned
// user thread still finished
```

**What changed:** Node decides by "are there ref'd handles left?", Java by "are there non-daemon threads left?" — `unref()` is the JS twin of `setDaemon(true)`.

## 4. An uncaught error

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// An error inside a worker kills only the worker; main gets an 'error' event.
const w = new Worker(`throw new Error("boom in worker");`, { eval: true });
w.on("error", (e) => console.log("main caught:", e.message));
w.on("exit", (code) => console.log("worker exit code", code, "- main still alive"));
// main caught: boom in worker
// worker exit code 1 - main still alive
// (An uncaught error on the MAIN thread would end the whole process.)
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        Thread other = new Thread(() -> {
            try { Thread.sleep(100); } catch (InterruptedException e) { }
            System.out.println("other thread finished anyway");
        });
        other.start();
        try {
            throw new IllegalStateException("boom in main");
        } catch (IllegalStateException e) {
            // caught here only so this demo exits cleanly; uncaught, main would die
            // but 'other' would STILL print its line.
            System.out.println("main: " + e.getMessage());
        }
    }
}
// main: boom in main
// other thread finished anyway
```

**What changed:** in Java an uncaught exception kills only the thread it happened on; in Node an uncaught error on the main thread ends the whole process (workers die with it).

## 5. Waiting for yourself

**JavaScript**
```js
// A Promise that never settles does NOT hang Node — with no pending handles, the process exits.
async function waitForever() {
  await new Promise(() => {});
  console.log("never printed");
}
waitForever();
process.on("exit", () => console.log("process exited — nothing was left to do"));
// process exited — nothing was left to do
```

**Java**
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        long t0 = System.currentTimeMillis();
        Thread.currentThread().join(200);   // waits for itself — only the timeout ends it
        // Thread.currentThread().join();   // no timeout = hangs forever
        System.out.println("waited at least 200 ms: " + (System.currentTimeMillis() - t0 >= 200));
    }
}
// waited at least 200 ms: true
```

**What changed:** a self-join in Java is a permanent hang (a blocked thread keeps the JVM alive); an awaited-forever Promise in Node blocks nothing, so the process just quietly exits.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Am I the main thread? | `isMainThread` | `Thread.currentThread().getName()` |
| Name / priority | none for threads (`process.title` for the process) | `setName`, `setPriority` (default 5) |
| Don't block exit | `unref()` | `setDaemon(true)` |
| Program end | no ref'd handles left | no non-daemon threads left |
| Uncaught error on main | process exits | only main dies |
