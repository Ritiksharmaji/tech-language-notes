# Function Overloading — JavaScript vs TypeScript

> Companion to [06-function-overloading.md](06-function-overloading.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has **no** overloading: declaring a function twice just replaces the first one. You write **one** function and branch on the arguments at runtime. TypeScript overloads add several *signatures* on top of that one body — the signatures are erased, the body stays.

| | JavaScript | TypeScript |
|---|---|---|
| Two `function f` declarations | the last one wins | overload signatures (no body) + one implementation |
| Choosing the behaviour | runtime `typeof` / `undefined` / `Array.isArray` checks | same checks in the body |
| Return type per input | caller must check the result | follows the matched overload |
| Unsupported argument mix | runs, does something odd | `No overload matches this call.` |
| Documenting it | JSDoc `@overload` (TS 5.0+, editor only) | overload signatures |
| Compiled output | — | only the implementation remains |

## 1. JS has no overloading — the last declaration wins

**JavaScript**
```js
function area(radius) {
  return Math.PI * radius * radius;
}
function area(width, height) {   // silently replaces the first one
  return width * height;
}
console.log(area(4, 5));         // 20
console.log(area(2));            // NaN — the circle version is gone
```

**TypeScript**
```ts
function area(radius: number): number;                 // overload 1 (no body)
function area(width: number, height: number): number;  // overload 2 (no body)
function area(a: number, b?: number): number {         // implementation
  return b === undefined ? Math.PI * a * a : a * b;
}
console.log(area(4, 5));         // 20
console.log(area(2).toFixed(3)); // 12.566
```
…and what `tsc` emits — the two signatures vanish, leaving the plain JS runtime check:
```js
function area(a, b) {
  return b === undefined ? Math.PI * a * a : a * b;
}
console.log(area(4, 5));         // 20
console.log(area(2).toFixed(3)); // 12.566
```

**What changed:** TS lets you *declare* several ways to call one function; at runtime it is still a single JS function with an `if`.

## 2. Different argument counts

**JavaScript**
```js
function greet(name, age) {
  return age === undefined ? `Hi ${name}` : `Hi ${name}, you are ${age}`;
}
console.log(greet("Asha"));        // Hi Asha
console.log(greet("Asha", 21));    // Hi Asha, you are 21
console.log(greet());              // Hi undefined
```

**TypeScript**
```ts
function greet(name: string): string;
function greet(name: string, age: number): string;
function greet(name: string, age?: number): string {
  return age === undefined ? `Hi ${name}` : `Hi ${name}, you are ${age}`;
}
console.log(greet("Asha"));        // Hi Asha
console.log(greet("Asha", 21));    // Hi Asha, you are 21
// greet();                        // ❌ Expected 1-2 arguments, but got 0.
```

**What changed:** each allowed call is listed; anything else is rejected.

## 3. Return type follows the argument type

**JavaScript** — JSDoc `@overload` documents the cases for the editor (`// @ts-check`), but nothing is enforced when it runs
```js
/**
 * @overload
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
/**
 * @overload
 * @param {string} a
 * @param {string} b
 * @returns {string}
 */
/**
 * @param {number | string} a
 * @param {number | string} b
 */
function combine(a, b) {
  if (typeof a === "number" && typeof b === "number") return a + b;
  return `${a}${b}`;
}
console.log(combine(2, 3));       // 5
console.log(combine("ts", "!"));  // ts!
console.log(combine(2, "x"));     // 2x — mixed call runs anyway
```

**TypeScript**
```ts
function combine(a: number, b: number): number;
function combine(a: string, b: string): string;
function combine(a: number | string, b: number | string): number | string {
  if (typeof a === "number" && typeof b === "number") return a + b;
  return `${a}${b}`;
}
const n = combine(2, 3);          // n: number
const s = combine("ts", "!");     // s: string
console.log(n.toFixed(1), s.toUpperCase()); // 5.0 TS!
// combine(2, "x");               // ❌ No overload matches this call.
```

**What changed:** `n` is a `number` and `s` a `string` — not `number | string` — and the mixed call is refused even though the body would accept it.

## 4. Different output shape

**JavaScript**
```js
function fetchData(input) {
  if (typeof input === "number") return `Item #${input}`;
  return [`${input} result 1`, `${input} result 2`];
}
console.log(fetchData("pens").length);  // 2
try {
  fetchData(7).map((x) => x);           // a string, not an array
} catch (e) {
  console.log(e.message);               // fetchData(...).map is not a function
}
```

**TypeScript**
```ts
function fetchData(id: number): string;
function fetchData(query: string): string[];
function fetchData(input: number | string): string | string[] {
  if (typeof input === "number") return `Item #${input}`;
  return [`${input} result 1`, `${input} result 2`];
}
const one = fetchData(7);          // string
const many = fetchData("pens");    // string[]
console.log(one, many.length);     // Item #7 2
// fetchData(7).map((x) => x);     // ❌ Property 'map' does not exist on type 'string'.
```

**What changed:** the caller knows which shape it gets back without an `Array.isArray` check.

## 5. The implementation signature is hidden

**JavaScript** — there is only one signature, so anything it accepts is callable
```js
function size(x) {
  return typeof x === "string" ? x.length : x;
}
console.log(size("hello"), size(42), size(true)); // 5 42 true
```

**TypeScript**
```ts
function size(x: string): number;
function size(x: number): number;
function size(x: string | number | boolean): number | boolean {  // wider than the overloads
  return typeof x === "string" ? x.length : x;
}
console.log(size("hello"), size(42)); // 5 42
// size(true);                        // ❌ No overload matches this call.
```

**What changed:** callers only see the overload signatures — the wider implementation signature is not callable from outside.

## 6. Overloads must be compatible with the implementation

**JavaScript** — no such check; a case the body doesn't handle just misbehaves
```js
function parse(input) {             // written for strings only
  return Number(input.trim());
}
console.log(parse(" 42 "));         // 42
try {
  parse(true);
} catch (e) {
  console.log(e.message);           // input.trim is not a function
}
```

**TypeScript**
```ts
function parse(input: string): number;
// function parse(input: boolean): number; // ❌ This overload signature is not compatible with its implementation signature.
function parse(input: string): number {
  return Number(input.trim());
}
console.log(parse(" 42 "));         // 42
```

**What changed:** every overload has to fit the implementation's parameter and return types, so the body can't forget a case.

## 7. Order matters — most specific first

**JavaScript** — order of the `if` checks matters the same way
```js
function label(x) {
  if (typeof x === "string") return "text";
  if (x === "admin") return "admin";   // never reached — the general check came first
  return "other";
}
console.log(label("admin"));           // text
```

**TypeScript**
```ts
function label(x: "admin"): "admin";   // specific first
function label(x: string): "text";
function label(x: string): string {
  return x === "admin" ? "admin" : "text";
}
const a = label("admin");              // a: "admin"
const t = label("pen");                // t: "text"
console.log(a, t);                     // admin text
```

**What changed:** TS picks the **first** overload that matches — if `x: string` came first, `label("admin")` would be typed `"text"`.

## 8. Don't overload when a union is enough

**JavaScript**
```js
function len(x) {
  return x.length;
}
console.log(len("abc"), len([1, 2]));  // 3 2
console.log(len(5));                   // undefined
```

**TypeScript**
```ts
function len(x: string | unknown[]): number {   // one signature, same return type
  return x.length;
}
console.log(len("abc"), len([1, 2]));  // 3 2
// len(5);                             // ❌ Argument of type 'number' is not assignable to parameter of type 'string | unknown[]'.
```

**What changed:** nothing extra needed — overload only when the **return type changes** with the input.

## 9. Overloading an arrow function

**JavaScript** — an arrow is just a value; overloads are a matter of runtime checks
```js
const double = (x) => (typeof x === "number" ? x * 2 : x.repeat(2));
console.log(double(4), double("ab"));  // 8 abab
```

**TypeScript** — `function`-style overload signatures can't be written on an arrow; use a type with several call signatures
```ts
type Double = {
  (x: number): number;
  (x: string): string;
};
const double: Double = (x: any) => (typeof x === "number" ? x * 2 : x.repeat(2)); // body loosely typed
const four = double(4);                // number
const abab = double("ab");             // string
console.log(four, abab);               // 8 abab
// double(true);                       // ❌ No overload matches this call.
```

**What changed:** the call-signature type gives callers overloads; the arrow body itself needs a loose (`any`) parameter to satisfy all of them — prefer `function` declarations for overloads.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Overloading | not supported — last declaration wins | overload signatures + one implementation |
| Pick behaviour | runtime checks | same runtime checks in the body |
| Result type | caller checks it | follows the matched overload |
| Unsupported call | runs anyway | `No overload matches this call.` |
| Implementation signature | the only one | hidden from callers |
| Document in JS | JSDoc `@overload` | — |
| Same return type for all inputs | one function | use a union, not overloads |
| Arrow functions | runtime checks | type with several call signatures |
