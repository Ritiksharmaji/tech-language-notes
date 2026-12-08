# Async Functions — JavaScript vs TypeScript

> Companion to [07-async-functions.md](07-async-functions.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

`async` / `await` and Promises are JavaScript (ES2017) — they run exactly the same in both. TypeScript adds the **`Promise<T>`** return type, so it knows what each `await` gives you.

| | JavaScript | TypeScript |
|---|---|---|
| Declare | `async function f() {}` | `async function f(): Promise<string> {}` |
| Return type | always a Promise, of anything | `Promise<T>` — `T` checked against `return` |
| Result of `await` | whatever arrives | typed `T` |
| Forgot `await` | `"[object Promise]1"`, `undefined` fields | compile error when used as a value |
| `await` outside `async` | `SyntaxError` | compile error |
| Unhandled rejection | warning / crash at runtime | **not** caught by TS (use a linter) |

> Timers below are shortened (0.1 s) so the examples finish quickly.

## 1. An async function always returns a Promise

**JavaScript**
```js
async function getMessage() {
  return "Hello from async";
}
console.log(getMessage());                     // Promise { 'Hello from async' }
getMessage().then((msg) => console.log(msg));  // Hello from async
```

**TypeScript**
```ts
async function getMessage(): Promise<string> {
  return "Hello from async";
}
console.log(getMessage());                     // Promise { 'Hello from async' }
getMessage().then((msg) => console.log(msg));  // Hello from async  — msg: string
// async function bad(): string { return "x"; } // ❌ The return type of an async function or method must be the global Promise<T> type. Did you mean to write 'Promise<string>'?
// async function wrong(): Promise<number> { return "x"; } // ❌ Type 'string' is not assignable to type 'number'.
```

**What changed:** the return type is written `Promise<T>`, and `T` is checked against what you `return`.

## 2. `await` pauses only this function

**JavaScript**
```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function greetLater(name) {
  await wait(100);                    // pauses greetLater, not the program
  return `Hi ${name}, after 0.1 second`;
}
greetLater("Asha")
  .then((text) => console.log(text))  // printed second
  .catch((err) => console.error(err));
console.log("program keeps running"); // printed first
```

**TypeScript**
```ts
const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function greetLater(name: string): Promise<string> {
  await wait(100);
  return `Hi ${name}, after 0.1 second`;
}
greetLater("Asha")
  .then((text) => console.log(text))  // printed second — text: string
  .catch((err) => console.error(err));
console.log("program keeps running"); // printed first
// wait("100");                       // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** identical runtime order; TS adds `Promise<void>` for "finishes later with no value" and types the `.then` value.

## 3. Typed parameters + `Promise<number>`

**JavaScript**
```js
async function calc(base, word) {
  return base + word.length;
}
async function main() {
  console.log(await calc(4, "hello"));  // 9
  console.log(await calc(4, 5));        // NaN — 5 has no .length
}
main();
```

**TypeScript**
```ts
async function calc(base: number, word: string): Promise<number> {
  return base + word.length;
}
async function main(): Promise<void> {
  const result = await calc(4, "hello"); // result: number (not Promise<number>)
  console.log(result);                   // 9
  // await calc(4, 5);                   // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
}
main();
```

**What changed:** `await` on a `Promise<number>` gives a `number`; arguments are checked like any function.

## 4. Forgetting `await`

**JavaScript**
```js
async function calc(base, word) {
  return base + word.length;
}
async function main() {
  const r = calc(4, "hi");     // forgot await → r is a Promise
  console.log(r + 1);          // [object Promise]1
  const user = Promise.resolve({ name: "Ravi" });
  console.log(user.name);      // undefined
}
main();
```

**TypeScript**
```ts
async function calc(base: number, word: string): Promise<number> {
  return base + word.length;
}
async function main(): Promise<void> {
  const r = calc(4, "hi");     // r: Promise<number>
  // console.log(r + 1);       // ❌ Operator '+' cannot be applied to types 'Promise<number>' and '1'.
  console.log((await r) + 1);  // 7
  const user = Promise.resolve({ name: "Ravi" });
  // console.log(user.name);   // ❌ Property 'name' does not exist on type 'Promise<{ name: string; }>'.
  console.log((await user).name); // Ravi
}
main();
```

**What changed:** a missing `await` is visible in the type (`Promise<number>` vs `number`), so using it as the value is an error.

## 5. `await` only inside `async`

**JavaScript**
```js
try {
  eval("function load() { await Promise.resolve(1); }");
} catch (e) {
  console.log(e.name);   // SyntaxError
}
```

**TypeScript**
```ts
// function load() { await Promise.resolve(1); } // ❌ 'await' expressions are only allowed within async functions and at the top levels of modules.
async function load(): Promise<number> {
  return await Promise.resolve(1);
}
load().then((n) => console.log(n));              // 1
```

**What changed:** the same rule, reported by the compiler instead of when the file is parsed. (Top-level `await` works in ES modules in both.)

## 6. Async arrow functions

**JavaScript**
```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const loadUser = async (id) => {
  await wait(100);
  return { id, name: "Ravi" };
};
loadUser(1).then((u) => console.log(u.nme));   // undefined — typo
```

**TypeScript**
```ts
const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const loadUser = async (id: number): Promise<{ id: number; name: string }> => {
  await wait(100);
  return { id, name: "Ravi" };
};
loadUser(1).then((u) => console.log(u.name));  // Ravi
// loadUser(1).then((u) => u.nme);             // ❌ Property 'nme' does not exist on type '{ id: number; name: string; }'. Did you mean 'name'?
```

**What changed:** `async` goes before the parameter list; the resolved object's shape is known, so typos are caught.

## 7. Unhandled rejections

**JavaScript**
```js
async function failLater() {
  throw new Error("network down");
}
failLater().catch((err) => console.log("caught:", err.message)); // caught: network down
```

**TypeScript**
```ts
async function failLater(): Promise<never> {
  throw new Error("network down");
}
failLater().catch((err) => console.log("caught:", err.message)); // caught: network down
// failLater();   // compiles fine — TS does NOT warn about a missing .catch()
```

**What changed:** nothing — TS doesn't track whether a Promise is handled. Always `await` it or add `.catch()` (the ESLint rule `@typescript-eslint/no-floating-promises` can enforce this). `err` in `.catch` is `any`.

## 8. Sequential vs parallel awaits

**JavaScript**
```js
const wait = (ms, v) => new Promise((res) => setTimeout(() => res(v), ms));
async function main() {
  let t = Date.now();
  await wait(100, "a");
  await wait(100, "b");                      // waits for the first one first
  console.log(Date.now() - t >= 200);        // true — ~0.2s
  t = Date.now();
  const [x, y] = await Promise.all([wait(100, "a"), wait(100, "b")]);
  console.log(x, y, Date.now() - t < 200);   // a b true — ~0.1s
}
main();
```

**TypeScript**
```ts
const wait = <T>(ms: number, v: T): Promise<T> => new Promise((res) => setTimeout(() => res(v), ms));
async function main(): Promise<void> {
  const t = Date.now();
  const [x, y] = await Promise.all([wait(100, "a"), wait(100, 2)]); // x: string, y: number
  console.log(x, y.toFixed(1), Date.now() - t < 200);               // a 2.0 true
}
main();
```

**What changed:** same speed rules; TS types the `Promise.all` result as a tuple, one type per position. More in [08](08-async-await-with-promises-javascript-with-typescript.md).

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Declaring | `async function f()` | `async function f(): Promise<T>` |
| `async function f(): string` | — | compile error |
| `await` result | untyped | `T` |
| Forgot `await` | `[object Promise]` / `undefined` | compile error on use |
| `await` in a normal function | `SyntaxError` | compile error |
| Missing `.catch()` | runtime unhandled rejection | still not caught — use ESLint |
| `Promise.all` | array of values | typed tuple |
