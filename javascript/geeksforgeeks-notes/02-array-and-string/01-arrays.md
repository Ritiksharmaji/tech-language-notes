# Arrays in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-arrays/
**Date studied:** 2026-12-07

## Key points
- An array is an **ordered list** of values; each slot has a **zero-based index**.
- Arrays can mix types and nest (`[1, "a", [2, 3]]`) — but in practice keep one type per array.
- Arrays are **objects** under the hood: `typeof []` → `"object"`. Check with **`Array.isArray()`**.
- Arrays are **dynamic** — they grow/shrink; no fixed size.

### Creating
| Way | Example | Note |
|---|---|---|
| Literal ✅ | `[1, 2, 3]` | preferred — short and clear |
| Constructor | `new Array(1, 2, 3)` | same as literal… |
| Constructor with ONE number | `new Array(3)` | ⚠️ **3 empty slots**, not `[3]` |
| `Array.of` (my addition) | `Array.of(3)` → `[3]` | constructor without the trap |
| `Array.from` (my addition) | `Array.from("abc")`, `Array.from({ length: 3 }, (_, i) => i)` | from iterables / array-likes |
| Spread (my addition) | `[...a, ...b]` | copy / merge |

### Basic operations
| Task | Code | Mutates? |
|---|---|---|
| Read | `arr[0]`, last: `arr[arr.length - 1]` or `arr.at(-1)` (my addition) | no |
| Change | `arr[1] = "x"` | yes |
| Add to end / start | `push(x)` / `unshift(x)` → return **new length** | yes |
| Remove from end / start | `pop()` / `shift()` → return **removed item** | yes |
| Remove / insert in the middle | `splice(start, deleteCount, ...items)` | yes |
| Length | `arr.length` (always last index + 1) | — |
| Truncate / grow | `arr.length = 2` / `arr.length = 10` | yes |
| Merge | `a.concat(b)` or `[...a, ...b]` | no |
| To string | `arr.toString()` → `"1,2,3"`, `arr.join(" - ")` | no |
| Loop | `for`, `for…of`, `forEach` | — |

- Full method list → [`02-array-methods.md`](02-array-methods.md).

### Recognising an array
| Check | Result for `[]` | Note |
|---|---|---|
| `typeof arr` | `"object"` | useless for arrays |
| `Array.isArray(arr)` ✅ | `true` | reliable, even across iframes/realms |
| `arr instanceof Array` | `true` | can fail for arrays from another realm (my addition) |

### Copying (my addition)
- `const b = a` copies the **reference** — both names point to the same array.
- **Shallow copy**: `[...a]`, `a.slice()`, `Array.from(a)`.
- **Deep copy** (nested arrays/objects): `structuredClone(a)`.

### Destructuring (my addition)
- `const [first, second, ...rest] = arr;` — pull values out by position.
- Swap: `[a, b] = [b, a]`.

## Example
```js
// create
const fruits = ["apple", "mango", "banana"];
const empty = [];
const mixed = [1, "two", true, [3, 4]];
console.log(fruits.length, empty.length, mixed[3][1]); // 3 0 4

// the new Array(n) trap
console.log(new Array(3));  // [ <3 empty items> ]
console.log([3]);           // [ 3 ]
console.log(Array.of(3));   // [ 3 ]
console.log(Array.from({ length: 3 }, (_, i) => i * 10)); // [ 0, 10, 20 ]

// read & change
console.log(fruits[0], fruits[fruits.length - 1], fruits.at(-1)); // apple banana banana
console.log(fruits[10]);    // undefined (no error for out-of-range)
fruits[1] = "kiwi";
console.log(fruits);        // [ 'apple', 'kiwi', 'banana' ]

// add / remove at the ends
console.log(fruits.push("grape"));    // 4  (new length)
console.log(fruits.unshift("fig"));   // 5
console.log(fruits);                  // [ 'fig', 'apple', 'kiwi', 'banana', 'grape' ]
console.log(fruits.pop());            // grape (removed item)
console.log(fruits.shift());          // fig
console.log(fruits);                  // [ 'apple', 'kiwi', 'banana' ]

// splice: remove 1 at index 1, insert two items there
const removed = fruits.splice(1, 1, "pear", "plum");
console.log(removed);  // [ 'kiwi' ]
console.log(fruits);   // [ 'apple', 'pear', 'plum', 'banana' ]

// length is writable
const nums = [1, 2, 3, 4, 5];
nums.length = 2;
console.log(nums);     // [ 1, 2 ]
nums[5] = 9;
console.log(nums);     // [ 1, 2, <3 empty items>, 9 ]  (holes!)

// loops
const scores = [70, 85, 90];
for (let i = 0; i < scores.length; i++) console.log(i, scores[i]); // 0 70 / 1 85 / 2 90
for (const s of scores) console.log(s);                             // 70 / 85 / 90
scores.forEach((s, i) => console.log(`#${i}: ${s}`));               // #0: 70 / #1: 85 / #2: 90

// merge & stringify
const a = [1, 2];
const b = [3, 4];
console.log(a.concat(b));   // [ 1, 2, 3, 4 ]
console.log([...a, ...b]);  // [ 1, 2, 3, 4 ]
console.log(a.toString());  // 1,2
console.log(a.join(" | ")); // 1 | 2

// type check
console.log(typeof a);          // object
console.log(Array.isArray(a));  // true
console.log(a instanceof Array); // true

// reference vs copy
const original = ["Asha", "Ravi"];
const sameRef = original;
const copy = [...original];
sameRef.push("Meera");
console.log(original.length, copy.length); // 3 2

// destructuring & swap
const [first, ...others] = original;
console.log(first, others); // Asha [ 'Ravi', 'Meera' ]
let x = 1, y = 2;
[x, y] = [y, x];
console.log(x, y);          // 2 1

// const arrays can be mutated, not reassigned
const team = ["Asha"];
team.push("Ravi");          // ✅
// team = ["Ravi"];         // ❌ TypeError: Assignment to constant variable.

// invalid length
// const bad = new Array(-1); // ❌ RangeError: Invalid array length
```

## Common mistakes / gotchas
- **`new Array(5)` vs `[5]`** — one numeric argument means *length*, not *content*. The article says the literal and constructor "do the same" — true only when you pass more than one value.
- **`arr[-1]`** is `undefined`, not the last item (it looks for a property named `"-1"`). Use `arr.at(-1)`.
- **`arr.length - 1`** is the last index — `arr[arr.length]` is always `undefined`.
- **Holes** — assigning past the end or `delete arr[i]` leaves empty slots; `forEach`/`map` skip them, `for…of` gives `undefined`.
- **`const` array** — you can still `push`/`pop`; you just can't reassign the variable.
- **Comparing arrays** — `[1, 2] === [1, 2]` is `false` (two different objects). Compare items, or `JSON.stringify` for simple cases.
- **`push` returns the new length**, not the array — `arr = arr.push(x)` turns `arr` into a number.
- **`splice` vs `slice`** — `splice` *changes* the array, `slice` *copies* part of it.
- `typeof` never says `"array"` — always use `Array.isArray`.

## My doubts / to revisit
- [ ] Sparse arrays & holes — which methods skip them and which don't?
- [ ] Array-likes (`arguments`, `NodeList`) and why `Array.from` is needed — revisit in `07-dom`
