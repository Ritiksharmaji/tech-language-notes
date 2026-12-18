# Collection Framework Overview — JavaScript vs Java

> Companion to [10-collection-framework-overview.md](../../geeksforgeeks-notes/11-collections/10-collection-framework-overview.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Need | JavaScript | Java |
|---|---|---|
| Ordered list | `Array` | `ArrayList` (`List`) |
| Queue / stack | `Array` (`push`/`shift`/`pop`) | `ArrayDeque` (`Deque`) |
| Priority queue | — | `PriorityQueue` |
| Unique values | `Set` (insertion order) | `HashSet` / `LinkedHashSet` / `TreeSet` |
| Key → value | `Map` / plain object | `HashMap` / `LinkedHashMap` / `TreeMap` |
| Weak references | `WeakMap`, `WeakSet` | `WeakHashMap` |
| Numbers packed tightly | typed arrays (`Int32Array`) | primitive arrays (`int[]`) |
| Algorithms | array methods | `Collections` / `Arrays` utility classes |
| Thread-safe versions | — (no shared memory) | `ConcurrentHashMap`, `CopyOnWriteArrayList`, … |

## 1. A handful of built-ins vs a framework

JS gives you four general collection types and lets duck typing do the rest. Java's framework is a hierarchy of **interfaces** (`Collection`, `List`, `Set`, `Queue`, `Map`) with several **implementations** each, plus **algorithm** classes.

**JavaScript**
```js
const list = ["a", "b"];
const unique = new Set(list);
const lookup = new Map([["a", 1]]);
const weak = new WeakMap();
console.log(list.length, unique.size, lookup.size, weak instanceof WeakMap); // 2 2 1 true
```

**Java**
```java
List<String> list = new ArrayList<>(List.of("a", "b"));
Set<String> unique = new HashSet<>(list);
Map<String, Integer> lookup = new HashMap<>(Map.of("a", 1));
Deque<String> queue = new ArrayDeque<>(list);
System.out.println(list.size() + " " + unique.size() + " " + lookup.size() + " " + queue.size()); // 2 2 1 2
System.out.println(list instanceof Collection);    // true
System.out.println(lookup instanceof Collection);  // false — Map is its own hierarchy
```

**What changed:** Java separates *what* a structure does (interface) from *how* it's stored (class), so you can swap `HashSet` for `TreeSet` without touching callers.

## 2. Programming to the interface

**JavaScript**
```js
// Duck typing: anything with .length and [i] works.
function first(xs) { return xs.length ? xs[0] : null; }
console.log(first(["Asha"]), first("Ravi"), first([])); // Asha R null
```

**Java**
```java
// Declare the interface type; pick the class only at "new".
String first(List<String> xs) { return xs.isEmpty() ? null : xs.get(0); }

List<String> a = new ArrayList<>(List.of("Asha"));
List<String> b = new LinkedList<>(List.of("Ravi"));
System.out.println(first(a) + " " + first(b) + " " + first(List.of())); // Asha Ravi null
```

**What changed:** JS accepts anything that "looks right" at runtime; Java checks at compile time that the argument implements `List`.

## 3. Collections hold objects — boxing

**JavaScript**
```js
const nums = [1, 2, 3];                 // numbers stored directly
const packed = new Int32Array([1, 2, 3]); // compact, fixed-type
console.log(nums[0] === 1, packed.BYTES_PER_ELEMENT); // true 4
console.log(1000 === 1000);             // true
```

**Java**
```java
List<Integer> nums = new ArrayList<>(List.of(1, 2, 3));   // each int boxed into an Integer
// List<int> bad;   // ❌ unexpected type  required: reference  found: int
int[] packed = {1, 2, 3};                                  // compact primitives
System.out.println(nums.get(0) == 1);                      // true — unboxed for the comparison
Integer x = 1000, y = 1000;
System.out.println(x == y);                                // false — two different objects!
System.out.println(x.equals(y));                           // true
```

**What changed:** Java collections can't hold primitives, so numbers are wrapped in objects; compare them with `equals`, never `==`.

## 4. Picking the right structure for speed

**JavaScript**
```js
const banned = Array.from({ length: 50000 }, (_, i) => "user" + i);
const bannedSet = new Set(banned);
let t = performance.now();
let hits = 0;
for (let i = 0; i < 2000; i++) if (banned.includes("user" + (i * 25))) hits++;   // O(n) each
const slow = performance.now() - t;
t = performance.now();
for (let i = 0; i < 2000; i++) if (bannedSet.has("user" + (i * 25))) hits++;     // O(1) each
const fast = performance.now() - t;
console.log(hits, slow > fast); // 4000 true
```

**Java**
```java
List<String> banned = new ArrayList<>();
for (int i = 0; i < 50_000; i++) banned.add("user" + i);
Set<String> bannedSet = new HashSet<>(banned);
long t = System.nanoTime(); int hits = 0;
for (int i = 0; i < 2000; i++) if (banned.contains("user" + (i * 25))) hits++;   // O(n) each
long slow = System.nanoTime() - t;
t = System.nanoTime();
for (int i = 0; i < 2000; i++) if (bannedSet.contains("user" + (i * 25))) hits++; // O(1) each
long fast = System.nanoTime() - t;
System.out.println(hits + " " + (slow > fast));   // 4000 true
```

**What changed:** nothing — the same rule holds in both: membership checks belong in a set, not a list.

## 5. Sharing between threads

**JavaScript**
```js
// Workers don't share Arrays or Maps. The only shared memory is a SharedArrayBuffer + Atomics.
import { Worker } from "node:worker_threads";
const shared = new Int32Array(new SharedArrayBuffer(4));
const code = `const { workerData } = require('node:worker_threads');
  for (let i = 0; i < 1000; i++) Atomics.add(workerData, 0, 1);`;
const workers = [1, 2].map(() => new Worker(code, { eval: true, workerData: shared }));
await Promise.all(workers.map(w => new Promise(r => w.on("exit", r))));
console.log(Atomics.load(shared, 0)); // 2000
```

**Java**
```java
Map<String, Integer> hits = new ConcurrentHashMap<>();
Runnable job = () -> { for (int i = 0; i < 1000; i++) hits.merge("page", 1, Integer::sum); };
Thread t1 = new Thread(job), t2 = new Thread(job);
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(hits.get("page"));   // 2000 — a plain HashMap could lose updates
```

**What changed:** Java threads share ordinary objects, so the framework has thread-safe collections; JS avoids shared collections and only shares raw bytes.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Building blocks | `Array`, `Set`, `Map`, `WeakMap`/`WeakSet` | interfaces + several implementations each |
| Order choices | fixed (insertion) | hash / linked / tree variants |
| Type checks | duck typing at runtime | generics + interfaces at compile time |
| Primitives | stored directly | boxed (`Integer`), or use `int[]` |
| Compare boxed numbers | `===` works | use `equals`, not `==` |
| Fast membership | `Set.has` | `HashSet.contains` |
| Threads | no shared collections | `ConcurrentHashMap` etc. |
