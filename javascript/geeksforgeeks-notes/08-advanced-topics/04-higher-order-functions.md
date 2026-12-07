# Higher Order Functions

**Source:** https://www.geeksforgeeks.org/javascript/javascript-higher-order-functions/
**Date studied:** 2026-12-07

## Key points
- A **higher-order function (HOF)** is a function that **takes a function as an argument**, **returns a function**, or both.
- Possible because functions in JS are **first-class values** — they can be stored in variables, passed around and returned like numbers or strings.
- The function you pass in is usually called a **callback**.
- Built-in array HOFs:

| Method | Callback returns | Result | Mutates array? |
|--------|------------------|--------|----------------|
| `map(fn)` | new value | new array, same length | no |
| `filter(fn)` | true / false | new array of items that passed | no |
| `reduce(fn, init)` | new accumulator | single value | no |
| `forEach(fn)` | ignored | `undefined` (side effects only) | no |
| `find(fn)` | true / false | first match or `undefined` | no |
| `some(fn)` / `every(fn)` | true / false | boolean | no |
| `sort(compareFn)` | number (<0, 0, >0) | the **same** array, sorted | **yes** (my addition) |

- Patterns built on HOFs:
  - **Function factory** — returns a configured function (uses a [closure](01-closure.md)).
  - **Composition** — `compose(f, g)(x)` = `f(g(x))` (right to left); `pipe` is the left-to-right version (my addition).
  - **Currying** — `f(a, b)` becomes `f(a)(b)`, so you can pre-fill arguments.
  - **Memoization** — wrapper that caches results for repeated inputs.
- `setTimeout`, `addEventListener`, `Promise.then` are HOFs too — they all take callbacks (my addition).

## Example
```js
const students = [
  { name: "Asha", marks: 82 },
  { name: "Ravi", marks: 45 },
  { name: "Meera", marks: 67 },
];

// 1. array HOFs
const names = students.map((s) => s.name);
const passed = students.filter((s) => s.marks >= 50);
const total = students.reduce((sum, s) => sum + s.marks, 0);
const topper = students.find((s) => s.marks > 80);
console.log(names);                              // [ 'Asha', 'Ravi', 'Meera' ]
console.log(passed.map((s) => s.name));          // [ 'Asha', 'Meera' ]
console.log(total);                              // 194
console.log(topper.name);                        // Asha
console.log(students.some((s) => s.marks < 50)); // true
console.log(students.every((s) => s.marks > 40));// true
console.log(students.find((s) => s.marks > 90)); // undefined

// chaining: names of passed students, highest marks first
const ranked = students
  .filter((s) => s.marks >= 50)
  .toSorted((a, b) => b.marks - a.marks) // toSorted = non-mutating sort (Node 20+)
  .map((s) => `${s.name} (${s.marks})`);
console.log(ranked); // [ 'Asha (82)', 'Meera (67)' ]

// 2. taking a function
function repeat(times, fn) {
  for (let i = 1; i <= times; i++) fn(i);
}
repeat(2, (i) => console.log(`round ${i}`)); // round 1, round 2

// 3. returning a function (factory)
const multiplier = (factor) => (n) => n * factor;
const double = multiplier(2);
console.log([1, 2, 3].map(double)); // [ 2, 4, 6 ]

// 4. compose (right → left) and pipe (left → right)
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const add5 = (n) => n + 5;
const square = (n) => n * n;
console.log(compose(add5, square)(3)); // 14  → add5(square(3))
console.log(pipe(add5, square)(3));    // 64  → square(add5(3))

// 5. currying
const discount = (percent) => (price) => price - (price * percent) / 100;
const festiveSale = discount(20);
console.log(festiveSale(500)); // 400

// 6. memoization with a Map (handles any primitive key without string conversion)
function memoize(fn) {
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    console.log(`computing ${n}...`);
    const result = fn(n);
    cache.set(n, result);
    return result;
  };
}
const slowSquare = memoize((n) => n * n);
console.log(slowSquare(9)); // computing 9...  then 81
console.log(slowSquare(9)); // 81 (from cache, no "computing")

// 7. forEach returns undefined — can't chain after it
const r = [1, 2].forEach((n) => n * 2);
console.log(r); // undefined
// [1, 2].forEach((n) => n).map((n) => n); // ❌ TypeError: Cannot read properties of undefined (reading 'map')
```

## Common mistakes / gotchas
- **Forgetting `return`** in a block-bodied callback: `arr.map((n) => { n * 2 })` → `[undefined, undefined]`.
- `reduce` **without an initial value** on an empty array throws `TypeError: Reduce of empty array with no initial value`. Always pass the start value.
- `["1", "2", "3"].map(parseInt)` → `[1, NaN, NaN]` because `map` also passes the index as `parseInt`'s radix. Use `.map(Number)` or `(s) => parseInt(s, 10)` (my addition).
- `sort()` **mutates** the original and, without a compare function, sorts as **strings**: `[10, 9, 1].sort()` → `[1, 10, 9]`. Use `(a, b) => a - b` or `toSorted`.
- `forEach` can't be stopped with `break` and ignores `return` values — use `for...of`, `some`, or `find` if you need to stop early.
- `map`/`filter` don't mutate the **array**, but if the callback changes the objects inside (`s.marks++`), the originals change too.
- A plain-object memo cache turns keys into strings (`1` and `"1"` collide; objects all become `"[object Object]"`) and never shrinks — the article doesn't mention this. A `Map` (or `WeakMap` for object keys) is safer.

## My doubts / to revisit
- [ ] Generic `curry(fn)` that works for any number of arguments (uses `fn.length`)
- [ ] `debounce` / `throttle` as HOFs for DOM events ([addEventListener](../07-dom/04-addeventlistener.md), [Closure](01-closure.md))
