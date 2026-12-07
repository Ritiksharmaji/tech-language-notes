# Scope

**Source:** https://www.geeksforgeeks.org/javascript/javascript-scope/
**Date studied:** 2026-12-07

## Key points
- **Scope** = the region of code where a variable name is visible.
- Kinds of scope:

| Scope | Created by | Who gets it |
|-------|-----------|-------------|
| Global | top level of a classic `<script>` | everything in the page |
| Module | top level of an ES module file (`.mjs`, `type="module"`) | that file only, unless `export`ed |
| Function | every function body | `var`, `let`, `const`, params |
| Block | any `{ }` — `if`, `for`, `while`, bare `{}` | `let`, `const`, `class` only (**not** `var`) |

- **Scope chain:** when a name is used, JS looks in the current scope, then the parent, then its parent… up to global. First match wins; no match → `ReferenceError`.
- **Lexical (static) scope:** the chain is decided by **where the code is written**, not where a function is called from. This is what makes [closures](01-closure.md) work.
- Inner scopes can read outer variables; outer scopes **cannot** see inner ones.
- **Shadowing:** an inner variable with the same name hides the outer one inside that scope (my addition).
- `var` ignores blocks (function-scoped); `let`/`const` respect blocks. Before ES6 (2015) only `var` existed, so blocks had no scope of their own.
- Top-level `var` in a classic script becomes a property of `window`; in a module it doesn't (my addition).
- Lifetime vs scope (my addition): scope is about **visibility**; a variable can live on after its scope ends if a closure still references it.

## Example
```js
// run as an ES module: node 03-scope.mjs (modules are always strict mode)
const appName = "NotesApp"; // module scope (would be global in a classic <script>)

function showApp() {
  return `App: ${appName}`; // function reads the outer variable
}
console.log(showApp()); // App: NotesApp

// function scope
function makeTotal() {
  const tax = 0.18;
  return 100 + 100 * tax;
}
console.log(makeTotal());   // 118
console.log(typeof tax);    // undefined — `tax` lives only inside makeTotal
// console.log(tax);        // ❌ ReferenceError: tax is not defined

// block scope: let/const vs var
if (true) {
  var fromVar = "visible outside";
  let fromLet = "block only";
  const fromConst = "block only";
  console.log(fromLet, fromConst); // block only block only
}
console.log(fromVar);       // visible outside
// console.log(fromLet);    // ❌ ReferenceError: fromLet is not defined

for (let i = 0; i < 2; i++) {}
// console.log(i);          // ❌ ReferenceError: i is not defined (loop `let` is block-scoped)

// scope chain + lexical scope
const outerValue = 10;
function outer() {
  const middle = 20;
  function inner() {
    const own = 30;
    return outerValue + middle + own; // looks up: inner → outer → module
  }
  return inner();
}
console.log(outer()); // 60

// lexical, not dynamic: `who` comes from where printWho was WRITTEN
const who = "Asha";
function printWho() {
  return who;
}
function caller() {
  const who = "Ravi"; // not visible to printWho
  return printWho();
}
console.log(caller()); // Asha

// shadowing
const role = "student";
function shadow() {
  const role = "mentor"; // hides the outer `role` inside this function
  return role;
}
console.log(shadow(), role); // mentor student

// accidental globals
function oops() {
  // total = 5;             // ❌ ReferenceError: total is not defined (strict mode / modules)
  //                        //    in a sloppy-mode script this silently creates a global instead!
  let sum = 5;              // (named differently — a `let total` here would put `total` in the TDZ instead)
  return sum;
}
console.log(oops()); // 5
```

## Common mistakes / gotchas
- Assigning to an undeclared name (`total = 5`) in a **sloppy** script creates a global — a nasty bug source. Strict mode (`"use strict"`, modules, classes) turns it into a `ReferenceError`.
- Expecting `var` inside `if`/`for` to stay there — it leaks to the whole function.
- Shadowing by accident: a parameter or inner `let` with the same name as an outer variable means you're no longer touching the outer one.
- The shadowing + TDZ trap: reading a name *before* an inner `let`/`const` of the same name throws, it doesn't fall back to the outer one ([Hoisting](02-hoisting.md)).
- Two classic `<script>` tags share one global scope — top-level `let x` in both → `SyntaxError: Identifier 'x' has already been declared`. Modules don't have this problem.
- `this` is **not** part of scope — it's decided by how a function is called (arrows borrow it lexically).

## My doubts / to revisit
- [ ] `globalThis` and how top-level `var`/`let` differ between browser scripts, modules and Node CommonJS
- [ ] Module scope with `import`/`export` across two files ([Closure](01-closure.md) module pattern was the pre-ES6 workaround)
