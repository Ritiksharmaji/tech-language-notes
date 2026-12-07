# Async Functions in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/how-to-type-an-async-function-in-typescript/
**Date studied:** 2026-12-07

## Key points
- An **async function** does work that finishes later (API calls, file I/O, timers) and **always returns a `Promise`**.
- Terms:
  - **Promise** — a placeholder for a value that will arrive later (or an error).
  - **`async`** — marks the function; its return value is automatically wrapped in a Promise.
  - **`await`** — pauses *this function* until a Promise settles, then gives you the value.
- Return type is written as **`Promise<T>`**, where `T` is what you `return`:

| You `return` | Declared return type |
|---|---|
| a `string` | `Promise<string>` |
| a `number` | `Promise<number>` |
| nothing | `Promise<void>` |

- `await` does **not** block the whole program — other code keeps running while this function waits.
- Get the result either with `await` (inside another async function) or with `.then()`.

## Example
```ts
// returns a plain value → wrapped in Promise<string>
async function getMessage(): Promise<string> {
  return "Hello from async";
}
console.log(getMessage());               // Promise { 'Hello from async' }
getMessage().then((msg) => console.log(msg)); // Hello from async

// a reusable delay helper
const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function greetLater(name: string): Promise<string> {
  await wait(1000);                      // pauses ~1s, program keeps running
  return `Hi ${name}, after 1 second`;
}
greetLater("Asha")
  .then((text) => console.log(text))
  .catch((err) => console.error(err));

// typed params + Promise<number>
async function calc(base: number, word: string): Promise<number> {
  return base + word.length;
}

async function main(): Promise<void> {
  const result = await calc(4, "hello"); // result: number (not Promise<number>)
  console.log(result);                   // 9
}
main();

// async arrow function
const loadUser = async (id: number): Promise<{ id: number; name: string }> => {
  await wait(200);
  return { id, name: "Ravi" };
};
```

## Common mistakes / gotchas
- Return type must be `Promise<T>`, not `T` — `async function f(): string` ❌ "The return type of an async function must be the global Promise<T> type."
- **Forgetting `await`** gives you a Promise, not the value:
  ```ts
  // const r = calc(4, "hi"); r + 1; // ❌ r is Promise<number>
  ```
- `await` only works inside an `async` function (or at the top level of an ES module).
- An unawaited Promise that rejects becomes an "unhandled rejection" — always `await` it or add `.catch()`.
- Awaiting things one after another when they don't depend on each other is slow — run them together with `Promise.all` (see [08](08-async-await-with-promises.md)).

## My doubts / to revisit
- [ ] `Awaited<T>` utility type
- [ ] Top-level `await` and `"module"` settings in tsconfig
