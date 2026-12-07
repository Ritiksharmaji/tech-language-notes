# Variables & Data Types in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/variables-datatypes-javascript/
**Date studied:** 2026-12-07

## Key points
- A variable is a **named box** for a value. Declare it with `var`, `let` or `const`.
- Modern rule of thumb: **`const` by default, `let` when you must reassign, avoid `var`.**

### `var` vs `let` vs `const`

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function (or global) | block `{ }` | block `{ }` |
| Redeclare in same scope | ✅ | ❌ SyntaxError | ❌ SyntaxError |
| Reassign | ✅ | ✅ | ❌ TypeError |
| Must initialise | ❌ | ❌ | ✅ |
| Hoisting (my addition) | hoisted, starts as `undefined` | hoisted but in **TDZ** → ReferenceError before the line | same as `let` |
| Becomes `globalThis` property at top level of a script (my addition) | ✅ | ❌ | ❌ |

- **TDZ (temporal dead zone)** = the stretch between the start of the block and the declaration line, where the variable exists but can't be touched (my addition).
- `const` stops **reassignment**, not **mutation** — a `const` array/object can still have its contents changed. Use `Object.freeze()` for a shallow lock (my addition).

### Data types
- **Primitive** (7) — a single, **immutable** value, copied by value:

| Type | Example | `typeof` |
|---|---|---|
| Number | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| String | `"Asha"`, `'hi'`, `` `x=${x}` `` | `"string"` |
| Boolean | `true`, `false` | `"boolean"` |
| Undefined | declared but no value | `"undefined"` |
| Null | "intentionally empty" | `"object"` ⚠️ (historic bug) |
| Symbol | `Symbol("id")` — always unique | `"symbol"` |
| BigInt | `123n` — whole numbers of any size | `"bigint"` |

- **Non-primitive** — **Object** (and everything built on it: arrays, functions, dates, maps…). Stored and compared **by reference**.
  - `typeof []` → `"object"` (use `Array.isArray`), `typeof function(){}` → `"function"`.

### Tricky comparisons (from the article, re-explained)
| Expression | Result | Why |
|---|---|---|
| `null === undefined` | `false` | different types (`null == undefined` is `true`) |
| `5 > 3 > 2` | `false` | left-to-right: `(5 > 3)` → `true` → `true > 2` → `1 > 2` |
| `[] === []` | `false` | two different objects in memory |
| `"10" < "9"` | `true` | both strings → compared char by char, `"1" < "9"` |
| `NaN === NaN` | `false` | NaN is never equal to anything; use `Number.isNaN()` |
| `true == 1` | `true` | `==` converts `true` → `1` |
| `undefined > 0` | `false` | `undefined` → `NaN`, every comparison with NaN is false |
| `Infinity > 1000` | `true` | |

## Example
```js
// --- let / const / var ---
let score = 10;
score = 15;            // ✅ let can be reassigned
console.log(score);    // 15

const city = "Pune";
// city = "Delhi";     // ❌ TypeError: Assignment to constant variable.

// const object: binding is fixed, contents are not
const student = { name: "Asha", marks: 80 };
student.marks = 95;    // ✅ mutation is allowed
console.log(student);  // { name: 'Asha', marks: 95 }

// block scope vs function scope
if (true) {
  var a = "var leaks out";
  let b = "let stays inside";
}
console.log(a);        // var leaks out
// console.log(b);     // ❌ ReferenceError: b is not defined

// hoisting
console.log(early);    // undefined  (var is hoisted with value undefined)
var early = 1;
// console.log(late);  // ❌ ReferenceError: Cannot access 'late' before initialization (TDZ)
let late = 2;

// redeclaration
var x = 1;
var x = 2;             // ✅ allowed with var (usually a bug!)
console.log(x);        // 2
let y = 1;
// let y = 2;          // ❌ SyntaxError: Identifier 'y' has already been declared

// --- data types ---
console.log(typeof 42);            // number
console.log(typeof "Ravi");        // string
console.log(typeof true);          // boolean
console.log(typeof undefined);     // undefined
console.log(typeof null);          // object   (famous bug — null is a primitive)
console.log(typeof Symbol("id"));  // symbol
console.log(typeof 10n);           // bigint
console.log(typeof [1, 2]);        // object
console.log(Array.isArray([1, 2])); // true
console.log(typeof (() => {}));    // function

// numbers have limits; BigInt doesn't
console.log(Number.MAX_SAFE_INTEGER + 2); // 9007199254740992  (wrong! should end in ...993)
console.log(9007199254740991n + 2n);      // 9007199254740993n

// primitives copy by value, objects by reference
let p1 = "hi";
let p2 = p1;
p2 = "bye";
console.log(p1);       // hi
const o1 = { v: 1 };
const o2 = o1;
o2.v = 99;
console.log(o1.v);     // 99  (same object)

// tricky comparisons
console.log(5 > 3 > 2);          // false
console.log("10" < "9");         // true
console.log(NaN === NaN);        // false
console.log(Number.isNaN(NaN));  // true
console.log(null == undefined);  // true
console.log(null === undefined); // false
```

## Common mistakes / gotchas
- **`const` ≠ immutable** — `const arr = []; arr.push(1)` works fine. Only `arr = [...]` is blocked.
- **Using `var` in loops with callbacks** — all callbacks share one `var i`; `let` creates a fresh `i` per iteration.
- **`typeof null === "object"`** — the article calls null "a special object"; it's actually a **primitive**, `typeof` just reports it wrongly (a bug kept for backwards compatibility). Check null with `value === null`.
- **BigInt** isn't only for "numbers bigger than `MAX_SAFE_INTEGER`" (as the article puts it) — `5n` is a valid BigInt. It's for **exact integers of any size**. You can't mix it with Number: `1n + 1` ❌ TypeError — convert first.
- **`5 > 3 > 2`** happens because of left-to-right **associativity** (both `>` have the same precedence) — the article blames "precedence".
- **Undeclared assignment** — `total = 5` without a keyword creates a global in sloppy mode and throws `ReferenceError` in strict mode / ES modules. Always declare.
- Variable names: letters, digits, `_`, `$`; can't start with a digit; case-sensitive (`age` ≠ `Age`); can't be reserved words.

## My doubts / to revisit
- [ ] Type coercion rules in detail (`ToNumber`, `ToPrimitive`) — linked to `==` in [`03-operators.md`](03-operators.md)
- [ ] Deep copying objects: `structuredClone()` vs spread vs `JSON` — revisit in `03-function-and-object`
