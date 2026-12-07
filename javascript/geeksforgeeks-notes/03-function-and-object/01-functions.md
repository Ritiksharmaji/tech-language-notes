# Functions in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/functions-in-javascript/
**Date studied:** 2026-12-07

## Key points
- A function = a **reusable, named block of code**. Write it once, call it many times with different inputs.
- **Parameters** are the names in the definition; **arguments** are the actual values passed in the call.
- `return` sends a value back **and stops** the function. No `return` (or a bare `return;`) → the call gives `undefined`.
- **Default parameters** kick in when an argument is missing **or `undefined`** — not when it's `null` (my addition).
- **Rest parameter** `...items` collects "everything else" into a **real array** (unlike the old `arguments` object).
- Functions are **values** ("first-class"): store them in variables, pass them as arguments, return them from other functions.
- The article lists many "types" of function. They overlap — some are **syntax**, others are just **how a function is used** (my addition):

| Kind | What makes it special | Syntax or usage? |
|---|---|---|
| Named (declaration) | `function name() {}` — hoisted, callable before the line | syntax |
| Anonymous | no name, usually passed or assigned | syntax |
| Function expression | function created inside an expression → [Function Expression](02-function-expression.md) | syntax |
| Arrow | `(a) => a * 2` — short, **no own `this`/`arguments`**, can't use `new` | syntax |
| IIFE | defined and run immediately → private scope | usage |
| Callback | passed to another function, which decides **when** to call it | usage |
| Constructor function | called with `new` to build objects → [Constructors](05-constructors.md) | usage |
| Async | `async function` — always returns a Promise, can `await` | syntax |
| Generator | `function*` — pauses at each `yield` | syntax |
| Recursive | calls itself; needs a base case | usage |
| Higher-order | takes or returns a function (`map`, `filter`, `reduce`) | usage |
| Nested / closure | inner function remembers outer variables | usage |
| Pure | same input → same output, no side effects | design idea |

- Nested functions + closures and higher-order functions get their own notes later: [Closure](../08-advanced-topics/01-closure.md), [Higher Order Functions](../08-advanced-topics/04-higher-order-functions.md).

```js
function name(param1, param2 = "default", ...rest) {
  // body
  return value;   // optional
}
```

## Example
```js
// 1. declaration + return
function add(a, b) {
  return a + b;
}
console.log(add(2, 3));           // 5

// 2. default parameter (only for missing / undefined)
function greet(name = "Guest") {
  return `Hello, ${name}`;
}
console.log(greet("Asha"));       // Hello, Asha
console.log(greet());             // Hello, Guest
console.log(greet(null));         // Hello, null   ← default NOT used

// 3. no return → undefined
function logOnly(msg) {
  msg.toUpperCase();              // result thrown away
}
console.log(logOnly("hi"));       // undefined

// 4. rest parameter → real array
function total(label, ...nums) {
  return `${label}: ${nums.reduce((sum, n) => sum + n, 0)}`;
}
console.log(total("Bill", 10, 20, 5));   // Bill: 35

// 5. arrow function
const square = (n) => n * n;
console.log(square(4));           // 16

// 6. IIFE → private variable
const counter = (function () {
  let count = 0;
  return () => ++count;
})();
counter();
console.log(counter());           // 2

// 7. callback + higher-order function
function repeat(times, action) {
  for (let i = 1; i <= times; i++) action(i);
}
repeat(3, (i) => console.log(`step ${i}`));   // step 1, step 2, step 3 (one per line)
console.log([1, 2, 3].map(square));           // [ 1, 4, 9 ]

// 8. recursion
function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
console.log(factorial(5));        // 120

// 9. generator
function* idMaker() {
  let id = 1;
  while (true) yield id++;
}
const ids = idMaker();
console.log(ids.next().value, ids.next().value);   // 1 2

// 10. function returning a function (closure)
function makeMultiplier(factor) {
  return (x) => x * factor;
}
const triple = makeMultiplier(3);
console.log(triple(7));           // 21

// 11. async function always returns a Promise
async function fetchName() {
  return "Ravi";
}
console.log(fetchName() instanceof Promise);   // true
fetchName().then((n) => console.log(`async: ${n}`));   // async: Ravi (printed last)

// 12. functions are objects too (my addition)
console.log(add.name, add.length);   // add 2   (name, number of declared params)

// const r = add(1, 2)(3);           // ❌ TypeError: add(...) is not a function
```

## Common mistakes / gotchas
- Forgetting `return` — especially in an arrow with **braces**: `(n) => { n * 2 }` returns `undefined`. Without braces the return is implicit.
- Returning an object literal from an arrow needs parentheses: `() => ({ ok: true })`, otherwise `{}` is read as a block.
- Code after `return` never runs.
- Extra arguments are silently ignored; missing ones become `undefined` — JS never complains about argument count (see [Function Overloading](03-function-overloading.md)).
- Default values are evaluated **at call time**, so `function f(list = [])` gets a fresh array every call (unlike Python) (my addition).
- The article says a callback runs "after" the outer function finishes — not true in general. The receiving function decides when; `repeat` above calls it **during** its loop. Only async APIs (`setTimeout`, promises) run it later.
- `fn.length` counts params **before** the first default/rest param: `((a, b = 1, ...c) => {}).length` is `1` (my addition).

## My doubts / to revisit
- [ ] `this` in regular vs arrow functions (and `call` / `apply` / `bind`) — revisit after [Classes & Objects](../04-oop/02-classes-and-objects.md)
- [ ] Generators and async functions in depth — see [Async Await](../05-asynchronous-javascript/05-async-await.md)
