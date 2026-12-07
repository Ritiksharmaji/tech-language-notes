# TypeError: Invalid Array.prototype.sort Argument

**Source:** https://www.geeksforgeeks.org/javascript/javascript-typeerror-invalid-array-prototype-sort-argument/
**Date studied:** 2026-12-07

## Key points
- `arr.sort(compareFn)` accepts **only two things** for its argument: **nothing / `undefined`** or a **function**. Anything else (number, string, `null`, boolean, object) throws a **`TypeError` before any sorting happens**.
- The message depends on the engine:

| Engine | Message |
|---|---|
| Firefox (SpiderMonkey) | `invalid Array.prototype.sort argument` |
| Chrome / Edge / Node (V8) | `The comparison function must be either a function or undefined` (Node 22 adds `: <value>`) (my addition) |
| Old Edge (Chakra) | `argument is not a function object` (from the article, outdated now that Edge uses V8) |

- The same rule applies to **`toSorted(compareFn)`** (ES2023, returns a new array instead of mutating) and to typed arrays (my addition).
- How `sort` behaves with valid arguments (my addition, needed to actually fix the error):

| Call | Result |
|---|---|
| `arr.sort()` / `arr.sort(undefined)` | converts items to **strings** and compares them, so `[100, 19, 7]` → `[100, 19, 7]`, not numeric order |
| `arr.sort((a, b) => a - b)` | ascending numbers |
| `arr.sort((a, b) => b - a)` | descending numbers |
| `arr.sort((a, b) => a.localeCompare(b))` | strings, locale-aware |

- A comparator must return a **number**: negative (a first), `0` (keep order), positive (b first). Returning a **boolean** (`a > b`) doesn't throw, but it sorts **wrongly**, because `false` → `0` means "equal".
- Typical cause in real code: picking the comparator from a lookup object with a key that doesn't exist, then falling back to the **key string** itself, e.g. `compare[order] || order`.

## Example
```js
const scores = [42, 7, 19, 100];

// 1. valid: no argument → string comparison ("100" < "19" < "42" < "7")
console.log([...scores].sort());                 // [ 100, 19, 42, 7 ]
console.log([...scores].sort(undefined));        // [ 100, 19, 42, 7 ]  (same thing)

// 2. valid: a comparator returning a number
console.log([...scores].sort((a, b) => a - b));  // [ 7, 19, 42, 100 ]
console.log(scores.toSorted((a, b) => b - a));   // [ 100, 42, 19, 7 ]  (ES2023, original untouched)
console.log(scores);                             // [ 42, 7, 19, 100 ]

// 3. invalid arguments → TypeError every time
for (const bad of [3, "asc", null, true, {}]) {
  try {
    [...scores].sort(bad);
  } catch (err) {
    console.log(`${JSON.stringify(bad)} -> ${err.name}`);
  }
}
// 3 -> TypeError
// "asc" -> TypeError
// null -> TypeError
// true -> TypeError
// {} -> TypeError

try {
  [1, 2].sort("asc");
} catch (err) {
  console.log(err.message.startsWith("The comparison function must be")); // true (V8 wording)
}

// 4. the real-world bug: looking up a comparator by name
const comparators = {
  asc: (a, b) => a - b,
  desc: (a, b) => b - a,
};
// [...scores].sort(comparators["Asc"] || "Asc");   // ❌ TypeError: wrong-case key → undefined → falls back to a string

// fix: validate the key and fail with a clear message of your own
function sortBy(arr, order) {
  const cmp = comparators[order];
  if (typeof cmp !== "function") {
    throw new RangeError(`Unknown sort order "${order}" (use: ${Object.keys(comparators).join(", ")})`);
  }
  return arr.toSorted(cmp);
}
console.log(sortBy(scores, "desc"));             // [ 100, 42, 19, 7 ]
try {
  sortBy(scores, "Asc");
} catch (err) {
  console.log(err.message);                      // Unknown sort order "Asc" (use: asc, desc)
}

// 5. no error, still wrong: boolean comparators
console.log([3, 1, 2].sort((a, b) => a > b));    // [ 3, 1, 2 ]  ❗ unsorted: false is read as "equal"
console.log([3, 1, 2].sort((a, b) => a - b));    // [ 1, 2, 3 ]

// 6. objects: compare a field
const students = [{ name: "Ravi", age: 23 }, { name: "Asha", age: 21 }];
console.log(students.toSorted((a, b) => a.age - b.age).map((s) => s.name));             // [ 'Asha', 'Ravi' ]
console.log(students.toSorted((a, b) => b.name.localeCompare(a.name)).map((s) => s.name)); // [ 'Ravi', 'Asha' ]

// Output order:
// [ 100, 19, 42, 7 ]
// [ 100, 19, 42, 7 ]
// [ 7, 19, 42, 100 ]
// [ 100, 42, 19, 7 ]
// [ 42, 7, 19, 100 ]
// 3 -> TypeError
// "asc" -> TypeError
// null -> TypeError
// true -> TypeError
// {} -> TypeError
// true
// [ 100, 42, 19, 7 ]
// Unknown sort order "Asc" (use: asc, desc)
// [ 3, 1, 2 ]
// [ 1, 2, 3 ]
// [ 'Asha', 'Ravi' ]
// [ 'Ravi', 'Asha' ]
```

## Common mistakes / gotchas
- Passing an **order word** (`"asc"`, `"desc"`) or a **number** as if `sort` took options. It only takes a comparator function.
- `null` is **not** the same as `undefined` here: `sort(null)` throws, `sort(undefined)` is fine.
- Calling the comparator instead of passing it: `arr.sort(compare())` passes its **return value** (a number or `NaN`), so it throws. Write `arr.sort(compare)`.
- Default `sort()` on numbers sorts as **strings** (`[10, 9, 1].sort()` → `[1, 10, 9]`). No error, just a wrong order.
- `sort()` **mutates** the original array and returns the same array. Use `toSorted()` or `[...arr].sort()` to keep the original.
- Article bug: its comparators return booleans (`a >= b`), and its error really comes from a string fallback, not the comparators. Both bugs are covered above.

## My doubts / to revisit
- [ ] Is `sort` guaranteed stable? (Yes since ES2019.) How to sort by several keys (`a.age - b.age || a.name.localeCompare(b.name)`)
- [ ] `Intl.Collator` for faster / language-aware string sorting, linked from the array section [../02-array-and-string/](../02-array-and-string/)
