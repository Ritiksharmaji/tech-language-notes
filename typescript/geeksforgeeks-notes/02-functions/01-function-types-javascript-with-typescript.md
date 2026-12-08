# Function Types — JavaScript vs TypeScript

> Companion to [01-function-types.md](01-function-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

| | JavaScript | TypeScript |
|---|---|---|
| Parameter types | none — any value is accepted | `a: number` — checked at every call |
| Number of arguments | missing ones become `undefined`, extra ones ignored | must match (unless optional / rest) |
| Return type | whatever `return` happens to give | `): number` — checked in the body, or inferred |
| "Returns nothing" | returns `undefined` | `: void` |
| Type of a function value | only `typeof f === "function"` at runtime | `(a: number, b: number) => number` |
| Callback parameter | any value; crashes when called if it isn't a function | `cb: (r: number) => void` |
| `Function` | — | accepts any function, checks nothing (avoid) |

## 1. Typing parameters and the return value

**JavaScript**
```js
function add(a, b) {
  return a + b;
}
console.log(add(2, 3));     // 5
console.log(add("2", 3));   // 23 — string joining, no error

function half(n) {
  return `${n / 2}`;        // meant to return a number, returns a string
}
console.log(half(9) + 1);   // 4.51
```

**TypeScript**
```ts
function add(a: number, b: number): number {
  return a + b;
}
console.log(add(2, 3));     // 5
// add("2", 3);             // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.

function half(n: number): number {
  // return `${n / 2}`;     // ❌ Type 'string' is not assignable to type 'number'.
  return n / 2;
}
console.log(half(9) + 1);   // 5.5
```

**What changed:** TS checks every call against the parameter types and every `return` against the return type.

## 2. Three ways to write a function

**JavaScript**
```js
function add(a, b) {                 // named (declaration)
  return a + b;
}
const subtract = function (a, b) {   // anonymous (function expression)
  return a - b;
};
const multiply = (a, b) => a * b;    // arrow
console.log(add(6, 2), subtract(6, 2), multiply(6, 2)); // 8 4 12
console.log(multiply(6));            // NaN — b is undefined
```

**TypeScript**
```ts
function add(a: number, b: number): number {
  return a + b;
}
const subtract = function (a: number, b: number): number {
  return a - b;
};
const multiply = (a: number, b: number): number => a * b;
console.log(add(6, 2), subtract(6, 2), multiply(6, 2)); // 8 4 12
// multiply(6);                      // ❌ Expected 2 arguments, but got 1.
```

**What changed:** all three styles take the same annotations, and TS also checks the **number** of arguments.

## 3. Return types — `void` and inference

**JavaScript**
```js
function logResult(value) {
  console.log(`Result: ${value}`);
}
const r = logResult(5);      // Result: 5
console.log(r);              // undefined — every JS function returns something

function getLabel(n) {
  if (n > 0) return "positive";
  // forgot the other case
}
console.log(getLabel(-1));   // undefined
```

**TypeScript**
```ts
function logResult(value: number): void {
  console.log(`Result: ${value}`);
}
logResult(5);                // Result: 5
// const total: number = logResult(5); // ❌ Type 'void' is not assignable to type 'number'.

function double(n: number) { // return type left out → inferred as number
  return n * 2;
}
const d = double(4);         // d: number
console.log(d);              // 8

// function getLabel(n: number): string { if (n > 0) return "positive"; } // ❌ Function lacks ending return statement and return type does not include 'undefined'.
```

**What changed:** `void` says "don't use the result"; a declared return type makes TS check that every path returns one.

## 4. Function type expression (type of a function value)

**JavaScript** — no syntax for "a function that takes two numbers and returns a number". The closest is a JSDoc `@callback` (only read by editors), plus a runtime check if you really need one
```js
/**
 * @callback MathOp
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */

/** @type {MathOp} */
const divide = (a, b) => a / b;

let op = divide;
console.log(op(10, 2));           // 5
op = "not a function";            // allowed
console.log(typeof op === "function" ? op(10, 2) : "op is not callable"); // op is not callable
try {
  op(10, 2);
} catch (e) {
  console.log(e.message);         // op is not a function
}
```

**TypeScript**
```ts
type MathOp = (a: number, b: number) => number;

const divide: MathOp = (a, b) => a / b;    // a, b inferred as number
let op: MathOp = divide;
console.log(op(10, 2));                    // 5
// op = "not a function";                  // ❌ Type 'string' is not assignable to type 'MathOp'.
// const join: MathOp = (a, b) => `${a}${b}`; // ❌ Type 'string' is not assignable to type 'number'.
```
…and what `tsc` emits — the `type` line is erased completely:
```js
const divide = (a, b) => a / b;
let op = divide;
console.log(op(10, 2));                    // 5
```

**What changed:** a function's *shape* becomes a reusable type; parameters of a function assigned to it are inferred.

## 5. Callbacks

**JavaScript**
```js
function calculate(a, b, op, done) {
  done(op(a, b));
}
calculate(10, 2, (x, y) => x / y, (r) => console.log(`Result: ${r}`)); // Result: 5
calculate(3, 4, (x, y) => x + y, (r) => console.log(r * 2));          // 14
try {
  calculate(10, 2, (x, y) => x / y);   // forgot `done`
} catch (e) {
  console.log(e.message);              // done is not a function
}
```

**TypeScript**
```ts
type MathOp = (a: number, b: number) => number;

function calculate(a: number, b: number, op: MathOp, done: (r: number) => void): void {
  done(op(a, b));
}
calculate(10, 2, (x, y) => x / y, (r) => console.log(`Result: ${r}`)); // Result: 5
calculate(3, 4, (x, y) => x + y, (r) => console.log(r * 2));          // 14
// calculate(10, 2, (x, y) => x / y);  // ❌ Expected 4 arguments, but got 3.
// calculate(10, 2, (x, y) => x / y, (r) => r.toUpperCase()); // ❌ Property 'toUpperCase' does not exist on type 'number'.
```

**What changed:** the callback's parameter types flow into the arrow functions you pass, so `x`, `y` and `r` need no annotations.

## 6. Which functions fit a function type

**JavaScript**
```js
[10, 20].forEach((n) => console.log(n)); // 10, then 20 — index and array arguments are ignored
const pushed = [];
[1, 2].forEach((n) => pushed.push(n));   // push returns a number — ignored
console.log(pushed);                     // [ 1, 2 ]
```

**TypeScript**
```ts
type Handler = (value: number, index: number) => void;

const onlyValue: Handler = (n) => console.log(n);  // fewer parameters is fine
const pushed: number[] = [];
const collect: Handler = (x) => pushed.push(x);    // returns a number — allowed for a void type, value ignored
onlyValue(10, 0);                                  // 10
collect(1, 0);
console.log(pushed);                               // [ 1 ]
// const tooMany: Handler = (a: number, b: number, c: number) => {}; // ❌ Type '(a: number, b: number, c: number) => void' is not assignable to type 'Handler'.
```

**What changed:** TS mirrors the JS behaviour (extra arguments are ignored), so *fewer* parameters are allowed but *more* required ones are not. Parameter names (`value`, `n`, `x`) are just labels.

## 7. The `Function` type — avoid it

**JavaScript**
```js
function run(fn) {
  return fn("Asha");
}
console.log(run((name) => name.toUpperCase())); // ASHA
try {
  run((n) => n.toFixed(2));                     // expects a number, gets "Asha"
} catch (e) {
  console.log(e.message);                       // n.toFixed is not a function
}
```

**TypeScript**
```ts
function runLoose(fn: Function) {
  return fn("Asha");          // no checking at all — result is `any`
}
// runLoose((n: number) => n.toFixed(2)) compiles fine, then crashes like the JS version

function run(fn: (name: string) => string): string {
  return fn("Asha");
}
console.log(run((name) => name.toUpperCase())); // ASHA
// run((n: number) => n.toFixed(2));            // ❌ Argument of type '(n: number) => string' is not assignable to parameter of type '(name: string) => string'.
console.log(typeof runLoose);                   // function
```

**What changed:** `Function` behaves like plain JS (anything callable, no checks); a specific function type catches the mismatch.

> Optional, default and rest parameters → [03](03-optional-and-default-parameters-javascript-with-typescript.md), [04](04-rest-parameters-javascript-with-typescript.md). Overloading → [06](06-function-overloading-javascript-with-typescript.md).

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Wrong argument type | runs, may coerce (`"2" + 3` → `"23"`) | compile error |
| Missing argument | becomes `undefined` | `Expected 2 arguments, but got 1.` |
| Wrong return value | returned anyway | compile error |
| Returns nothing | `undefined` | `void` |
| Describe a function's shape | JSDoc `@callback` (editor only) | `type F = (a: number) => number` — erased on compile |
| Callback params | untyped | inferred from the callback type |
| Any function | every function | `Function` — no checks, avoid |
