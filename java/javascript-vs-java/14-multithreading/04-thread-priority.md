# Thread Priority — JavaScript vs Java

> Companion to [04-thread-priority.md](../../geeksforgeeks-notes/14-multithreading/04-thread-priority.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no thread priority**. Workers all run at the priority of the Node process. The nearest things are the **process** priority (`os.getPriority` / `os.setPriority`, the OS "nice" value) and the event loop's **fixed queue order** (sync code → `process.nextTick` / Promise microtasks → timers / `setImmediate`).

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Per-thread priority | ❌ none | ✅ 1–10 per `Thread` |
| Closest thing | process nice value `-20` (highest) … `19` (lowest) via `os` | `Thread.MIN_PRIORITY`…`MAX_PRIORITY` |
| Default | `0` | `5` (`NORM_PRIORITY`) |
| Out of range | `ERR_OUT_OF_RANGE` (RangeError) | `IllegalArgumentException` |
| Guaranteed order? | event loop queues **are** ordered | priority is only a **hint** |
| Correct way to order work | `await` | `join()`, locks, latches |

## 1. The range of values

**JavaScript**
```js
import os from "node:os";

// Process-level only. Reading it is harmless; lower = more important.
console.log(typeof os.getPriority()); // number
console.log(os.constants.priority.PRIORITY_HIGHEST, os.constants.priority.PRIORITY_LOW); // -20 19
```

**Java**
```java
System.out.println(Thread.MIN_PRIORITY + " " + Thread.NORM_PRIORITY + " " + Thread.MAX_PRIORITY); // 1 5 10
```

**What changed:** Java numbers go *up* for more important (1 → 10) and apply to one thread; OS nice values go *down* for more important (19 → -20) and apply to the whole Node process.

## 2. Setting it, and invalid values

**JavaScript**
```js
import os from "node:os";

try {
  os.setPriority(0, 50);            // 0 = this process; 50 is outside -20..19
} catch (e) {
  console.log(e.code);              // ERR_OUT_OF_RANGE
}
```

**Java**
```java
Thread t = new Thread(() -> {});
t.setPriority(Thread.MAX_PRIORITY);
System.out.println(t.getPriority());   // 10
try {
    t.setPriority(11);
} catch (IllegalArgumentException e) {
    System.out.println("11 → " + e.getClass().getSimpleName());   // 11 → IllegalArgumentException
}
```

**What changed:** both reject bad values only at runtime; Java's check is per thread object, Node's goes straight to the OS for the process.

## 3. Inheritance

**JavaScript**
```js
import { Worker } from "node:worker_threads";
import os from "node:os";

// Workers are threads of the same process, so they share its one priority.
const mainPrio = os.getPriority();
const w = new Worker(
  `const os = require("node:os"); require("node:worker_threads").parentPort.postMessage(os.getPriority());`,
  { eval: true }
);
w.on("message", (p) => console.log("worker sees same priority:", p === mainPrio)); // worker sees same priority: true
```

**Java**
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread.currentThread().setPriority(7);
        Thread child = new Thread(() ->
            System.out.println("child priority " + Thread.currentThread().getPriority()));
        child.start();     // created after the change → inherits 7
        child.join();
    }
}
// child priority 7
```

**What changed:** Java threads copy their creator's priority and can then differ; Node workers can't have a priority of their own at all.

## 4. Priority is not ordering

**JavaScript**
```js
// The event loop DOES have a guaranteed order between its queues — this is
// the only "priority" JS code can rely on.
setTimeout(() => console.log("4. timer"), 0);
setImmediate(() => console.log("5. immediate"));
Promise.resolve().then(() => console.log("3. promise microtask"));
process.nextTick(() => console.log("2. nextTick"));
console.log("1. sync code");
// 1. sync code
// 3. promise microtask   ← in an ES module, promise jobs drain before nextTick
// 2. nextTick            ← (in a CommonJS file nextTick comes first)
// 4. timer               ← timer vs immediate can swap in the main module
// 5. immediate
```

**Java**
```java
List<String> order = Collections.synchronizedList(new ArrayList<>());
Thread low = new Thread(() -> order.add("low"));
Thread high = new Thread(() -> order.add("high"));
low.setPriority(Thread.MIN_PRIORITY);
high.setPriority(Thread.MAX_PRIORITY);
low.start(); high.start();
low.join(); high.join();
System.out.println(order.size());   // 2
System.out.println(order);          // e.g. [low, high] — priority does NOT decide this; varies
```

**What changed:** JS queue order is part of the language runtime's contract; Java priority is just a hint the OS may ignore (Linux usually does).

## 5. Getting a real order

**JavaScript**
```js
const steps = [];
async function step(name, ms) {
  await new Promise((r) => setTimeout(r, ms));
  steps.push(name);
}
await step("first (slow)", 30);   // await = "wait until done"
await step("second (fast)", 1);
console.log(steps.join(" → ")); // first (slow) → second (fast)
```

**Java**
```java
List<String> steps = Collections.synchronizedList(new ArrayList<>());
Thread first = new Thread(() -> {
    try { Thread.sleep(30); } catch (InterruptedException e) { }
    steps.add("first (slow)");
});
Thread second = new Thread(() -> steps.add("second (fast)"));
first.start();
first.join();       // join() is what guarantees the order — not priority
second.start();
second.join();
System.out.println(String.join(" → ", steps));   // first (slow) → second (fast)
```

**What changed:** same rule in both — order comes from waiting (`await` / `join()`), never from priority.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Per-thread priority | none | `setPriority(1..10)` |
| Process priority | `os.setPriority` (nice) | not in the standard API |
| Invalid value | `ERR_OUT_OF_RANGE` | `IllegalArgumentException` |
| Inherited | workers share the process value | child copies the creator's |
| Reliable ordering | event-loop queues, `await` | `join()`, locks, latches |
