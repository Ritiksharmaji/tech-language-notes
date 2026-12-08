# Data Types — JavaScript vs TypeScript

> Companion to [03-data-types.md](03-data-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

| Type | In JavaScript | In TypeScript |
|---|---|---|
| `number`, `string`, `boolean`, `null`, `undefined`, `symbol`, `bigint` | exist as runtime values | same values + a type name you can annotate |
| array | ✅ (any mix of values) | ✅ `T[]` — one element type |
| tuple | ❌ (just an array) | ✅ `[A, B]` — fixed length and types |
| enum | ❌ (use a frozen object) | ✅ `enum` keyword |
| interface | ❌ | ✅ compile-time only |
| `any`, `unknown`, `void`, `never` | ❌ | ✅ compile-time only |
| check type at runtime | `typeof x` | `typeof x` (same) + compile-time types |

## 1. Primitives

**JavaScript**
```js
let price = 99.5;
let title = "Notebook";
let inStock = true;
let big = 9007199254740993n;
const id = Symbol("id");
console.log(typeof price, typeof title, typeof inStock, typeof big, typeof id);
// number string boolean bigint symbol
```

**TypeScript**
```ts
let price: number = 99.5;
let title: string = "Notebook";
let inStock: boolean = true;
let big: bigint = 9007199254740993n;
const id: symbol = Symbol("id");
console.log(typeof price, typeof title, typeof inStock, typeof big, typeof id);
// number string boolean bigint symbol
```

**What changed:** the same values, now labelled with a type. `typeof` still works at runtime in both.

## 2. Arrays

**JavaScript**
```js
let tags = ["paper", "a5"];
tags.push(42);                 // allowed — mixed array
console.log(tags);             // [ 'paper', 'a5', 42 ]
```

**TypeScript**
```ts
let tags: string[] = ["paper", "a5"];
// tags.push(42);              // ❌ Argument of type 'number' is not assignable to 'string'
let mixed: (string | number)[] = ["paper", 42];   // opt in to mixing
console.log(tags, mixed);
```

**What changed:** arrays hold one declared type unless you allow more with a union.

## 3. Tuples (fixed-length arrays)

**JavaScript**
```js
const size = [148, 210];       // just a normal array
size.push("x");                // nothing stops this
console.log(size.length);      // 3
```

**TypeScript**
```ts
const size: [number, number] = [148, 210];
// const bad: [number, number] = [148];      // ❌ Source has 1 element(s) but target requires 2
const fixed: readonly [number, number] = [148, 210];
// fixed.push(1);                            // ❌ Property 'push' does not exist on type 'readonly [number, number]'
console.log(size[0] * size[1]);              // 31080
```

**What changed:** TS adds length and per-position types; `readonly` stops changes.

## 4. Enums

**JavaScript** — no enum keyword; a frozen object is the usual stand-in
```js
const Status = Object.freeze({ Draft: "DRAFT", Published: "PUBLISHED" });
let s = Status.Published;
s = "PUBLISHD";                // typo — still allowed
console.log(s);                // PUBLISHD
```

**TypeScript**
```ts
enum Status { Draft = "DRAFT", Published = "PUBLISHED" }
let s: Status = Status.Published;
// s = "PUBLISHD";             // ❌ Type '"PUBLISHD"' is not assignable to type 'Status'

// often preferred: a union of string literals (no runtime code at all)
type Role = "admin" | "user";
let r: Role = "admin";
console.log(s, r);             // PUBLISHED admin
```

**What changed:** only listed values are allowed.

## 5. Object shapes (interface)

**JavaScript** — no way to describe a shape; you find mistakes at runtime
```js
function printProduct(p) {
  console.log(`${p.title}: ₹${p.price.toFixed(2)}`);
}
printProduct({ title: "Pen", price: 10 });   // Pen: ₹10.00
try {
  printProduct({ title: "Pen" });            // price missing
} catch (e) {
  console.log(e.constructor.name);           // TypeError
}
```

**TypeScript**
```ts
interface Product { title: string; price: number }

function printProduct(p: Product): void {
  console.log(`${p.title}: ₹${p.price.toFixed(2)}`);
}
printProduct({ title: "Pen", price: 10 });   // Pen: ₹10.00
// printProduct({ title: "Pen" });           // ❌ Property 'price' is missing
```

**What changed:** the interface documents the shape and catches missing fields before running. It disappears after compiling.

## 6. `null` / `undefined`

**JavaScript**
```js
function upper(text) {
  return text.toUpperCase();
}
try {
  upper(null);
} catch (e) {
  console.log(e.message);  // Cannot read properties of null (reading 'toUpperCase')
}
```

**TypeScript** (with `strict` on)
```ts
function upper(text: string | null): string {
  // return text.toUpperCase();   // ❌ 'text' is possibly 'null'
  return text === null ? "" : text.toUpperCase();
}
console.log(upper(null), upper("hi")); //  HI
```

**What changed:** TS forces you to handle `null` before using the value.

## 7. Unknown values (`any` vs `unknown`)

**JavaScript** — every value is effectively "anything"
```js
const input = JSON.parse('"42"');
console.log(input.length);     // 2 — works by luck; if it were a number this would be undefined
```

**TypeScript**
```ts
const input: unknown = JSON.parse('"42"');
// input.length;               // ❌ 'input' is of type 'unknown'
if (typeof input === "string") {
  console.log(input.length);   // 2 — safe after narrowing
}
```

**What changed:** `unknown` makes you check the type first; `any` would behave like JS.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| list of numbers | `[1, 2]` | `number[]` |
| fixed pair | `[x, y]` | `[number, number]` |
| set of named values | `Object.freeze({...})` | `enum` or `"a" \| "b"` |
| object shape | — (comments / JSDoc) | `interface` / `type` |
| maybe-null value | check at runtime and hope | `T \| null`, compiler forces the check |
| unknown data | use it and hope | `unknown` + narrowing |
