# Array Methods in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-array-methods/
**Date studied:** 2026-12-07

## Key points
- The most important question for any array method: **does it change the original array (mutate) or return a new one?**
- Callback methods get `(element, index, array)` — you usually only need `element`.
- 🔴 = **mutates** the original array. Everything else leaves it alone.

### Add / remove
| Method | Does | Returns |
|---|---|---|
| 🔴 `push(...items)` | add to end | new length |
| 🔴 `pop()` | remove last | removed item |
| 🔴 `unshift(...items)` | add to start | new length |
| 🔴 `shift()` | remove first | removed item |
| 🔴 `splice(start, delCount, ...items)` | remove / insert / replace anywhere | array of removed items |
| `toSpliced(...)` (ES2023, my addition) | same as `splice` | **new** array |

### Combine / extract
| Method | Does | Returns |
|---|---|---|
| `concat(...arrs)` | join arrays | new array |
| `slice(start, end)` | copy a part (`end` excluded, negatives count from end) | new array |
| `flat(depth = 1)` | flatten nested arrays | new array |
| `flatMap(fn)` | `map` then `flat(1)` | new array |
| `join(sep = ",")` | glue items into a string | string |
| `toString()` | like `join(",")` | string |

### Transform / iterate
| Method | Does | Returns |
|---|---|---|
| `map(fn)` | transform every item | new array, same length |
| `filter(fn)` | keep items where `fn` is truthy | new array |
| `reduce(fn, init)` | fold into one value | that value |
| `reduceRight(fn, init)` (my addition) | `reduce` from the right | that value |
| `forEach(fn)` | run `fn` for side effects | `undefined` (can't chain) |

### Search / check
| Method | Returns | Not found |
|---|---|---|
| `includes(x)` | `true/false` (finds `NaN` too) | `false` |
| `indexOf(x)` / `lastIndexOf(x)` (my addition) | index (uses `===`) | `-1` |
| `find(fn)` / `findLast(fn)` (my addition) | first / last matching **item** | `undefined` |
| `findIndex(fn)` / `findLastIndex(fn)` (my addition) | its **index** | `-1` |
| `some(fn)` | `true` if **at least one** passes | `false` |
| `every(fn)` | `true` if **all** pass (`true` for `[]`) | — |
| `at(i)` (my addition) | item at `i`, negatives from the end | `undefined` |

### Order / fill
| Method | Does | Returns |
|---|---|---|
| 🔴 `sort(compareFn)` | sort **in place** — default compares as **strings** | same array |
| 🔴 `reverse()` | reverse in place | same array |
| 🔴 `fill(value, start, end)` | overwrite a range | same array |
| 🔴 `copyWithin(target, start, end)` (my addition) | copy a part inside itself | same array |
| `toSorted(fn)` (ES2023, my addition) | sorted copy | new array |
| `toReversed()` (ES2023, my addition) | reversed copy | new array |
| `with(i, value)` (ES2023, my addition) | copy with one item replaced | new array |

### Iterators & static methods
| Method | Returns |
|---|---|
| `keys()` / `values()` / `entries()` | iterators of indexes / items / `[index, item]` pairs |
| `Array.isArray(x)` (my addition) | is it an array? |
| `Array.from(iterable, mapFn)` (my addition) | new array from string, Set, Map, `{ length: n }` |
| `Array.of(...items)` (my addition) | new array from arguments |
| `Object.groupBy(arr, fn)` (ES2024, my addition) | object of groups |

### `delete` is not a method
- `delete arr[i]` empties the slot but **keeps `length`** → leaves a hole. Use `splice(i, 1)` to really remove it.

## Example
```js
const students = [
  { name: "Asha", marks: 88, city: "Pune" },
  { name: "Ravi", marks: 45, city: "Delhi" },
  { name: "Meera", marks: 72, city: "Pune" },
  { name: "Kabir", marks: 95, city: "Delhi" },
];

// map / filter / reduce
const names = students.map((s) => s.name);
console.log(names); // [ 'Asha', 'Ravi', 'Meera', 'Kabir' ]

const passed = students.filter((s) => s.marks >= 50).map((s) => s.name);
console.log(passed); // [ 'Asha', 'Meera', 'Kabir' ]

const total = students.reduce((sum, s) => sum + s.marks, 0);
console.log(total, total / students.length); // 300 75

// find family
console.log(students.find((s) => s.city === "Delhi").name);     // Ravi
console.log(students.findLast((s) => s.city === "Delhi").name); // Kabir
console.log(students.findIndex((s) => s.marks > 90));           // 3
console.log(students.find((s) => s.marks > 100));               // undefined

// some / every / includes / indexOf
console.log(students.some((s) => s.marks < 50));   // true
console.log(students.every((s) => s.marks > 40));  // true
console.log([1, 2, NaN].includes(NaN));            // true
console.log([1, 2, NaN].indexOf(NaN));             // -1  (=== can't find NaN)

// sort: default is STRING order
const nums = [10, 1, 5, 100];
console.log([...nums].sort());                 // [ 1, 10, 100, 5 ]  ❗
console.log([...nums].sort((a, b) => a - b));  // [ 1, 5, 10, 100 ]

// mutating vs non-mutating twins
const marks = [3, 1, 2];
const sortedCopy = marks.toSorted((a, b) => a - b);
console.log(sortedCopy, marks);      // [ 1, 2, 3 ] [ 3, 1, 2 ]  (original untouched)
marks.sort((a, b) => a - b);
console.log(marks);                  // [ 1, 2, 3 ]  (original changed)
console.log(marks.toReversed());     // [ 3, 2, 1 ]
console.log(marks.with(0, 99));      // [ 99, 2, 3 ]
console.log(marks);                  // [ 1, 2, 3 ]

// slice vs splice
const letters = ["a", "b", "c", "d", "e"];
console.log(letters.slice(1, 3));    // [ 'b', 'c' ]
console.log(letters.slice(-2));      // [ 'd', 'e' ]
console.log(letters);                // [ 'a', 'b', 'c', 'd', 'e' ]  (unchanged)
console.log(letters.splice(1, 2, "X")); // [ 'b', 'c' ]  (removed)
console.log(letters);                // [ 'a', 'X', 'd', 'e' ]   (changed)
console.log(letters.toSpliced(0, 1)); // [ 'X', 'd', 'e' ]

// flat / flatMap
console.log([1, [2, [3, [4]]]].flat());          // [ 1, 2, [ 3, [ 4 ] ] ]
console.log([1, [2, [3, [4]]]].flat(Infinity));  // [ 1, 2, 3, 4 ]
console.log(["hi there", "bye"].flatMap((s) => s.split(" "))); // [ 'hi', 'there', 'bye' ]

// join / concat / fill / at
console.log(["2026", "12", "07"].join("-")); // 2026-12-07
console.log([1].concat([2, 3], 4));          // [ 1, 2, 3, 4 ]
console.log(new Array(3).fill(0));           // [ 0, 0, 0 ]
console.log(names.at(-1));                   // Kabir

// forEach returns undefined
const result = [1, 2].forEach((n) => n * 2);
console.log(result); // undefined

// entries + for...of
for (const [i, n] of ["x", "y"].entries()) console.log(i, n); // 0 x / 1 y

// Array.from & groupBy
console.log(Array.from(new Set([1, 1, 2, 3, 3]))); // [ 1, 2, 3 ]  (remove duplicates)
const byCity = Object.groupBy(students, (s) => s.city);
console.log(Object.keys(byCity), byCity.Pune.length); // [ 'Pune', 'Delhi' ] 2

// delete leaves a hole
const arr = [1, 2, 3];
delete arr[1];
console.log(arr, arr.length); // [ 1, <1 empty item>, 3 ] 3

// reduce on an empty array without an initial value
// [].reduce((a, b) => a + b); // ❌ TypeError: Reduce of empty array with no initial value
console.log([].reduce((a, b) => a + b, 0)); // 0
```

## Common mistakes / gotchas
- **`sort()` without a compare function sorts as strings** → `[10, 1, 5].sort()` gives `[1, 10, 5]`. Always pass `(a, b) => a - b` for numbers.
- **`sort()` and `reverse()` mutate** — and return the *same* array, so `const s = arr.sort()` changes `arr` too. Use `toSorted()` / `toReversed()` or `[...arr].sort()`.
- **`map` for side effects** — if you don't use the returned array, use `forEach` (or `for…of`).
- **Forgetting `return` in a `{}` arrow body** — `arr.map((x) => { x * 2 })` gives `[undefined, …]`.
- **`reduce` without an initial value** throws on `[]` and uses the first item as the start — always pass the second argument.
- **`find` vs `filter`** — `find` gives one item (or `undefined`), `filter` always gives an array (maybe empty).
- **`indexOf` can't find `NaN`**; `includes` can.
- **`[].every(...)` is `true`** (vacuous truth) and `[].some(...)` is `false`.
- **`map(parseInt)`** — `["1", "2", "3"].map(parseInt)` → `[1, NaN, NaN]` because the index is passed as the radix. Use `map(Number)`.
- `Object.groupBy` / `toSorted` etc. need a modern runtime (Node 21+ for `groupBy`, Node 20+ for the ES2023 copies).

## My doubts / to revisit
- [ ] Is `sort()` stable? How does it handle `undefined` and holes? (ties to [`01-arrays.md`](01-arrays.md) holes)
- [ ] Chaining `filter().map()` vs one `reduce()` — performance vs readability
