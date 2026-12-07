# Promises

**Source:** https://www.geeksforgeeks.org/javascript/javascript-promise/
**Date studied:** 2026-12-07

## Key points
- A **Promise** is an object that stands for a value you **don't have yet**: an IOU for the result of an async task.
- Three states. Once it leaves `pending` it is **settled** and never changes again:

| State | How it gets there | Handled by |
|---|---|---|
| `pending` | just created, still working | — |
| `fulfilled` | `resolve(value)` was called | `.then(onFulfilled)` |
| `rejected` | `reject(error)` was called, or the executor threw | `.catch(onRejected)` / `.then(_, onRejected)` |

- Create: `new Promise((resolve, reject) => { ... })`. The function you pass (the **executor**) runs **immediately and synchronously**. `resolve` / `reject` are just parameter names.
- Consume:

| Method | Runs when | Returns |
|---|---|---|
| `.then(fn)` | fulfilled | a **new** promise for `fn`'s return value |
| `.catch(fn)` | rejected (anywhere earlier in the chain) | a new promise, so the chain can carry on |
| `.finally(fn)` | either way; `fn` gets no argument | a new promise that passes the original result through |

- **Chaining** (my addition, the article skips the "why"): every `.then` returns a new promise.
  - If the callback returns a **plain value**, the next `.then` receives it.
  - If it returns a **promise**, the chain **waits** for that promise and passes on its result.
  - If it **throws**, the chain jumps to the next `.catch`.
- Shortcuts: `Promise.resolve(v)` makes an already-fulfilled promise and `Promise.reject(err)` an already-rejected one. Handy in tests and for mixing sync values into a chain.
- Combinators for running several promises together:

| Helper | Fulfills with | Rejects when |
|---|---|---|
| `Promise.all([...])` | array of all values, **in input order** | the **first** one rejects (fail fast) |
| `Promise.allSettled([...])` | array of `{ status, value / reason }` | never |
| `Promise.race([...])` | whichever settles first, success or failure | that first one rejected |
| `Promise.any([...])` | first **success** | all reject, with an `AggregateError` |

- Timeout pattern: `Promise.race([work, timer])`. Clear the timer afterwards so it doesn't keep running (my addition; the article leaves it running).
- Same table in the TS notes: [../../../typescript/geeksforgeeks-notes/02-functions/08-async-await-with-promises.md](../../../typescript/geeksforgeeks-notes/02-functions/08-async-await-with-promises.md).

## Example
```js
// helper: settles after `ms` with `value`, or rejects when fail = true
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

// 1. creating + consuming
function checkEven(n) {
  return new Promise((resolve, reject) => {
    if (n % 2 === 0) resolve(`${n} is even`);
    else reject(new Error(`${n} is odd`));
  });
}

function basics() {
  const p = checkEven(4);
  console.log(p);                                         // Promise { '4 is even' }  (already fulfilled)
  return p
    .then((msg) => console.log(msg))                      // 4 is even
    .then(() => checkEven(7))                             // returns a promise → chain waits for it
    .then(() => console.log("never printed"))             // skipped: that promise rejected
    .catch((err) => console.log("caught:", err.message))  // caught: 7 is odd
    .finally(() => console.log("basics done"));           // basics done
}

// 2. chaining: each .then returns a NEW promise
function chaining() {
  return wait(100, 2)
    .then((n) => n * 10)                                  // plain value → 20
    .then((n) => wait(100, n + 1))                        // promise → unwrapped to 21
    .then((n) => console.log("chain result:", n));        // chain result: 21
}

// 3. combinators
function combinators() {
  return Promise.all([wait(200, "A"), wait(100, "B")])
    .then((values) => console.log("all:", values))        // all: [ 'A', 'B' ]  (input order, not finish order)
    .then(() => Promise.allSettled([wait(50, "ok"), wait(50, "boom", true)]))
    .then((results) => console.log("allSettled:", results.map((r) => r.status))) // allSettled: [ 'fulfilled', 'rejected' ]
    .then(() => Promise.race([wait(300, "slow"), wait(50, "fast")]))
    .then((winner) => console.log("race:", winner))       // race: fast
    .then(() => Promise.any([wait(50, "x", true), wait(100, "y")]))
    .then((first) => console.log("any:", first))          // any: y  (the rejection is ignored)
    .then(() => Promise.all([wait(100, "fine"), wait(10, "one failed", true)]))
    .catch((err) => console.log("all rejected:", err.message)); // all rejected: one failed
}

// 4. timeout with race, clearing the losing timer (my addition)
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
function timeouts() {
  return withTimeout(wait(50, "quick"), 200)
    .then((v) => console.log("timeout ok:", v))           // timeout ok: quick
    .then(() => withTimeout(wait(300, "slow"), 100))
    .catch((err) => console.log("timeout:", err.message)); // timeout: timed out after 100ms
}

// new Promise();   // ❌ TypeError: Promise resolver undefined is not a function

// run the demos one after another: this line is itself a promise chain
basics()
  .then(chaining)
  .then(combinators)
  .then(timeouts)
  .then(() => console.log("all demos done"));

// Output order:
// Promise { '4 is even' }
// 4 is even
// caught: 7 is odd
// basics done
// chain result: 21
// all: [ 'A', 'B' ]
// allSettled: [ 'fulfilled', 'rejected' ]
// race: fast
// any: y
// all rejected: one failed
// timeout ok: quick
// timeout: timed out after 100ms
// all demos done
```

## Common mistakes / gotchas
- **Forgetting to `return`** inside `.then`: `.then(() => { checkEven(7); })` doesn't wait, and its rejection escapes the chain. Return the promise, or use an arrow with no braces.
- **Nesting** `.then` inside `.then` rebuilds callback hell. Return the inner promise and keep the chain **flat**.
- A rejection with no `.catch` anywhere is an **unhandled rejection**. Node (v15+) crashes the process on it, and browsers log it to the console (my addition).
- Wrapping something that is **already** a promise in `new Promise(...)` (the "explicit construction anti-pattern") adds code and often loses errors. Just return the existing promise.
- `resolve` / `reject` don't stop the executor. Code after `resolve(x)` still runs, so write `return resolve(x)` if you need to stop. Only the **first** call to either one counts.
- Article bug: its `Promise.race` snippet has a `;` before `.catch`, which breaks the chain. Its callback-wrapping example also ignores the `err` argument, so failures turn into "successful" results.

## My doubts / to revisit
- [ ] Why `.then` callbacks always run *after* the current code, even on an already-resolved promise, see [04-event-loop.md](04-event-loop.md)
- [ ] `AbortController` for cancelling real work, not just ignoring it after a timeout
