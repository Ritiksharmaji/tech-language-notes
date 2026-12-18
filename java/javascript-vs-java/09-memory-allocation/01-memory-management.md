# Memory Management — JavaScript vs Java

> Companion to [01-memory-management.md](../../geeksforgeeks-notes/09-memory-allocation/01-memory-management.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

Both languages are **garbage-collected**: you allocate, a runtime frees. The difference is how much of the machinery is *specified*. The JVM spec names five memory areas; the JavaScript spec says nothing about memory at all — everything here is how **V8** (the engine inside Node and Chrome) happens to do it.

| | JavaScript (Node / V8) | Java (HotSpot JVM) |
|---|---|---|
| Who manages memory | the engine (V8) | the JVM |
| Free memory yourself | ❌ no `free` / `delete` (the `delete` operator removes a *property*, not memory) | ❌ no `free` / `delete` |
| Allocate | object/array literals, `new`, closures, strings | `new`, array creation, literals, autoboxing |
| Memory areas in the spec | none — engine detail | 5: method area, heap, JVM stack, PC register, native stack |
| Read usage from code | `process.memoryUsage()`, `v8.getHeapStatistics()` | `Runtime.getRuntime()`, `ManagementFactory` MXBeans |
| Max heap flag | `node --max-old-space-size=512` (MB) | `java -Xmx512m` |
| Stack size flag | `node --stack-size=…` (KB, rarely touched) | `java -Xss1m` |
| Heap full | `FATAL ERROR: … JavaScript heap out of memory` (process dies) | `OutOfMemoryError: Java heap space` (an `Error`, can be caught) |
| Stack full | `RangeError: Maximum call stack size exceeded` | `StackOverflowError` |
| Bytecode + JIT | Ignition (interpreter) → Sparkplug / Maglev / TurboFan (JIT) | interpreter → C1 / C2 (JIT) |

## 1. You only allocate — the runtime frees

**JavaScript**
```js
function makeOrder(id) {
  const items = ["pen", "book"];        // array allocated on the V8 heap
  return { id, items, total: 120 };     // object allocated on the heap
}

let order = makeOrder(1);
console.log(order.id, order.items.length); // 1 2
order = null;                              // no free(): the object is now unreachable
// V8's GC reclaims it at some later point — you can't tell when
console.log(order);                        // null
```

**Java**
```java
class Order {
    int id; String[] items; int total;
    Order(int id) { this.id = id; this.items = new String[]{"pen", "book"}; this.total = 120; }
}

Order order = new Order(1);                 // object + array on the heap
System.out.println(order.id + " " + order.items.length); // 1 2
order = null;                               // eligible for GC — no delete/free
System.out.println(order);                  // null
```

**What changed:** nothing in the idea — both hand freeing to a GC. Java just has a `new` keyword everywhere and a class to describe the object.

## 2. Where variables live

**JavaScript**
```js
let created = 0;                  // module-level variable: lives as long as the module

class Counter {
  static instances = 0;           // static field: stored on the class object (heap)
  value = 0;                      // instance field: inside each object (heap)
  bump() {
    const step = 1;               // local: in bump()'s frame — unless a closure captures it
    this.value += step;
  }
}

const c = new Counter();          // c holds a reference; the object is on the heap
c.bump(); c.bump();
Counter.instances++; created++;
console.log(c.value, Counter.instances, created); // 2 1 1
```

**Java**
```java
class Counter {
    static int instances;   // static field: belongs to the class (HotSpot: with the Class mirror, on the heap)
    int value;              // instance field: inside the object, on the heap
    void bump() {
        int step = 1;       // local primitive: in bump()'s stack frame
        value += step;
    }
}

Counter c = new Counter();
c.bump(); c.bump();
Counter.instances++;
System.out.println(c.value + " " + Counter.instances); // 2 1
```

**What changed:** the same three places (static / instance / local). In Java a local primitive is *guaranteed* to be in the stack frame; in JS a local captured by a closure is moved to a heap "context" by V8, so "locals live on the stack" is only mostly true.

## 3. Reading memory usage from code

**JavaScript**
```js
import v8 from "node:v8";

const m = process.memoryUsage();        // all values in bytes, change every run
console.log(Object.keys(m));            // [ 'rss', 'heapTotal', 'heapUsed', 'external', 'arrayBuffers' ]
console.log(m.heapUsed > 0);            // true
console.log(m.heapUsed <= m.heapTotal); // true
console.log(m.rss > m.heapTotal);       // true — the process uses more than the JS heap

const limitMB = v8.getHeapStatistics().heap_size_limit / 1024 / 1024;
console.log(limitMB > 0);               // true (the real value varies, e.g. ~4144 on a 64-bit machine)
```

**Java**
```java
Runtime rt = Runtime.getRuntime();       // all values in bytes, change every run
long total = rt.totalMemory();           // heap currently reserved
long free  = rt.freeMemory();            // unused part of that
long used  = total - free;
long max   = rt.maxMemory();             // roughly -Xmx
System.out.println(used > 0);            // true
System.out.println(used <= total);       // true
System.out.println(total <= max);        // true
System.out.println(rt.availableProcessors() > 0); // true
```

**What changed:** `heapUsed` / `heapTotal` / `heap_size_limit` map to `total - free` / `totalMemory` / `maxMemory`. Node also reports `rss` and `external` (memory outside the JS heap, e.g. `Buffer`s) — Java needs MXBeans for the non-heap side.

## 4. Sizing the heap and stack

**JavaScript**
```js
import v8 from "node:v8";

// Set at start-up only (shown in comments, not run here):
//   node --max-old-space-size=512 app.js   → old-generation heap capped at ~512 MB
//   node --stack-size=2000 app.js          → bigger call stack (KB); can crash the process if set too high
//   NODE_OPTIONS="--max-old-space-size=512" npm start
console.log(Array.isArray(process.execArgv)); // true — flags passed to node itself land here
console.log(v8.getHeapStatistics().heap_size_limit > 0); // true
```

**Java**
```java
import java.lang.management.*;

// Set at start-up only (shown in comments, not run here):
//   java -Xms256m -Xmx512m Main.java   → initial / max heap
//   java -Xss2m Main.java              → stack size per thread
//   java -XX:MaxMetaspaceSize=128m …   → cap class metadata
var args = ManagementFactory.getRuntimeMXBean().getInputArguments(); // JVM flags this process got
System.out.println(args != null);                                   // true
System.out.println(Runtime.getRuntime().maxMemory() > 0);           // true
```

**What changed:** `--max-old-space-size` (MB, a number) ≈ `-Xmx512m` (with a unit). Java has far more knobs (initial size, per-thread stack, metaspace); Node mostly only needs the old-space limit.

## 5. When memory runs out

**JavaScript**
```js
function dig(n) { return dig(n + 1); }

try {
  dig(0);
} catch (e) {
  console.log(e instanceof RangeError); // true
  console.log(e.message);               // Maximum call stack size exceeded
}

// Heap exhaustion is NOT catchable in Node: the process prints
//   FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory
// and exits. (Not run here, obviously.)
```

**Java**
```java
int depth = 0;
void dig() { depth++; dig(); }

try {
    dig();
} catch (StackOverflowError e) {             // an Error, not an Exception
    System.out.println(e.getClass().getSimpleName()); // StackOverflowError
    System.out.println(depth > 1000);                 // true (exact depth varies with -Xss)
}

// Heap exhaustion throws java.lang.OutOfMemoryError: Java heap space.
// It *can* be caught, but the JVM is usually in a bad state — let it crash
// and use -XX:+HeapDumpOnOutOfMemoryError to see why.
```

**What changed:** stack overflow is catchable in both (`RangeError` vs `StackOverflowError`). Heap exhaustion kills a Node process outright, while Java throws `OutOfMemoryError` — catchable in theory, but rarely a good idea.

## Summary

| Topic | JavaScript (V8) | Java (JVM) |
|---|---|---|
| Freeing memory | GC only | GC only |
| Memory model in the spec | none | 5 runtime data areas |
| Statics / instance fields | on the heap | on the heap |
| Locals | stack frame, or heap context if captured by a closure | stack frame |
| Usage from code | `process.memoryUsage()` | `Runtime.getRuntime()` |
| Heap limit | `--max-old-space-size=<MB>` | `-Xmx<size>` |
| Stack limit | `--stack-size=<KB>` | `-Xss<size>` |
| Out of stack | `RangeError` | `StackOverflowError` |
| Out of heap | fatal, process exits | `OutOfMemoryError` |
