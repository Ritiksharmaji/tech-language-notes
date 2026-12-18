# Collections Class — JavaScript vs Java

> Companion to [01-collections-class.md](../../geeksforgeeks-notes/11-collections/01-collections-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Where helpers live | methods on `Array.prototype` (`sort`, `reverse`, `fill`, `includes`) | static methods in the `java.util.Collections` utility class |
| Sort | `arr.sort(cmp)` — mutates, stable since ES2019 | `Collections.sort(list)` / `list.sort(cmp)` — mutates, stable |
| min / max | `Math.min(...arr)` | `Collections.min(list)`, `Collections.max(list)` |
| Binary search | not built in | `Collections.binarySearch(list, key)` |
| Shuffle | not built in (write Fisher–Yates) | `Collections.shuffle(list, rnd)` |
| Read-only | `Object.freeze(arr)` (freezes the array itself) | `unmodifiableList(list)` (a read-only **view**) or `List.copyOf` (a copy) |
| Thread-safe wrappers | not needed — one thread per event loop | `synchronizedList(list)` etc. |

## 1. Sorting, reversing, min and max

**JavaScript**
```js
const marks = [72, 45, 90, 61];
marks.sort((a, b) => a - b);   // numbers need a comparator, default sort is by string
console.log(marks);            // [ 45, 61, 72, 90 ]
marks.reverse();
console.log(marks);            // [ 90, 72, 61, 45 ]
console.log(Math.min(...marks), Math.max(...marks)); // 45 90
```

**Java**
```java
List<Integer> marks = new ArrayList<>(List.of(72, 45, 90, 61));
Collections.sort(marks);              // natural order for Integer, no comparator needed
System.out.println(marks);            // [45, 61, 72, 90]
Collections.reverse(marks);
System.out.println(marks);            // [90, 72, 61, 45]
System.out.println(Collections.min(marks) + " " + Collections.max(marks)); // 45 90
```

**What changed:** the helpers are static methods on a separate class instead of methods on the array, and numbers sort numerically without a comparator.

## 2. Binary search

**JavaScript**
```js
// No built-in binary search — you write it (or use indexOf, which is O(n)).
function binarySearch(arr, key) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] === key) return mid;
    if (arr[mid] < key) lo = mid + 1; else hi = mid - 1;
  }
  return -(lo + 1); // same "not found" convention as Java
}
const sorted = [10, 20, 30, 40];
console.log(binarySearch(sorted, 30)); // 2
console.log(binarySearch(sorted, 25)); // -3
```

**Java**
```java
List<Integer> sorted = List.of(10, 20, 30, 40);
System.out.println(Collections.binarySearch(sorted, 30)); // 2
System.out.println(Collections.binarySearch(sorted, 25)); // -3  → -(insertionPoint 2) - 1
```

**What changed:** Java ships it; the list **must already be sorted**, otherwise the answer is wrong (no error).

## 3. Counting, filling, repeated values

**JavaScript**
```js
const colours = ["red", "blue", "red", "green"];
const freq = colours.filter(c => c === "red").length;
console.log(freq);                              // 2

const grid = new Array(3).fill("-");
console.log(grid);                              // [ '-', '-', '-' ]

const a = new Set(["x", "y"]), b = ["z"];
console.log(b.every(v => !a.has(v)));           // true  (no common elements)
```

**Java**
```java
List<String> colours = List.of("red", "blue", "red", "green");
System.out.println(Collections.frequency(colours, "red"));   // 2

List<String> grid = new ArrayList<>(Collections.nCopies(3, "-"));
System.out.println(grid);                                    // [-, -, -]
Collections.fill(grid, "*");
System.out.println(grid);                                    // [*, *, *]

System.out.println(Collections.disjoint(Set.of("x", "y"), List.of("z"))); // true
```

**What changed:** Java has a named helper for each job (`frequency`, `nCopies`, `fill`, `disjoint`); in JS you combine array methods.

## 4. Read-only: frozen array vs unmodifiable view vs copy

**JavaScript**
```js
const names = ["Asha", "Ravi"];
const frozen = Object.freeze([...names]);   // a frozen copy
names.push("Meera");
console.log(frozen.length);                 // 2 — the copy didn't change
try {
  frozen.push("Kiran");                     // TypeError — can't add to a frozen array
} catch (e) {
  console.log(e.constructor.name);          // TypeError
}
```

**Java**
```java
List<String> names = new ArrayList<>(List.of("Asha", "Ravi"));
List<String> view = Collections.unmodifiableList(names); // read-only VIEW
List<String> copy = List.copyOf(names);                  // immutable COPY
names.add("Meera");
System.out.println(view);   // [Asha, Ravi, Meera]  — the view sees the change
System.out.println(copy);   // [Asha, Ravi]
try {
    view.add("Kiran");
} catch (UnsupportedOperationException e) {
    System.out.println("UnsupportedOperationException");
}
```

**What changed:** JS has no built-in "read-only view" (you would need a `Proxy`); Java's `unmodifiableList` is a live window on the original, and writes throw `UnsupportedOperationException`.

## 5. Shuffling with a seed

**JavaScript**
```js
// No shuffle and no seeded Math.random — a tiny seeded generator + Fisher–Yates.
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function shuffle(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
console.log(shuffle([1, 2, 3, 4, 5], seeded(42))); // [ 2, 5, 4, 3, 1 ] — same order every run
```

**Java**
```java
List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5));
Collections.shuffle(nums, new Random(42));   // same seed → same order every run
System.out.println(nums);                    // [2, 3, 4, 5, 1]
Collections.swap(nums, 0, 4);
System.out.println(nums);                    // [1, 3, 4, 5, 2]
```

**What changed:** Java has `shuffle`, `swap` and `rotate` built in and accepts a seeded `Random` for repeatable tests.

## 6. Synchronized wrappers — no JS equivalent

JavaScript code on one event loop never has two threads touching the same array, so there is nothing like `synchronizedList`. `worker_threads` don't share ordinary arrays at all — they copy messages (only `SharedArrayBuffer` is shared).

**JavaScript**
```js
import { Worker } from "node:worker_threads";
const arr = [1, 2, 3];
const w = new Worker("const { parentPort } = require('node:worker_threads'); parentPort.on('message', a => { a.push(99); parentPort.postMessage(a.length); });", { eval: true });
w.on("message", (len) => {
  console.log(len, arr.length); // 4 3 — the worker changed its own copy
  w.terminate();
});
w.postMessage(arr);
```

**Java**
```java
List<Integer> shared = Collections.synchronizedList(new ArrayList<>());
Thread t1 = new Thread(() -> { for (int i = 0; i < 1000; i++) shared.add(i); });
Thread t2 = new Thread(() -> { for (int i = 0; i < 1000; i++) shared.add(i); });
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(shared.size());   // 2000 — every add is locked
synchronized (shared) {              // iteration still needs a manual lock
    int sum = 0;
    for (int x : shared) sum += x;
    System.out.println(sum);         // 999000
}
```

**What changed:** Java threads really share the same list, so it needs locking; JS sidesteps the problem by not sharing memory between threads.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Sort | `arr.sort((a, b) => a - b)` | `Collections.sort(list)` / `list.sort(cmp)` |
| Reverse | `arr.reverse()` | `Collections.reverse(list)` |
| Min / max | `Math.min(...arr)` | `Collections.min(list)` |
| Binary search | write your own | `Collections.binarySearch(list, key)` |
| Count a value | `arr.filter(x => x === v).length` | `Collections.frequency(list, v)` |
| Repeat a value | `new Array(n).fill(v)` | `Collections.nCopies(n, v)` |
| Read-only | `Object.freeze(arr)` | `unmodifiableList` (view) / `List.copyOf` (copy) |
| Shuffle | write Fisher–Yates | `Collections.shuffle(list, rnd)` |
| Thread-safe | not needed | `synchronizedList` / concurrent collections |
