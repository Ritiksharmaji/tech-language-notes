# StringBuffer Class — JavaScript vs Java

> Companion to [05-stringbuffer.md](../../geeksforgeeks-notes/04-strings/05-stringbuffer.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no mutable string type** and no shared-memory threads for ordinary objects, so there is no real `StringBuffer` equivalent. The closest JS habits are "collect pieces in an array, then `join`" and, for true parallelism, `worker_threads` that each build their own text and send it back.

## At a glance

| | JavaScript | Java `StringBuffer` |
|---|---|---|
| Mutable text type | ❌ none — use an array of parts | ✅ edits in place |
| Thread safety | one thread per realm; workers don't share objects | every public method `synchronized` |
| Capacity / growth | engine detail (V8 uses ropes for `+=`) | visible: `capacity()`, `ensureCapacity`, grows `old*2+2` |
| Chaining | array methods return new arrays / lengths | mutators return `this` |
| Content equality | compare joined strings | `equals` is identity → compare `toString()` |
| Modern choice | array + `join`, or `+=` | `StringBuilder` (unsynchronized) |

## 1. Building text in place

**JavaScript**
```js
const parts = ["Hello"];
parts.push(" ", "Asha");
parts.splice(1, 0, ",");        // insert at index 1
console.log(parts.join(""));    // Hello, Asha
```

**Java**
```java
StringBuffer sb = new StringBuffer("Hello");
sb.append(" ").append("Asha");      // chaining — append returns this
sb.insert(5, ",");
System.out.println(sb);             // Hello, Asha
```

**What changed:** Java has an actual mutable character sequence; JS simulates it with an array of strings and a final `join`.

## 2. Editing: replace, delete, reverse

**JavaScript**
```js
let s = "Hello World";
s = s.slice(0, 6) + "Ravi" + s.slice(11);   // replace [6, 11)
console.log(s);                            // Hello Ravi
s = s.slice(0, 5) + s.slice(6);            // delete index 5
console.log(s);                            // HelloRavi
console.log([...s].reverse().join(""));    // ivaRolleH
```

**Java**
```java
StringBuffer sb = new StringBuffer("Hello World");
sb.replace(6, 11, "Ravi");
System.out.println(sb);             // Hello Ravi
sb.deleteCharAt(5);
System.out.println(sb);             // HelloRavi
sb.reverse();
System.out.println(sb);             // ivaRolleH
```

**What changed:** each JS edit builds a new string; Java mutates one object. Ranges are `[start, end)` in both.

## 3. Length vs capacity

**JavaScript**
```js
// No capacity concept — strings are sized exactly; the engine handles growth.
const parts = [];
for (let i = 0; i < 20; i++) parts.push("x");
console.log(parts.join("").length); // 20
```

**Java**
```java
StringBuffer sb = new StringBuffer();
System.out.println(sb.length() + " " + sb.capacity()); // 0 16
sb.append("x".repeat(20));
System.out.println(sb.length() + " " + sb.capacity()); // 20 34  — 16*2+2
sb.trimToSize();
System.out.println(sb.capacity());                     // 20
```

**What changed:** Java exposes the internal array size so you can pre-size (`new StringBuffer(1000)`) and avoid copying; JS hides it completely.

## 4. Thread safety — what JS does instead

**JavaScript**
```js
// No shared mutable string between threads. Each worker builds its own text and posts it back.
import { Worker } from "node:worker_threads";

const code = `
  const { parentPort, workerData } = require("node:worker_threads");
  parentPort.postMessage("w" + workerData + ":" + "x".repeat(3));
`;
const run = id => new Promise(res =>
  new Worker(code, { eval: true, workerData: id }).once("message", res));

const results = await Promise.all([1, 2].map(run));
console.log(results.join(" | ")); // w1:xxx | w2:xxx
```

**Java**
```java
StringBuffer shared = new StringBuffer();
Thread t1 = new Thread(() -> { for (int i = 0; i < 1000; i++) shared.append('a'); });
Thread t2 = new Thread(() -> { for (int i = 0; i < 1000; i++) shared.append('b'); });
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(shared.length()); // 2000 — no lost appends, each append is synchronized
```

**What changed:** Java threads share heap objects, so `StringBuffer` locks each call. JS workers never share normal objects (only `SharedArrayBuffer` + `Atomics`), so the "build per thread, combine at the end" pattern is the only one — which is also the pattern the Java note recommends.

## 5. Single calls are atomic, sequences are not

**JavaScript**
```js
// Single-threaded event loop: a synchronous block can't be interrupted,
// so check-then-act is safe as long as there's no await in between.
const queue = ["a", "b"];
if (queue.length > 0) queue.shift();
console.log(queue); // [ 'b' ]
```

**Java**
```java
StringBuffer sb = new StringBuffer("ab");
synchronized (sb) {                 // make the check + delete one atomic step
    if (sb.length() > 0) sb.deleteCharAt(0);
}
System.out.println(sb);             // b
```

**What changed:** JS gets atomic synchronous blocks for free from the event loop; in Java two separately-synchronized calls can interleave with another thread, so you lock around the sequence.

## 6. Equality

**JavaScript**
```js
const a = ["hi"], b = ["hi"];
console.log(a === b);                   // false — different arrays
console.log(a.join("") === b.join("")); // true
```

**Java**
```java
StringBuffer a = new StringBuffer("hi"), b = new StringBuffer("hi");
System.out.println(a.equals(b));                        // false — identity
System.out.println(a.toString().equals(b.toString()));  // true
System.out.println(a.compareTo(b) == 0);                // true (Java 11+)
System.out.println("hi".contentEquals(a));              // true
```

**What changed:** same rule as JS arrays — the container compares by identity, so compare the text.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Mutable text | array of parts + `join` | `StringBuffer` / `StringBuilder` |
| Insert / delete / reverse | rebuild with `slice` / spread | `insert`, `delete`, `reverse` in place |
| Pre-size | not possible | constructor capacity, `ensureCapacity` |
| Multi-threaded text | workers build separately, combine | `StringBuffer`, or per-thread + combine |
| Compare content | compare strings | `toString().equals`, `contentEquals`, `compareTo` |
