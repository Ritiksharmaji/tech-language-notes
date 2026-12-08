# Async/Await with Promises — JavaScript vs TypeScript

> Companion to [08-async-await-with-promises.md](08-async-await-with-promises.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Promises, `async`/`await`, `try...catch` and `Promise.all` behave identically at runtime. TypeScript adds the **value type** `T` in `Promise<T>` and makes caught errors `unknown`.

| | JavaScript | TypeScript |
|---|---|---|
| Create a Promise | `new Promise((resolve, reject) => …)` | `new Promise<T>(…)` — `resolve` only accepts `T` |
| No type parameter | — | `Promise<unknown>` — must narrow before use |
| `await` result | untyped | `T` |
| `catch (err)` | `err` is whatever was thrown | `err: unknown` (with `strict`) — check `instanceof Error` |
| `Promise.all([a, b])` | array | typed tuple `[A, B]` |
| `Promise.allSettled` | check `status` by convention | must check `status` before `.value` / `.reason` |
| Missing `await` in `try`, `await` in `forEach` | runtime bugs | **same bugs** — TS doesn't catch them |

> Timers below are shortened (0.1 s) so the examples finish quickly.

## 1. The three states

**JavaScript**
```js
const pending = new Promise(() => {});
const fulfilled = Promise.resolve(42);
const rejected = Promise.reject("nope");
rejected.catch(() => {});        // handled, so Node doesn't complain
console.log(pending);            // Promise { <pending> }
console.log(fulfilled);          // Promise { 42 }
console.log(rejected);           // Promise { <rejected> 'nope' }
```

**TypeScript**
```ts
const pending: Promise<never> = new Promise(() => {});
const fulfilled: Promise<number> = Promise.resolve(42);
const rejected: Promise<never> = Promise.reject("nope");   // reason is not typed
rejected.catch(() => {});
console.log(pending);            // Promise { <pending> }
console.log(fulfilled);          // Promise { 42 }
console.log(rejected);           // Promise { <rejected> 'nope' }
// const wrong: Promise<string> = Promise.resolve(42); // ❌ Type 'Promise<number>' is not assignable to type 'Promise<string>'.
```

**What changed:** states are a runtime thing (same in both); TS only tracks the **fulfilled value type** — the rejection reason is never typed.

## 2. Creating a typed Promise — `new Promise<T>`

**JavaScript**
```js
function fetchData() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(404), 100);   // meant to resolve a string
  });
}
fetchData().then((data) => {
  try {
    console.log(data.toUpperCase());
  } catch (e) {
    console.log(e.message);                // data.toUpperCase is not a function
  }
});
```

**TypeScript**
```ts
function fetchData(): Promise<string> {
  return new Promise<string>((resolve) => {
    // setTimeout(() => resolve(404), 100); // ❌ Argument of type 'number' is not assignable to parameter of type 'string | PromiseLike<string>'.
    setTimeout(() => resolve("Data loaded"), 100);
  });
}
fetchData().then((data) => console.log(data.toUpperCase())); // DATA LOADED

const untyped = new Promise((resolve) => resolve("hi"));     // Promise<unknown>
// untyped.then((v) => v.toUpperCase());  // ❌ 'v' is of type 'unknown'.
untyped.then((v) => console.log(typeof v === "string" ? v.length : 0)); // 2
```

**What changed:** `<T>` restricts what `resolve` accepts and types the value you get later; leaving it out gives `unknown`.

## 3. The recipe — return a Promise, `await` it, wrap in `try...catch`

**JavaScript**
```js
function fetchData() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Data loaded"), 100);
  });
}
async function showData() {
  try {
    const data = await fetchData();
    console.log(data);                 // after ~0.1s: Data loaded
  } catch (error) {
    console.error("Failed:", error);
  }
}
showData();
```

**TypeScript**
```ts
function fetchData(): Promise<string> {
  return new Promise<string>((resolve) => {
    setTimeout(() => resolve("Data loaded"), 100);
  });
}
async function showData(): Promise<void> {
  try {
    const data = await fetchData();    // data: string
    console.log(data);                 // after ~0.1s: Data loaded
    // const n: number = data;         // ❌ Type 'string' is not assignable to type 'number'.
  } catch (error) {
    console.error("Failed:", error);
  }
}
showData();
```

**What changed:** same three steps; the awaited value now has a type.

## 4. A Promise that can fail — `catch (err)` is `unknown`

**JavaScript**
```js
function divide(a, b) {
  return new Promise((resolve, reject) => {
    if (b === 0) reject("Cannot divide by zero");   // rejected with a plain string
    else resolve(a / b);
  });
}
async function run() {
  try {
    console.log(await divide(10, 2));   // 5
    console.log(await divide(1, 0));    // throws → goes to catch
  } catch (err) {
    console.log(err.message);           // undefined — a string has no .message
  } finally {
    console.log("done");                // done
  }
}
run();
```

**TypeScript**
```ts
function divide(a: number, b: number): Promise<number> {
  return new Promise((resolve, reject) => {
    if (b === 0) reject(new Error("Cannot divide by zero"));
    else resolve(a / b);
  });
}
async function run(): Promise<void> {
  try {
    console.log(await divide(10, 2));   // 5
    console.log(await divide(1, 0));    // throws → goes to catch
  } catch (err) {
    // console.log(err.message);        // ❌ 'err' is of type 'unknown'.
    if (err instanceof Error) console.log(err.message); // Cannot divide by zero
  } finally {
    console.log("done");                // done
  }
}
run();
```

**What changed:** anything can be thrown or rejected, so TS types `err` as `unknown` and makes you check it.

## 5. `try...catch` only catches what you `await`

**JavaScript**
```js
const failing = () => Promise.reject(new Error("boom"));

async function noAwait() {
  try {
    return failing();                 // returned, not awaited → skips this catch
  } catch {
    return "caught inside";
  }
}
async function withAwait() {
  try {
    return await failing();
  } catch {
    return "caught inside";
  }
}
withAwait().then((v) => console.log(v));                    // caught inside
noAwait().catch((e) => console.log("escaped:", e.message)); // escaped: boom
```

**TypeScript**
```ts
const failing = (): Promise<string> => Promise.reject(new Error("boom"));

async function noAwait(): Promise<string> {
  try {
    return failing();                 // compiles fine — TS does not warn
  } catch {
    return "caught inside";
  }
}
async function withAwait(): Promise<string> {
  try {
    return await failing();
  } catch {
    return "caught inside";
  }
}
withAwait().then((v) => console.log(v));                    // caught inside
noAwait().catch((e) => console.log("escaped:", e.message)); // escaped: boom
```

**What changed:** nothing — this is a runtime rule TS doesn't check. Use `return await` inside `try`.

## 6. Don't `await` inside `forEach`

**JavaScript**
```js
const wait = (ms, v) => new Promise((res) => setTimeout(() => res(v), ms));
async function main() {
  const out = [];
  [1, 2].forEach(async (n) => out.push(await wait(50, n)));
  console.log(out);                        // [] — forEach didn't wait
  for (const n of [1, 2]) out.push(await wait(50, n));
  console.log(out);                        // [ 1, 2, 1, 2 ]
}
main();
```

**TypeScript**
```ts
const wait = <T>(ms: number, v: T): Promise<T> => new Promise((res) => setTimeout(() => res(v), ms));
async function main(): Promise<void> {
  const out: number[] = [];
  [1, 2].forEach(async (n) => out.push(await wait(50, n)));   // compiles — same bug
  console.log(out);                        // []
  for (const n of [1, 2]) out.push(await wait(50, n));
  console.log(out);                        // [ 1, 2, 1, 2 ]
}
main();
```

**What changed:** nothing — the async callback's Promise is ignored by `forEach` in both. Use `for...of` or `Promise.all(arr.map(...))`.

## 7. Running promises together — `all`, `allSettled`, `race`, `any`

**JavaScript**
```js
const wait = (ms, v) => new Promise((res) => setTimeout(() => res(v), ms));
const divide = (a, b) => (b === 0 ? Promise.reject(new Error("Cannot divide by zero")) : Promise.resolve(a / b));

async function parallel() {
  const [c, d] = await Promise.all([wait(100, "C"), wait(100, 4)]);
  console.log(c, d);                           // C 4
  const results = await Promise.allSettled([divide(4, 2), divide(1, 0)]);
  results.forEach((r) => console.log(r.value)); // 2, then undefined — forgot to check status
  console.log(await Promise.race([wait(50, "fast"), wait(100, "slow")])); // fast
  console.log(await Promise.any([divide(1, 0), divide(9, 3)]));           // 3
}
parallel();
```

**TypeScript**
```ts
const wait = <T>(ms: number, v: T): Promise<T> => new Promise((res) => setTimeout(() => res(v), ms));
const divide = (a: number, b: number): Promise<number> =>
  b === 0 ? Promise.reject(new Error("Cannot divide by zero")) : Promise.resolve(a / b);

async function parallel(): Promise<void> {
  const [c, d] = await Promise.all([wait(100, "C"), wait(100, 4)]); // c: string, d: number
  console.log(c.toLowerCase(), d.toFixed(1));                      // c 4.0
  const results = await Promise.allSettled([divide(4, 2), divide(1, 0)]);
  // results.forEach((r) => console.log(r.value)); // ❌ Property 'value' does not exist on type 'PromiseSettledResult<number>'.
  results.forEach((r) =>
    console.log(r.status === "fulfilled" ? r.value : r.reason.message) // 2, then Cannot divide by zero
  );
  console.log(await Promise.race([wait(50, "fast"), wait(100, "slow")])); // fast
  console.log(await Promise.any([divide(1, 0), divide(9, 3)]));           // 3
}
parallel();
```

**What changed:** `Promise.all` gives a tuple with a type per position, and `allSettled` results must be narrowed by `status` before reading `value` (`reason` stays `any`).

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Promise value | anything | `Promise<T>` |
| `new Promise` without `<T>` | — | `Promise<unknown>` |
| Wrong value to `resolve` | resolves anyway | compile error |
| Caught error | any value, `.message` may be `undefined` | `unknown` → `instanceof Error` first |
| `return` without `await` in `try` | skips the catch | same — not checked |
| `await` in `forEach` | doesn't wait | same — not checked |
| `Promise.all` | array | typed tuple |
| `Promise.allSettled` | read `.value` and hope | narrow on `status` first |
