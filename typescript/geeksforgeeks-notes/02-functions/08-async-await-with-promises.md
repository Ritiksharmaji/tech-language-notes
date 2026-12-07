# Async/Await with Promises in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/how-to-use-async-await-with-a-promise-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A **Promise** is always in one of three states:

| State | Meaning |
|-------|---------|
| **pending** | still working |
| **fulfilled** | finished with a value (`resolve(value)`) |
| **rejected** | failed with an error (`reject(error)`) |

- Create one with a typed constructor:
  ```ts
  new Promise<T>((resolve, reject) => { /* ... */ });
  ```
  `T` is the type of the value passed to `resolve`.
- Why async/await over `.then()` chains: code reads top-to-bottom, errors are handled with normal `try...catch`, and there's no callback nesting.
- 3-step recipe:
  1. Have a function that **returns a Promise**.
  2. In an `async` function, **`await`** it to get the value.
  3. Wrap the `await` in **`try...catch`** to handle rejection.

## Example
```ts
// 1. a function that returns a Promise
function fetchData(): Promise<string> {
  return new Promise<string>((resolve) => {
    setTimeout(() => resolve("Data loaded"), 2000);
  });
}

// 2 + 3. await it inside try/catch
async function showData(): Promise<void> {
  try {
    const data = await fetchData();   // data: string
    console.log(data);                // after ~2s: Data loaded
  } catch (error) {
    console.error("Failed:", error);
  }
}
showData();

// a Promise that can fail
function divide(a: number, b: number): Promise<number> {
  return new Promise((resolve, reject) => {
    if (b === 0) reject(new Error("Cannot divide by zero"));
    else resolve(a / b);
  });
}

async function run(): Promise<void> {
  try {
    console.log(await divide(10, 2)); // 5
    console.log(await divide(1, 0));  // throws → goes to catch
  } catch (err) {
    if (err instanceof Error) console.error(err.message); // Cannot divide by zero
  } finally {
    console.log("done");
  }
}
run();

// --- my additions: running promises together ---
const wait = (ms: number, v: string) =>
  new Promise<string>((res) => setTimeout(() => res(v), ms));

async function parallel(): Promise<void> {
  // sequential: ~2s total
  const a = await wait(1000, "A");
  const b = await wait(1000, "B");

  // parallel: ~1s total — result is a typed tuple [string, string]
  const [c, d] = await Promise.all([wait(1000, "C"), wait(1000, "D")]);

  // don't fail everything if one rejects
  const results = await Promise.allSettled([divide(4, 2), divide(1, 0)]);
  results.forEach((r) =>
    console.log(r.status === "fulfilled" ? r.value : r.reason.message)
  );
  console.log(a, b, c, d);
}
parallel();
```

## Common mistakes / gotchas
- In `catch (err)`, `err` is typed **`unknown`** (with `strict`) — check `err instanceof Error` before using `err.message`.
- `new Promise((resolve) => ...)` without `<T>` infers `Promise<unknown>` — add the type parameter or a return type.
- `try...catch` only catches a rejection if you **`await`** inside the `try`. `return fetchData()` without `await` skips your catch.
- Don't `await` inside a `forEach` — it won't wait. Use `for...of` (sequential) or `Promise.all(arr.map(...))` (parallel).
- `Promise.all` rejects as soon as **one** promise fails; use `Promise.allSettled` when you want every result.

| Helper | Resolves when | Rejects when |
|--------|---------------|--------------|
| `Promise.all` | all succeed | any one fails |
| `Promise.allSettled` | all finish | never |
| `Promise.race` | first one settles | first one settles with error |
| `Promise.any` | first one succeeds | all fail |

## My doubts / to revisit
- [ ] Typing `fetch()` responses: `const user = (await res.json()) as User` and validating them
- [ ] Error handling with the `Either` type (GfG "Testing & Error Handling" article)
