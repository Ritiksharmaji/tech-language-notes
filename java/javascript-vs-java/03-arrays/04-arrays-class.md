# Arrays Class — JavaScript vs Java

> Companion to [04-arrays-class.md](../../geeksforgeeks-notes/03-arrays/04-arrays-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Job | JavaScript (methods on the array) | Java (`java.util.Arrays` static methods) |
|---|---|---|
| Print | `String(a)`, `console.log(a)` | `Arrays.toString(a)`, `deepToString` |
| Sort | `a.sort()` / `a.toSorted()` | `Arrays.sort(a)` |
| Search | `indexOf`, `includes`, `find` (linear) | `binarySearch` (sorted arrays only) |
| Compare | — (write it yourself) | `equals`, `deepEquals`, `compare`, `mismatch` |
| Fill | `a.fill(v)` | `Arrays.fill(a, v)`, `setAll` |
| Copy | `slice`, spread | `copyOf`, `copyOfRange` |
| To list / stream | (already a list) | `asList`, `stream` |
| Running totals | `reduce` / loop | `parallelPrefix` |

JS puts these on `Array.prototype` (`a.sort()`); Java arrays have almost no methods, so a separate utility class does it (`Arrays.sort(a)`).

## 1. Sorting — the number trap and comparators

**JavaScript**
```js
const nums = [10, 9, 100, 1];
console.log([...nums].sort());                // [ 1, 10, 100, 9 ] — sorts as STRINGS by default
console.log([...nums].sort((a, b) => a - b)); // [ 1, 9, 10, 100 ]
console.log([...nums].sort((a, b) => b - a)); // [ 100, 10, 9, 1 ]

const names = ["Ravi", "asha", "Meena"];
console.log(names.toSorted((a, b) => a.localeCompare(b))); // [ 'asha', 'Meena', 'Ravi' ]
```

**Java**
```java
int[] nums = {10, 9, 100, 1};
Arrays.sort(nums);                                  // numeric order for int[]
System.out.println(Arrays.toString(nums));          // [1, 9, 10, 100]

Integer[] boxed = {10, 9, 100, 1};
Arrays.sort(boxed, Comparator.reverseOrder());      // comparators need an object array
System.out.println(Arrays.toString(boxed));         // [100, 10, 9, 1]
// Arrays.sort(nums, Comparator.reverseOrder());    // ❌ no suitable method found for sort(int[],Comparator<T>)

String[] names = {"Ravi", "asha", "Meena"};
Arrays.sort(names, String.CASE_INSENSITIVE_ORDER);
System.out.println(Arrays.toString(names));         // [asha, Meena, Ravi]

int[] part = {5, 4, 3, 2, 1};
Arrays.sort(part, 1, 4);                            // from inclusive, to exclusive
System.out.println(Arrays.toString(part));          // [5, 2, 3, 4, 1]
```

**What changed:** Java sorts numbers numerically out of the box; comparators work only on object arrays (`Integer[]`, not `int[]`).

## 2. Searching

**JavaScript**
```js
const sorted = [10, 20, 30, 40];
console.log(sorted.indexOf(30));   // 2
console.log(sorted.indexOf(25));   // -1
console.log(sorted.includes(40));  // true
// No built-in binary search — write one if the array is big and sorted.
```

**Java**
```java
int[] sorted = {10, 20, 30, 40};
System.out.println(Arrays.binarySearch(sorted, 30)); // 2
System.out.println(Arrays.binarySearch(sorted, 25)); // -3  → -(insertion point 2) - 1
// No indexOf on arrays: use a loop, a stream, or Arrays.asList(boxed).indexOf(x)
System.out.println(Arrays.stream(sorted).anyMatch(n -> n == 40)); // true
```

**What changed:** Java's built-in search is binary (fast, but the array must be sorted); a "not found" result still encodes where it would go.

## 3. Comparing and printing

**JavaScript**
```js
const a = [1, 2, 3], b = [1, 2, 3];
console.log(a === b);                                       // false
const same = a.length === b.length && a.every((v, i) => v === b[i]);
console.log(same);                                          // true
console.log(String(a));                                     // 1,2,3
console.log(String([[1, 2], [3]]));                         // 1,2,3 — nesting lost
```

**Java**
```java
int[] a = {1, 2, 3}, b = {1, 2, 3};
System.out.println(a == b);                 // false
System.out.println(Arrays.equals(a, b));    // true
System.out.println(Arrays.compare(a, new int[]{1, 3}));  // -1 — lexicographic
System.out.println(Arrays.mismatch(a, new int[]{1, 2, 9})); // 2 — first differing index
System.out.println(Arrays.toString(a));     // [1, 2, 3]
System.out.println(Arrays.deepToString(new int[][]{{1, 2}, {3}})); // [[1, 2], [3]]
System.out.println(Arrays.hashCode(a) == Arrays.hashCode(b)); // true — content-based hash
```

**What changed:** Java ships content comparison, hashing and readable printing; in JS you hand-roll equality.

## 4. Filling and copying

**JavaScript**
```js
const a = new Array(5).fill(0);
a.fill(7, 1, 3);                         // same inclusive/exclusive range rule
console.log(a);                          // [ 0, 7, 7, 0, 0 ]
const squares = Array.from({ length: 5 }, (_, i) => i * i);
console.log(squares);                    // [ 0, 1, 4, 9, 16 ]
console.log(squares.slice(1, 3));        // [ 1, 4 ]
console.log([...squares, 0, 0].length);  // 7 — "grow" by copying
```

**Java**
```java
int[] a = new int[5];
Arrays.fill(a, 1, 3, 7);
System.out.println(Arrays.toString(a));                 // [0, 7, 7, 0, 0]
int[] squares = new int[5];
Arrays.setAll(squares, i -> i * i);
System.out.println(Arrays.toString(squares));           // [0, 1, 4, 9, 16]
System.out.println(Arrays.toString(Arrays.copyOfRange(squares, 1, 3))); // [1, 4]
System.out.println(Arrays.copyOf(squares, 7).length);   // 7 — padded with 0s

int[][] rows = new int[2][];
Arrays.fill(rows, new int[2]);          // SAME row object in both slots
rows[0][0] = 9;
System.out.println(Arrays.deepToString(rows)); // [[9, 0], [9, 0]]
```

**What changed:** almost one-to-one (`fill`↔`fill`, `Array.from`↔`setAll`, `slice`↔`copyOfRange`) — including the shared-object trap when filling with an object.

## 5. `asList`, `List.of` and streams

**JavaScript**
```js
const arr = ["Asha", "Ravi"];
arr.push("Meena");                        // a JS array IS already a growable list
console.log(arr);                         // [ 'Asha', 'Ravi', 'Meena' ]
const frozen = Object.freeze(["x"]);
try { frozen.push("y"); } catch (e) { console.log(e.constructor.name); } // TypeError
console.log([3, 1, 2].reduce((s, n) => s + n, 0)); // 6
```

**Java**
```java
String[] arr = {"Asha", "Ravi"};
List<String> view = Arrays.asList(arr);   // fixed-size list BACKED by the array
view.set(0, "Anu");
System.out.println(arr[0]);               // Anu — writes through
try {
    view.add("Meena");
} catch (UnsupportedOperationException e) {
    System.out.println("add not supported"); // add not supported
}
List<String> growable = new ArrayList<>(Arrays.asList(arr));
growable.add("Meena");
System.out.println(growable);             // [Anu, Ravi, Meena]

int[] prim = {3, 1, 2};
System.out.println(Arrays.asList(prim).size()); // 1 — one element: the int[] itself
System.out.println(Arrays.stream(prim).sum());  // 6
```

**What changed:** a JS array already is a list; in Java you convert, and `asList` gives a fixed-size, array-backed view (not an `ArrayList`).

## 6. Running totals

**JavaScript**
```js
const sales = [5, 3, 8, 2];
let run = 0;
console.log(sales.map(v => (run += v))); // [ 5, 8, 16, 18 ]
```

**Java**
```java
int[] sales = {5, 3, 8, 2};
Arrays.parallelPrefix(sales, Integer::sum);   // in place
System.out.println(Arrays.toString(sales));   // [5, 8, 16, 18]
```

**What changed:** Java has a ready-made (and parallel-capable) prefix operation; JS uses `map`/`reduce` with a running variable.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Sort numbers | `sort((a,b)=>a-b)` | `Arrays.sort(a)` |
| Sort descending | `sort((a,b)=>b-a)` | `Integer[]` + `Comparator.reverseOrder()` |
| Find | `indexOf` / `includes` | `binarySearch` (sorted) / stream |
| Equal contents | hand-written | `Arrays.equals` / `deepEquals` |
| Print | `String(a)` | `Arrays.toString` / `deepToString` |
| Fill | `fill`, `Array.from` | `fill`, `setAll` |
| Copy range | `slice` | `copyOfRange` |
| To list | already one | `Arrays.asList` (fixed-size view), `List.of` (immutable) |
| Prefix sums | `map` + running var | `parallelPrefix` |
