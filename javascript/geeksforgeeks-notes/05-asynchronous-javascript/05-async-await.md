# Async / Await

**Source:** https://www.geeksforgeeks.org/javascript/async-await-function-in-javascript/
**Date studied:** 2026-12-07

## Key points
- `async` / `await` is **syntax on top of Promises**. It doesn't replace them. Code reads top-to-bottom like sync code, and errors use normal `try...catch`.
- `async function f() {}`:
  - **always returns a Promise**. `return 42` becomes `Promise { 42 }`, and `throw err` becomes a rejected promise.
  - works for arrows, methods and class methods too: `const f = async () => {}`.
- `await somePromise`:
  - pauses **only the surrounding async function** until the promise settles. The rest of the program keeps running (see [event loop](04-event-loop.md)).
  - gives back the fulfilled **value**, or **throws** the rejection reason.
  - allowed only inside `async` functions and at the **top level of ES modules** (`.mjs` / `"type": "module"`) (my addition).
- Code **before** the first `await` runs synchronously when you call the function (my addition).

| Task | `.then` style | `async/await` style |
|---|---|---|
| get the value | `p.then(v => ...)` | `const v = await p` |
| handle errors | `.catch(err => ...)` | `try { ... } catch (err) { ... }` |
| cleanup | `.finally(...)` | `finally { ... }` |
| run in parallel | `Promise.all([...]).then(...)` | `await Promise.all([...])` |

- Sequential vs parallel: `await a(); await b();` runs one **after** the other. Start both first and then `await Promise.all([a(), b()])` when they don't depend on each other.
- Real `fetch` only **rejects on network failure**. A 404/500 still **resolves**, so check `res.ok` and throw yourself (my addition; the article's catch block misses this).
- TS-typed version of the same ideas: [../../../typescript/geeksforgeeks-notes/02-functions/07-async-functions.md](../../../typescript/geeksforgeeks-notes/02-functions/07-async-functions.md).

## Example
```js
// fake fetch: resolves after ms; URLs containing "missing" get a 404 (still RESOLVES, like real fetch)
const fakeFetch = (url, ms = 100) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const missing = url.includes("missing");
      resolve({
        ok: !missing,
        status: missing ? 404 : 200,
        json: async () => ({ url, name: "Asha" }),
      });
    }, ms));
const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const roundMs = (start) => Math.round((Date.now() - start) / 100) * 100;

// 1. async always returns a Promise
async function getNumber() {
  return 42;
}
console.log(getNumber());                    // (1) Promise { 42 }

// 2. await pauses only THIS function
async function demoOrder() {
  console.log("inside: before await");       // (3) sync, runs during the call
  const n = await getNumber();
  console.log("inside: after await", n);     // (5) later, as a microtask
}
console.log("before call");                  // (2)
demoOrder();
console.log("after call");                   // (4) BEFORE "after await"

// 3. errors: throw for bad HTTP status, catch with try/catch
async function loadUser(url) {
  const res = await fakeFetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  try {
    const user = await loadUser("/users/1");
    console.log("loaded:", user.name);       // loaded: Asha
    await loadUser("/users/missing");        // throws → jumps to catch
    console.log("never printed");
  } catch (err) {
    console.log("caught:", err.message);     // caught: HTTP 404 for /users/missing
  } finally {
    console.log("cleanup");                  // cleanup
  }

  // 4. sequential vs parallel
  let start = Date.now();
  await wait(200, "a");
  await wait(200, "b");
  console.log("sequential ~", roundMs(start), "ms");   // sequential ~ 400 ms

  start = Date.now();
  const [x, y] = await Promise.all([wait(200, "a"), wait(200, "b")]);
  console.log("parallel ~", roundMs(start), "ms", x, y); // parallel ~ 200 ms a b

  // 5. forEach does not wait for async callbacks; for...of does
  const viaForEach = [];
  [1, 2, 3].forEach(async (id) => {
    await wait(10);
    viaForEach.push(id);
  });
  console.log("forEach:", viaForEach);       // forEach: []  (callbacks still waiting)

  const viaForOf = [];
  for (const id of [1, 2, 3]) {
    await wait(10);
    viaForOf.push(id);
  }
  console.log("for...of:", viaForOf);        // for...of: [ 1, 2, 3 ]

  // 6. an async function that throws = a rejected promise
  const failing = async () => { throw new Error("nope"); };
  const p = failing();
  console.log(p instanceof Promise);         // true (no exception at the call site)
  await p.catch((err) => console.log("rejected with:", err.message)); // rejected with: nope

  // const bad = () => await getNumber();    // ❌ SyntaxError: await in a non-async function, so the whole file fails to parse
                                             //    (Node: "Unexpected reserved word" in .mjs, "Unexpected identifier" in .js)
}

main().then(() => console.log("main done"));

// Output order:
// Promise { 42 }
// before call
// inside: before await
// after call
// inside: after await 42
// loaded: Asha
// caught: HTTP 404 for /users/missing
// cleanup
// sequential ~ 400 ms
// parallel ~ 200 ms a b
// forEach: []
// for...of: [ 1, 2, 3 ]
// true
// rejected with: nope
// main done
```

## Common mistakes / gotchas
- Forgetting `await`: `const user = loadUser(url)` gives you a **Promise**, not the user. `user.name` is then `undefined`.
- `try { return loadUser(url); } catch {}` does **not** catch the rejection, because the promise is returned before it fails. Use `return await loadUser(url)` inside `try`.
- `await` in `forEach` / `map` doesn't do what it looks like. Use `for...of` (one at a time) or `await Promise.all(arr.map(async ...))` (all at once).
- Accidental waterfalls: awaiting unrelated calls one by one makes them take the **sum** of their times. Use `Promise.all` for independent work.
- Calling an async function without `await` or `.catch` (fire-and-forget) can cause an unhandled rejection if it fails.
- The article says async code "doesn't block the main thread". A heavy sync loop **inside** an async function still blocks. `await` only yields at the `await` points.

## My doubts / to revisit
- [ ] Top-level `await` in ES modules, and why it's not allowed in CommonJS
- [ ] Error handling patterns for many awaits: one big `try` vs per-call, or a `[err, data]` helper, see [../06-exception-handling/02-throw-and-try-catch.md](../06-exception-handling/02-throw-and-try-catch.md)
