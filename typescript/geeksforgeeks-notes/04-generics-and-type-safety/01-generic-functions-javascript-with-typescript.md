# Generic Functions — JavaScript vs TypeScript

> Companion to [01-generic-functions.md](01-generic-functions.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Generics are **TypeScript-only**. Plain JavaScript functions already accept any value — what JS can't do is *remember* which type went in so it can check what comes out.

| | JavaScript | TypeScript |
|---|---|---|
| Write the logic once for many types | ✅ (every function is "generic" at runtime) | ✅ `function f<T>(x: T): T` |
| Result keeps the input's type | ❌ no types to keep | ✅ `T` links input and output |
| Wrong item added to a "typed" list | ✅ allowed, bug shows up later | ❌ compile error |
| Limit what the argument can be | runtime check (`typeof`, `"length" in x`) | constraint `T extends { length: number }` |
| Closest JS equivalent | JSDoc `@template T` (editor-only checks) | built-in syntax |
| At runtime | the same code | type parameters are erased — the same code |

## 1. Identity function — output type follows input type

**JavaScript**
```js
function echo(value) {
  return value;
}
const a = echo("Asha");
const b = echo(42);
console.log(a.toUpperCase());      // ASHA
try {
  b.toUpperCase();                 // nothing told us b is a number
} catch (e) {
  console.log(e.message);          // b.toUpperCase is not a function
}
```

**TypeScript**
```ts
function echo<T>(value: T): T {
  return value;
}
const a = echo("Asha");            // a: "Asha" (literal, because of const)
let a2 = echo("Asha");             // a2: string (let widens it)
a2 = "Ravi";
const b = echo(42);                // b: 42
const c = echo<number>(42);        // explicit type argument → number
console.log(a.toUpperCase(), a2, b, c);  // ASHA Ravi 42 42
// b.toUpperCase();                // ❌ Property 'toUpperCase' does not exist on type '42'

// with any instead of a generic the type is thrown away:
function echoAny(value: any): any {
  return value;
}
const lost = echoAny(42);          // any — lost.toUpperCase() would compile and crash
```

**What changed:** the same one-line function, but `T` carries the argument's type through to the result, so misuse of the result is caught. `any` accepts everything too, but loses the type.

## 2. Arrays keep their element type

**JavaScript**
```js
function copyList(items) {
  return [...items];
}
const nums = copyList([1, 2, 3]);
nums.push("five");                     // allowed — nothing knows it's a list of numbers
console.log(nums.map((n) => n * 2));   // [ 2, 4, 6, NaN ]
```

**TypeScript**
```ts
function copyList<T>(items: T[]): T[] {
  return [...items];
}
const nums = copyList([1, 2, 3]);         // number[]
const names = copyList(["Asha", "Ravi"]); // string[]
nums.push(4);
// nums.push("five");                     // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
console.log(nums.map((n) => n * 2), names); // [ 2, 4, 6, 8 ] [ 'Asha', 'Ravi' ]
```

**What changed:** `T[]` in → `T[]` out, so the copy is still a `number[]` and a wrong item is rejected instead of turning into `NaN` later.

## 3. Multiple type parameters

**JavaScript**
```js
function pair(key, value) {
  return [key, value];
}
const p = pair("age", 21);
console.log(p[1] + 1);             // 22
const q = pair(21, "age");         // arguments swapped by mistake
console.log(q[1] + 1);             // age1 — string concatenation, no error

function joinLists(left, right) {
  return [...left, ...right];
}
console.log(joinLists([1, 2], ["x", "y"]));  // [ 1, 2, 'x', 'y' ]
```

**TypeScript**
```ts
function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}
const p = pair("age", 21);         // [string, number]
console.log(p[1] + 1);             // 22
const q = pair(21, "age");         // [number, string]
// const total: number = q[1];     // ❌ Type 'string' is not assignable to type 'number'

function joinLists<T, U>(left: T[], right: U[]): (T | U)[] {
  return [...left, ...right];
}
const mixed = joinLists([1, 2], ["x", "y"]);  // (string | number)[]
console.log(mixed);                           // [ 1, 2, 'x', 'y' ]
```

**What changed:** each argument gets its own type parameter, and the return type (`[K, V]`, `(T | U)[]`) records exactly how they combine.

## 4. `T` only in the return type — pass it explicitly

**JavaScript**
```js
function parseJson(text) {
  return JSON.parse(text);
}
const user = parseJson('{"name":"Ravi","age":30}');
console.log(user.name.toUpperCase());  // RAVI

const broken = parseJson('{"nmae":"Ravi"}');   // typo in the data
try {
  broken.name.toUpperCase();
} catch (e) {
  console.log(e.message);  // Cannot read properties of undefined (reading 'toUpperCase')
}
```

**TypeScript**
```ts
function parseJson<T>(text: string): T {
  return JSON.parse(text) as T;          // trust me: no runtime check here!
}
interface User { name: string; age: number }
const user = parseJson<User>('{"name":"Ravi","age":30}');
console.log(user.name.toUpperCase());    // RAVI

const guess = parseJson('{}');           // nothing to infer T from → unknown
// guess.name;                           // ❌ 'guess' is of type 'unknown'
const broken = parseJson<User>('{"nmae":"Ravi"}');  // compiles — and crashes just like JS
```

**What changed:** `parseJson<User>(...)` gives a typed result, but it's only a promise — the runtime code is identical to JS, so bad data still crashes. (See [04-type-assertions-javascript-with-typescript.md](04-type-assertions-javascript-with-typescript.md).)

## 5. Generic arrow functions and default type parameters

**JavaScript**
```js
const firstItem = (arr) => arr[0];
function makeBox(value) {
  return { value };
}
console.log(firstItem(["a", "b"]), firstItem([]));  // a undefined
console.log(makeBox());                             // { value: undefined }
```

**TypeScript**
```ts
const firstItem = <T,>(arr: T[]): T | undefined => arr[0];
const f1 = firstItem(["a", "b"]);      // string | undefined
// f1.toUpperCase();                   // ❌ 'f1' is possibly 'undefined'

function makeBox<T = string>(value?: T): { value: T | undefined } {
  return { value };
}
const box = makeBox();                 // { value: string | undefined } — the default
// box.value = 5;                      // ❌ Type 'number' is not assignable to type 'string'
console.log(f1, box);                  // a { value: undefined }
```

**What changed:** arrow functions take `<T,>` before the parameters; `<T = string>` picks a type when nothing can be inferred. The JS is the same minus the angle brackets.

## 6. A preview of constraints

**JavaScript** — no way to say "must have `.length`", so you check at runtime (or don't)
```js
function lengthOf(x) {
  return x.length;
}
console.log(lengthOf("hello"), lengthOf([1, 2, 3]), lengthOf(10));  // 5 3 undefined

function safeLengthOf(x) {
  if (x == null || typeof x.length !== "number") {
    throw new TypeError("value has no length");
  }
  return x.length;
}
try {
  safeLengthOf(10);
} catch (e) {
  console.log(e.message);          // value has no length
}
```

**TypeScript**
```ts
function lengthOf<T extends { length: number }>(x: T): number {
  return x.length;
}
console.log(lengthOf("hello"), lengthOf([1, 2, 3]));  // 5 3
// lengthOf(10);                   // ❌ Argument of type 'number' is not assignable to parameter of type '{ length: number; }'

function noConstraint<T>(x: T) {
  // return x.length;              // ❌ Property 'length' does not exist on type 'T'
  return x;
}
```

**What changed:** the constraint replaces the runtime check — `lengthOf(10)` is rejected before running instead of silently returning `undefined`. Details in [03-generic-constraints-javascript-with-typescript.md](03-generic-constraints-javascript-with-typescript.md).

## 7. Closest JS equivalent — JSDoc `@template`

**JavaScript** — comments that VS Code (or `tsc --checkJs`) understands; Node ignores them
```js
// @ts-check
/**
 * @template T
 * @param {T[]} items
 * @returns {T[]}
 */
function copyList(items) {
  return [...items];
}
const nums = copyList([1, 2, 3]);  // editor shows: number[]
console.log(nums);                 // [ 1, 2, 3 ]
```

**TypeScript**
```ts
function copyList<T>(items: T[]): T[] {
  return [...items];
}
const nums = copyList([1, 2, 3]);  // number[]
console.log(nums);                 // [ 1, 2, 3 ]
```

**What changed:** the same generic, written as syntax instead of comments. JSDoc only warns in the editor if checking is turned on; TS always checks.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| one function for many types | plain function | `function f<T>(x: T): T` |
| keep the element type of a list | — (any item can be pushed) | `T[]` in → `T[]` out |
| two unrelated inputs | plain params | `<K, V>` → `[K, V]` |
| type of parsed data | hope it's right | `parseJson<User>()` — still unchecked at runtime |
| fallback type | — | `<T = string>` |
| "must have `.length`" | `typeof x.length === "number"` check | `T extends { length: number }` |
| generics without a compiler | JSDoc `@template T` | — |
