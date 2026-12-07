# Hoisting

**Source:** https://www.geeksforgeeks.org/javascript/javascript-hoisting/
**Date studied:** 2026-12-07

## Key points
- **Hoisting** = before any line of a scope runs, JS first registers every **declaration** in that scope. That's why some names are usable "above" where they are written.
- Nothing is physically moved to the top — "moved to the top" is just a mental shortcut. The engine sets up the scope in a first pass, then executes (my addition).
- Only **declarations** are hoisted, never **assignments/initialisations**.
- How each kind behaves before its line:

| Declaration | Hoisted? | Value before its line | Access before its line |
|-------------|----------|-----------------------|------------------------|
| `function f() {}` | yes, **with body** | the full function | ✅ works |
| `var x = 5` | yes | `undefined` | ✅ no error, gives `undefined` |
| `let x = 5` | yes, uninitialised | — (TDZ) | ❌ `ReferenceError` |
| `const x = 5` | yes, uninitialised | — (TDZ) | ❌ `ReferenceError` |
| `class A {}` | yes, uninitialised | — (TDZ) | ❌ `ReferenceError` |
| `var f = function () {}` | only `var f` | `undefined` | ❌ calling → `TypeError: f is not a function` |
| `const f = () => {}` | only `f` (TDZ) | — | ❌ `ReferenceError` |

- **TDZ (Temporal Dead Zone):** the stretch from the **start of the scope** until the `let`/`const`/`class` line runs. Touching the name in that zone throws — even `typeof name` (my addition).
- TDZ is about **time**, not position: a function written above a `let` can use it, as long as it is *called* after the `let` line has run (my addition).
- Hoisting happens **per scope**: `var` → to the top of the enclosing **function**; `let`/`const` → to the top of the enclosing **block**.
- Redeclaring: `var x; var x;` is allowed (silently reuses it); `let`/`const` redeclaration in the same scope is a `SyntaxError`.

## Example
```js
// 1. function declarations: fully hoisted
console.log(add(2, 3)); // 5
function add(a, b) {
  return a + b;
}

// 2. var: declaration hoisted, value is not
console.log(city); // undefined
var city = "Pune";
console.log(city); // Pune

// 3. function expression stored in var
console.log(typeof sayBye); // undefined
// sayBye();                // ❌ TypeError: sayBye is not a function
var sayBye = function () {
  return "Bye!";
};
console.log(sayBye()); // Bye!

// 4. let / const: TDZ
// console.log(score);      // ❌ ReferenceError: Cannot access 'score' before initialization
// typeof score;            // ❌ ReferenceError — typeof doesn't protect you in the TDZ
let score = 90;
console.log(score); // 90
console.log(typeof notDeclaredAnywhere); // undefined — truly undeclared names are fine with typeof

// 5. classes are in the TDZ too
// new Student("Asha");     // ❌ ReferenceError: Cannot access 'Student' before initialization
class Student {
  constructor(name) {
    this.name = name;
  }
}
console.log(new Student("Asha").name); // Asha

// 6. TDZ is about time, not position
function showLimit() {
  return limit; // written before `limit`, but only *called* after it exists
}
// showLimit();             // ❌ ReferenceError: Cannot access 'limit' before initialization
const limit = 10;
console.log(showLimit()); // 10

// 7. shadowing trap: the inner `level` is hoisted to the top of the function
const level = 1;
function check() {
  // console.log(level);    // ❌ ReferenceError — refers to the inner `level`, still in TDZ
  const level = 2;
  return level;
}
console.log(check()); // 2

// 8. var is function-scoped, so it ignores blocks
function demo() {
  console.log(msg); // undefined — hoisted out of the if-block
  if (true) {
    var msg = "inside if";
  }
  return msg;
}
console.log(demo()); // inside if

// 9. redeclaration
var city = "Delhi"; // allowed with var — overwrites "Pune"
console.log(city);  // Delhi
// let score = 1;   // ❌ SyntaxError: Identifier 'score' has already been declared (whole file fails to parse)
```

## Common mistakes / gotchas
- Thinking `let`/`const` are **not hoisted**. They are — that's exactly why the shadowing trap (example 7) throws instead of reading the outer variable.
- Relying on `var` giving `undefined` hides bugs. Prefer `const`/`let` so early access fails loudly.
- Calling a function **expression** or arrow function before its line fails; only `function name() {}` **declarations** are callable early.
- The error type depends on the keyword: `var f = function(){}` called early → `TypeError`; `const f = () => {}` called early → `ReferenceError`. The article only says "an error".
- `typeof x` is "safe" for **undeclared** names but **throws** for names in the TDZ.
- Function declarations inside blocks (`if (...) { function f(){} }`) behave differently in sloppy vs strict mode — avoid them; use `const f = ...` inside blocks (my addition).

## My doubts / to revisit
- [ ] What exactly the engine does in the "creation phase" vs "execution phase" (execution context)
- [ ] How hoisting + `var` in loops causes the closure bug ([Closure](01-closure.md), [Scope](03-scope.md))
