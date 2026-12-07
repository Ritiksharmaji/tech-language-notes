# Closure

**Source:** https://www.geeksforgeeks.org/javascript/closure-in-javascript/
**Date studied:** 2026-12-07

## Key points
- A **closure** = a function **plus the variables around where it was written**. The function keeps access to those outer variables even after the outer function has finished.
- Based on **lexical scope**: what a function can see is decided by *where it is defined*, not where it is called (see [Scope](03-scope.md)).
- The function keeps a **reference** to the variable, not a copy of its value — later changes are visible.
- Every call of the outer function creates a **fresh** set of variables → each returned function has its own private state.
- What closures are used for:

| Use | Idea |
|-----|------|
| Private state | `count` lives in the outer function; only returned methods can touch it |
| Function factories | `makeMultiplier(3)` returns a function that remembers `3` |
| Module pattern (IIFE) | `(() => { let secret; return { api } })()` |
| Callbacks / timers / handlers | the callback remembers the data it needs later |
| Memoize / once / debounce | wrapper remembers a cache, a flag or a timer id (my addition) |

- Loops: `let` creates a **new binding per iteration**, so each closure sees its own `i`; `var` has **one** shared `i` for the whole function.
- `this` is **not** captured by normal functions (it depends on the call); arrow functions *do* take `this` from the surrounding code.

## Example
```js
// 1. basic — inner function still sees `name` after outer() returned
function outer() {
  const name = "Asha";
  return function inner() {
    return `Hello, ${name}`;
  };
}
const sayHi = outer();
console.log(sayHi()); // Hello, Asha

// 2. private state — each counter has its own `count`
function makeCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    reset: () => { count = 0; },
    get value() { return count; },
  };
}
const a = makeCounter();
const b = makeCounter();
a.increment();
a.increment();
b.increment();
console.log(a.value, b.value); // 2 1
console.log(a.count);          // undefined — not reachable from outside

// 3. factory
const makeMultiplier = (factor) => (n) => n * factor;
const triple = makeMultiplier(3);
console.log(triple(5)); // 15

// 4. reference, not copy
let greeting = "Hi";
const greet = (who) => `${greeting}, ${who}`;
greeting = "Namaste";
console.log(greet("Ravi")); // Namaste, Ravi

// 5. once() — remembers whether it already ran (my addition)
function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}
const init = once(() => { console.log("initialising..."); return 42; });
console.log(init()); // initialising...  then 42
console.log(init()); // 42  (no second "initialising...")

// 6. var vs let in loops (array of functions instead of setTimeout so output is in order)
const withVar = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
console.log(withVar.map((f) => f())); // [ 3, 3, 3 ] — one shared `i`

const withLet = [];
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withLet.map((f) => f())); // [ 0, 1, 2 ] — new `j` each iteration

// 7. module pattern with an IIFE
const bank = (() => {
  let balance = 100;
  return {
    deposit(x) { balance += x; return balance; },
    get balance() { return balance; },
  };
})();
console.log(bank.deposit(50)); // 150
console.log(bank.balance);     // 150
// bank.balance = 0;           // ❌ TypeError (strict mode / .mjs): getter only — `balance` stays private
```

## Common mistakes / gotchas
- The classic `for (var i...) setTimeout(() => console.log(i))` prints the **final** value every time. Fix: use `let` (or pass `i` into a function).
- Expecting a **snapshot**: closures see the variable's *current* value, not the value when the function was created (example 4).
- Closures don't "leak" by themselves, but they keep everything they reference **alive**. A long-lived closure (global handler, `setInterval`) holding a big array keeps that array in memory — clear the timer / remove the listener when done.
- Creating functions inside a hot loop just to capture one value costs a little memory per function — usually fine, but don't overdo it.
- `this` inside a plain `function` callback is **not** the outer `this`. Use an arrow function or `.bind(this)`.
- Gotcha in my example 7: assigning to a getter-only property is **silently ignored** in sloppy-mode scripts but **throws `TypeError` in strict mode** — and `.mjs` files / ES modules are always strict (my addition).

## My doubts / to revisit
- [ ] Write `debounce` and `memoize` with closures ([Higher Order Functions](04-higher-order-functions.md))
- [ ] How closures interact with `this` in classes and event handlers ([addEventListener](../07-dom/04-addeventlistener.md))
