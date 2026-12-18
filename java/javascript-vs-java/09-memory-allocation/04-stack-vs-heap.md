# Stack vs Heap — JavaScript vs Java

> Companion to [04-stack-vs-heap.md](../../geeksforgeeks-notes/09-memory-allocation/04-stack-vs-heap.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

Both runtimes use a **stack** for function calls and a **heap** for objects. The biggest practical difference: JS closures can keep "local" variables alive after the function returns, so V8 moves those locals to the heap. Java lambdas only capture *copies* of effectively-final locals.

| | JavaScript (V8) | Java (JVM) |
|---|---|---|
| Stack holds | frames: arguments, locals, return address | frames: locals, params, operand stack, return info |
| Heap holds | objects, arrays, functions, closure contexts, strings | objects, arrays (incl. strings) |
| Stacks per process | one per isolate (main thread + each worker) | one per thread |
| Heap shared between threads | ❌ each worker has its own | ✅ one heap |
| Locals outlive the call? | ✅ if a closure captures them (moved to a heap "context") | ❌ lambdas get a copy; locals must be effectively final |
| Stack too deep | `RangeError: Maximum call stack size exceeded` | `StackOverflowError` |
| Size flags | `--stack-size`, `--max-old-space-size` | `-Xss`, `-Xms` / `-Xmx` |
| Young / old generations | new space / old space | Eden + Survivors / Old Gen |

## 1. Frames are pushed and popped (LIFO)

**JavaScript**
```js
const log = [];
function factorial(n) {
  log.push(`push ${n}`);
  const result = n <= 1 ? 1 : n * factorial(n - 1);
  log.push(`pop ${n}`);
  return result;
}

console.log(factorial(3)); // 6
console.log(log.join(", ")); // push 3, push 2, push 1, pop 1, pop 2, pop 3
```

**Java**
```java
List<String> log = new ArrayList<>();
int factorial(int n) {
    log.add("push " + n);
    int result = n <= 1 ? 1 : n * factorial(n - 1);
    log.add("pop " + n);
    return result;
}

System.out.println(factorial(3));          // 6
System.out.println(String.join(", ", log)); // push 3, push 2, push 1, pop 1, pop 2, pop 3
```

**What changed:** nothing — every call gets a frame, the last one in is the first one out.

## 2. Values are copied, objects are shared

**JavaScript**
```js
function update(count, marks) {
  count++;          // local copy in this frame
  marks.push(90);   // same array on the heap
}

let count = 1;
const marks = [70, 80];
update(count, marks);
console.log(count, marks); // 1 [ 70, 80, 90 ]
```

**Java**
```java
void update(int count, List<Integer> marks) {
    count++;          // copy in update()'s frame
    marks.add(90);    // same list on the heap
}

int count = 1;
List<Integer> marks = new ArrayList<>(List.of(70, 80));
update(count, marks);
System.out.println(count + " " + marks); // 1 [70, 80, 90]
```

**What changed:** same rule: the new frame gets copies of primitives and copies of *references*, so both frames point to the same heap object.

## 3. Running out of stack

**JavaScript**
```js
let depth = 0;
function down() { depth++; down(); }

try {
  down();
} catch (e) {
  console.log(e.name);        // RangeError
  console.log(depth > 1000);  // true (real depth varies, often ~10,000)
}
```

**Java**
```java
int depth = 0;
void down() { depth++; down(); }

try {
    down();
} catch (StackOverflowError e) {
    System.out.println(e.getClass().getSimpleName()); // StackOverflowError
    System.out.println(depth > 1000);                 // true (real depth varies with -Xss)
}
```

**What changed:** JS throws a normal `RangeError`; Java throws an `Error` subclass. Both can be caught, and in both the fix is the same — turn deep recursion into a loop.

## 4. Closures keep locals alive (JS) vs captured copies (Java)

**JavaScript**
```js
function makeCounter() {
  let n = 0;                 // a "local" — but captured below, so V8 puts it in a heap context
  return () => ++n;          // the closure keeps that context alive
}

const next = makeCounter();  // makeCounter's frame is gone…
console.log(next(), next(), next()); // 1 2 3 — …but n lives on, and can change
```

**Java**
```java
import java.util.function.IntSupplier;

IntSupplier makeCounter() {
    int n = 0;
    // return () -> ++n;     // ❌ local variables referenced from a lambda expression must be final or effectively final
    int[] box = {0};         // workaround: put the state in a heap object
    return () -> ++box[0];
}

IntSupplier next = makeCounter();
System.out.println(next.getAsInt() + " " + next.getAsInt() + " " + next.getAsInt()); // 1 2 3
```

**What changed:** in Java a local truly dies with its frame — a lambda only receives a copy, so the compiler forbids changing it. JS closures capture the *variable*, which forces V8 to allocate it on the heap.

## 5. Threads: private stacks, shared (or not) heap

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// Each worker gets its own stack AND its own heap. Only SharedArrayBuffer is shared.
const shared = new Int32Array(new SharedArrayBuffer(4));
const code = `
  const { workerData } = require("node:worker_threads");
  for (let i = 0; i < 1000; i++) Atomics.add(workerData, 0, 1);
`;
const workers = [1, 2].map(() => new Worker(code, { eval: true, workerData: shared }));
let done = 0;
for (const w of workers) {
  w.on("exit", () => {
    if (++done === 2) console.log(Atomics.load(shared, 0)); // 2000
  });
}
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger total = new AtomicInteger();   // one object on the shared heap
Runnable work = () -> {
    for (int i = 0; i < 1000; i++) {         // `i` is on each thread's own stack
        total.incrementAndGet();
    }
};
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start();
a.join(); b.join();
System.out.println(total.get()); // 2000
```

**What changed:** in Java every object is reachable from every thread, so locals (stack) are the only automatically thread-safe data. In Node, normal objects are never shared between workers; you opt in to sharing with `SharedArrayBuffer` + `Atomics`.

## Summary

| Topic | JavaScript (V8) | Java (JVM) |
|---|---|---|
| Call frames | LIFO stack | LIFO stack |
| Objects | heap | heap |
| Primitives passed to a function | copied | copied |
| Objects passed to a function | reference copied | reference copied |
| Too-deep recursion | `RangeError` | `StackOverflowError` |
| Locals captured by closures | moved to heap, mutable | copied, must be effectively final |
| Threads and the heap | worker = own heap; share via `SharedArrayBuffer` | all threads share the heap |
| Generations | new space / old space | young (Eden, Survivors) / old |
| Escape analysis | TurboFan can avoid allocations | C2 can avoid allocations (scalar replacement) |
