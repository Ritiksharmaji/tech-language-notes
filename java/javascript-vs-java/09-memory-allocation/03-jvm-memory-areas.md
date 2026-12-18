# Types of Memory Areas — JavaScript vs Java

> Companion to [03-jvm-memory-areas.md](../../geeksforgeeks-notes/09-memory-allocation/03-jvm-memory-areas.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

The five JVM runtime data areas come from the **JVM specification**. JavaScript has no such spec — the closest thing is how **V8** splits its memory, which is an engine detail that changes between Node versions. So this page maps each JVM area to "what V8 does instead", not to a JS language feature.

| JVM area | Shared? | Closest thing in Node / V8 |
|---|---|---|
| **Heap** | shared by all threads | V8 heap — but one **per isolate** (main thread and each worker get their own) |
| **Method area** (HotSpot: Metaspace) | shared | V8 keeps bytecode, compiled code and hidden classes *inside* its heap (code space, trusted space…) |
| **JVM stack** | per thread | the call stack — one per isolate (main thread, each worker) |
| **PC register** | per thread | no visible equivalent; internal to V8's interpreter |
| **Native method stack** | per thread | native (C++) frames of Node add-ons / libuv — not visible from JS |
| *Off-heap / direct memory* (not one of the five) | — | `Buffer` / `ArrayBuffer` memory, reported as `external` / `arrayBuffers` |

## 1. The heap: shared in Java, per-isolate in Node

**JavaScript**
```js
import { Worker } from "node:worker_threads";

const scores = [10, 20];

// A worker has its OWN V8 heap: it can't see `scores`; data is copied in.
const code = `
  const { parentPort, workerData } = require("node:worker_threads");
  workerData.push(99);                       // changes the worker's copy only
  parentPort.postMessage(workerData.length);
`;
const w = new Worker(code, { eval: true, workerData: scores });
w.on("message", (len) => {
  console.log("worker saw length", len);     // worker saw length 3
  console.log("main still has", scores);     // main still has [ 10, 20 ]
});
```

**Java**
```java
List<Integer> scores = Collections.synchronizedList(new ArrayList<>(List.of(10, 20)));

// All threads share ONE heap: the thread changes the very same list.
Thread t = new Thread(() -> scores.add(99));
t.start();
t.join();
System.out.println(scores);   // [10, 20, 99]
```

**What changed:** Java threads share every object, so you need synchronisation. Node workers share nothing by default (only `SharedArrayBuffer` memory is truly shared) — the "heap per isolate" design is why JS doesn't need locks for normal objects.

## 2. Listing the real memory regions

**JavaScript**
```js
import v8 from "node:v8";

// Space names are a V8 detail and change between Node versions.
const names = v8.getHeapSpaceStatistics().map((s) => s.space_name);
console.log(names.includes("new_space"));   // true — young objects
console.log(names.includes("old_space"));   // true — long-lived objects
console.log(names.includes("code_space"));  // true — JIT-compiled machine code
// Full list varies, e.g. read_only_space, new_space, old_space, code_space,
// large_object_space, new_large_object_space, …
```

**Java**
```java
import java.lang.management.*;

// Pool names depend on the collector (G1 shown in the comments).
List<String> pools = ManagementFactory.getMemoryPoolMXBeans().stream().
        map(MemoryPoolMXBean::getName).toList();
System.out.println(pools.contains("Metaspace"));                          // true — the method area
System.out.println(pools.stream().anyMatch(n -> n.startsWith("CodeHeap"))); // true — JIT code cache
// Full list varies, e.g. CodeHeap 'non-nmethods', Metaspace, CodeHeap 'profiled nmethods',
// Compressed Class Space, G1 Eden Space, G1 Old Gen, G1 Survivor Space, CodeHeap 'non-profiled nmethods'
```

**What changed:** Java separates **class metadata** (Metaspace, native memory) from the object heap. V8 puts compiled code and object layouts into special spaces of the *same* heap. Both have a "young" and an "old" area for objects.

## 3. The stack: one per thread vs one per isolate

**JavaScript**
```js
function outer() { inner(); }
function inner() {
  // Each call pushed a frame; the stack trace shows them, newest first.
  const frames = new Error().stack.split("\n").slice(1, 3).map((l) => l.trim().split(" ")[1]);
  console.log(frames); // [ 'inner', 'outer' ]
}
outer();
```

**Java**
```java
public class Main {
    static void outer() { inner(); }
    static void inner() {
        StackTraceElement[] st = Thread.currentThread().getStackTrace();
        // [0] is getStackTrace itself, then the frames newest first
        System.out.println(st[1].getMethodName() + " " + st[2].getMethodName()); // inner outer
    }
    public static void main(String[] args) {
        outer();
    }
}
```

**What changed:** same LIFO frames. Java gives *every* thread its own stack (size `-Xss`), so 1,000 threads = 1,000 stacks. Node has one stack on the main thread plus one per worker; async callbacks start on a fresh, empty stack each time the event loop runs them.

## 4. PC register and native stack — not visible in JS

**JavaScript**
```js
// There is no way to read "the current instruction" from JS, and native (C++)
// frames from add-ons or libuv never show up in a JS stack trace.
// The closest you get: which code is running, via the stack.
function whereAmI() {
  return new Error().stack.split("\n")[1].includes("whereAmI");
}
console.log(whereAmI()); // true
```

**Java**
```java
// The PC register is also invisible from Java code — it's JVM-internal.
// Native methods (marked `native`) run on the native method stack; they look like
// normal frames in a stack trace, flagged as native.
import java.lang.reflect.*;

Method m = Object.class.getMethod("hashCode");
System.out.println(Modifier.isNative(m.getModifiers())); // true
```

**What changed:** neither language lets you touch the PC register. Java at least *names* native methods with the `native` keyword; in Node, native code lives in add-ons and core bindings you can't see from JS.

## 5. Memory outside the heap

**JavaScript**
```js
const before = process.memoryUsage().arrayBuffers;
const buf = Buffer.alloc(1024 * 1024);          // 1 MB, stored OUTSIDE the V8 heap
const after = process.memoryUsage().arrayBuffers;

console.log(buf.length);                         // 1048576
console.log(after - before >= 1024 * 1024);      // true — counted as arrayBuffers/external, not heapUsed
```

**Java**
```java
import java.nio.ByteBuffer;

ByteBuffer heapBuf   = ByteBuffer.allocate(1024 * 1024);        // byte[] on the Java heap
ByteBuffer directBuf = ByteBuffer.allocateDirect(1024 * 1024);  // native memory, outside the heap
System.out.println(heapBuf.isDirect() + " " + directBuf.isDirect()); // false true
System.out.println(directBuf.capacity());                            // 1048576
// Cap direct memory with -XX:MaxDirectMemorySize=…
```

**What changed:** both runtimes keep big binary buffers off the GC heap. That's why a process's real memory (RSS) is bigger than `--max-old-space-size` / `-Xmx` in both worlds.

## Summary

| Topic | JavaScript (V8) | Java (JVM) |
|---|---|---|
| Spec defines memory areas | ❌ | ✅ five |
| Object heap | one per isolate (main + each worker) | one per JVM, shared by all threads |
| Class / code metadata | special spaces inside the V8 heap | Metaspace (native) + code cache |
| Call stack | per isolate | per thread (`-Xss`) |
| PC register | internal | internal |
| Native frames | add-ons / libuv, invisible | native method stack, `native` keyword |
| Off-heap buffers | `Buffer`, `ArrayBuffer` | `ByteBuffer.allocateDirect` |
| Inspect from code | `v8.getHeapSpaceStatistics()` | `ManagementFactory.getMemoryPoolMXBeans()` |
