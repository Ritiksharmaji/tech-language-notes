# Introduction — JavaScript vs TypeScript

> Companion to [01-introduction.md](01-introduction.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

| | JavaScript | TypeScript |
|---|---|---|
| File extension | `.js` | `.ts` |
| Types | dynamic — checked while running | static — checked before running |
| When you find a type bug | at runtime (maybe in production) | in the editor / at compile time |
| Runs directly in browser / Node | ✅ | ❌ — compiled to `.js` first |
| Valid JS is valid… | — | ✅ every JS file is already valid TS |

## 1. Hello World

**JavaScript** — `hello.js`
```js
const greeting = "Hello, JavaScript";
console.log(greeting);
```
```bash
node hello.js
```

**TypeScript** — `hello.ts`
```ts
const greeting: string = "Hello, TypeScript";
console.log(greeting);
```
```bash
npx tsc hello.ts   # creates hello.js
node hello.js
# or in one step while learning:
npx tsx hello.ts
```

**What changed:** the `: string` annotation, and an extra compile step before running.

## 2. Assigning the wrong type

**JavaScript**
```js
let count = 5;
count = "five";            // allowed — no complaint
console.log(count * 2);    // NaN — bug only shows up when it runs
```

**TypeScript**
```ts
let count: number = 5;
// count = "five";         // ❌ Type 'string' is not assignable to type 'number'
console.log(count * 2);    // 10
```

**What changed:** JS accepts the bad value and fails later; TS stops it before the code runs.

## 3. Calling a function with wrong arguments

**JavaScript**
```js
function add(a, b) {
  return a + b;
}
console.log(add(2, 3));     // 5
console.log(add(2, "3"));   // "23" — string concatenation, silent bug
console.log(add(2));        // NaN — missing argument is undefined
```

**TypeScript**
```ts
function add(a: number, b: number): number {
  return a + b;
}
console.log(add(2, 3));     // 5
// add(2, "3");             // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
// add(2);                  // ❌ Expected 2 arguments, but got 1
```

**What changed:** parameter types and count are checked at every call.

## 4. Typos in property names

**JavaScript**
```js
const user = { name: "Asha", age: 21 };
console.log(user.nmae);     // undefined — typo goes unnoticed
```

**TypeScript**
```ts
const user = { name: "Asha", age: 21 };
// console.log(user.nmae);  // ❌ Property 'nmae' does not exist. Did you mean 'name'?
console.log(user.name);     // Asha
```

**What changed:** TS knows the object's shape, so typos are caught (and the editor autocompletes `name`).

## 5. Comments

Identical in both:
```js
// single-line comment
/* multi-line
   comment */
```

## 6. What the compiler outputs

The TypeScript you write…
```ts
function greet(name: string, excited: boolean = false): string {
  return `Hello, ${name}${excited ? "!" : "."}`;
}
```
…becomes this JavaScript after `tsc` (types erased):
```js
function greet(name, excited = false) {
  return `Hello, ${name}${excited ? "!" : "."}`;
}
```

**What changed:** nothing at runtime — types exist only while writing and compiling. That's why TS has **no runtime cost**.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Variable | `let x = 5` | `let x: number = 5` |
| Function | `function f(a, b) {}` | `function f(a: number, b: number): number {}` |
| Wrong type | runs, fails later | compile error |
| Typo in property | `undefined` | compile error |
| Run it | `node file.js` | `npx tsc` → `node file.js` (or `npx tsx file.ts`) |
