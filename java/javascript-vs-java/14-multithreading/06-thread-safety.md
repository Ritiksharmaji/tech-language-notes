# Thread Safety — JavaScript vs Java

> Companion to [06-thread-safety.md](../../geeksforgeeks-notes/14-multithreading/06-thread-safety.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Technique | JavaScript (Node.js) | Java |
|---|---|---|
| Don't share (confinement) | the default — each worker has its own heap | local variables / `ThreadLocal` |
| Atomic single value | `Atomics.add`, `Atomics.compareExchange` | `AtomicInteger.incrementAndGet`, `compareAndSet` |
| Immutable data | `Object.freeze` (shallow) | `record`, `final` fields, `List.copyOf` |
| Thread-safe map | not needed in one thread; between workers: send messages | `ConcurrentHashMap` |
| Check-then-act | async: cache the **Promise**, not the result | `computeIfAbsent`, `putIfAbsent`, `merge` |
| Per-thread / per-request value | `AsyncLocalStorage` | `ThreadLocal` |

## 1. Confinement: don't share at all

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// Each worker gets its own copy of the data and its own globals — nothing to race on.
const code = `
  const { parentPort, workerData } = require("node:worker_threads");
  let total = 0;                               // private to this worker
  for (const n of workerData) total += n;
  parentPort.postMessage(total);
`;
const parts = [[1, 2, 3], [4, 5, 6]];
const sums = await Promise.all(parts.map((p) => new Promise((res) =>
  new Worker(code, { eval: true, workerData: p }).once("message", res))));
console.log(sums, sums[0] + sums[1]); // [ 6, 15 ] 21
```

**Java**
```java
ExecutorService ex = Executors.newFixedThreadPool(2);
Callable<Integer> sumA = () -> { int t = 0; for (int n : new int[]{1, 2, 3}) t += n; return t; };  // t is a local
Callable<Integer> sumB = () -> { int t = 0; for (int n : new int[]{4, 5, 6}) t += n; return t; };
Future<Integer> a = ex.submit(sumA), b = ex.submit(sumB);
System.out.println(a.get() + " " + b.get() + " " + (a.get() + b.get()));   // 6 15 21
ex.shutdown();
```

**What changed:** in Java you must *choose* confinement (locals, no shared fields); in JS it's the default because workers can't see each other's objects.

## 2. Atomic values and compare-and-swap

**JavaScript**
```js
const n = new Int32Array(new SharedArrayBuffer(4));
console.log(Atomics.add(n, 0, 5));                 // 0  (returns the OLD value)
console.log(Atomics.compareExchange(n, 0, 5, 50)); // 5  (was 5 → swapped to 50)
console.log(Atomics.compareExchange(n, 0, 5, 99)); // 50 (wasn't 5 → no swap)
console.log(Atomics.load(n, 0));                   // 50
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger n = new AtomicInteger();
System.out.println(n.getAndAdd(5));          // 0
System.out.println(n.compareAndSet(5, 50));  // true
System.out.println(n.compareAndSet(5, 99));  // false
System.out.println(n.get());                 // 50
```

**What changed:** same CAS idea; Java's `compareAndSet` returns `true/false`, JS's `Atomics.compareExchange` returns the old value (compare it yourself). JS atomics only work on integer typed arrays over a `SharedArrayBuffer`.

## 3. Immutable objects

**JavaScript**
```js
"use strict";
const point = Object.freeze({ x: 1, y: 2, tags: ["a"] });
try {
  point.x = 9;                       // TypeError in strict mode (ES modules are strict)
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
point.tags.push("b");                // ⚠ freeze is shallow
console.log(point.x, point.tags);    // 1 [ 'a', 'b' ]
```

**Java**
```java
record Point(int x, int y, List<String> tags) {
    public Point { tags = List.copyOf(tags); }    // defensive copy → really immutable
}
Point p = new Point(1, 2, new ArrayList<>(List.of("a")));
// p.x = 9;   // ❌ error: cannot assign a value to final variable x
try {
    p.tags().add("b");
} catch (UnsupportedOperationException e) {
    System.out.println("tags are read-only");   // tags are read-only
}
System.out.println(p);   // Point[x=1, y=2, tags=[a]]
```

**What changed:** a Java `record` with `final` fields is checked by the compiler and safely published to all threads; `Object.freeze` is a runtime, shallow lock.

## 4. Thread-safe collections

**JavaScript**
```js
import { Worker } from "node:worker_threads";

// A Map can't be shared between workers. Each worker counts locally and
// the main thread merges — the only thread touching the final Map.
const code = `
  const { parentPort, workerData } = require("node:worker_threads");
  const local = new Map();
  for (const w of workerData) local.set(w, (local.get(w) ?? 0) + 1);
  parentPort.postMessage(local);            // Map is structured-cloneable
`;
const chunks = [["tea", "coffee", "tea"], ["tea", "juice"]];
const results = await Promise.all(chunks.map((c) => new Promise((res) =>
  new Worker(code, { eval: true, workerData: c }).once("message", res))));
const total = new Map();
for (const m of results) for (const [k, v] of m) total.set(k, (total.get(k) ?? 0) + v);
console.log([...total].sort()); // [ [ 'coffee', 1 ], [ 'juice', 1 ], [ 'tea', 3 ] ]
```

**Java**
```java
Map<String, Integer> total = new ConcurrentHashMap<>();
List<List<String>> chunks = List.of(List.of("tea", "coffee", "tea"), List.of("tea", "juice"));
List<Thread> ts = new ArrayList<>();
for (List<String> chunk : chunks) {
    Thread t = new Thread(() -> chunk.forEach(w -> total.merge(w, 1, Integer::sum)));  // atomic per key
    ts.add(t); t.start();
}
for (Thread t : ts) t.join();
System.out.println(new TreeMap<>(total));   // {coffee=1, juice=1, tea=3}
```

**What changed:** Java threads can all write one `ConcurrentHashMap`; JS workers each build their own and send it back (copied), so no concurrent collection is needed.

## 5. Check-then-act

**JavaScript**
```js
// Async check-then-act: both callers miss the cache before either fills it.
let loads = 0;
const slowLoad = async (id) => { loads++; await new Promise((r) => setTimeout(r, 10)); return "user-" + id; };

const badCache = new Map();
async function getBad(id) {
  if (!badCache.has(id)) badCache.set(id, await slowLoad(id));  // check ... await ... act
  return badCache.get(id);
}
await Promise.all([getBad(1), getBad(1)]);
console.log("bad loads:", loads);   // bad loads: 2

loads = 0;
const goodCache = new Map();
function getGood(id) {               // store the Promise itself, synchronously
  if (!goodCache.has(id)) goodCache.set(id, slowLoad(id));
  return goodCache.get(id);
}
await Promise.all([getGood(1), getGood(1)]);
console.log("good loads:", loads);  // good loads: 1
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger loads = new AtomicInteger();
Map<Integer, String> cache = new ConcurrentHashMap<>();
Runnable get = () -> cache.computeIfAbsent(1, id -> {   // check + act as ONE atomic step
    loads.incrementAndGet();
    return "user-" + id;
});
Thread a = new Thread(get), b = new Thread(get);
a.start(); b.start(); a.join(); b.join();
System.out.println("loads: " + loads.get());   // loads: 1
```

**What changed:** Java fixes it with an atomic map method (`computeIfAbsent`); JS fixes it by making the check-and-store synchronous (no `await` in between) and caching the Promise.

## 6. Per-thread values — `ThreadLocal` vs `AsyncLocalStorage`

**JavaScript**
```js
import { AsyncLocalStorage } from "node:async_hooks";

// Not per-thread — per async call chain (e.g. per request). Closest JS idea.
const als = new AsyncLocalStorage();
const log = (msg) => console.log(`[${als.getStore()}] ${msg}`);

await Promise.all(["Asha", "Ravi"].map((user) =>
  als.run(user, async () => {
    await new Promise((r) => setTimeout(r, user === "Asha" ? 20 : 5));
    log("done");
  })));
// [Ravi] done
// [Asha] done
```

**Java**
```java
ThreadLocal<String> user = new ThreadLocal<>();
Runnable job = () -> System.out.println("[" + user.get() + "] done");
Thread a = new Thread(() -> { user.set("Asha"); job.run(); user.remove(); });
Thread b = new Thread(() -> { user.set("Ravi"); job.run(); user.remove(); });
a.start(); a.join();
b.start(); b.join();
// [Asha] done
// [Ravi] done
```

**What changed:** Java ties the value to a **thread**; Node ties it to an **async context**, because many requests share the one main thread.

## Summary

| Technique | JavaScript | Java |
|---|---|---|
| Confinement | default (separate worker heaps) | locals, no shared fields |
| Atomics | `Atomics.*` on `SharedArrayBuffer` | `AtomicInteger` & co. |
| Immutability | `Object.freeze` (shallow, runtime) | `record`, `final`, `List.copyOf` |
| Shared collections | message passing + merge | `ConcurrentHashMap` |
| Check-then-act | cache the Promise | `computeIfAbsent` / `merge` |
| Context value | `AsyncLocalStorage` | `ThreadLocal` |
