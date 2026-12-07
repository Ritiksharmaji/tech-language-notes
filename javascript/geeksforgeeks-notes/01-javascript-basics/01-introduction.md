# Introduction to JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/introduction-to-javascript/
**Date studied:** 2026-12-07

## Key points
- JavaScript (JS) is a **dynamically typed** language: a variable has no fixed type, the **value** carries the type and it's checked at runtime.
- It started as the language of the browser (interactive pages) but now runs on servers too, mainly through **Node.js**.
- Execution model: **single-threaded** (one call stack), but it handles slow work (timers, network, files) **asynchronously** so nothing freezes.
- Modern engines (V8, SpiderMonkey, JavaScriptCore) don't just interpret line by line — they **JIT-compile** hot code to machine code (my addition — the article only says "compiled and interpreted").
- Two ways to run your first program:
  1. **Browser** — put code in a `<script>` tag (or a `.js` file linked from HTML) and open DevTools → Console.
  2. **Node.js** — save it as `index.js` and run `node index.js` in a terminal.
- `console.log()` prints to the console in both places.

### Where JS runs

| | Client side (browser) | Server side (Node.js, Deno, Bun) |
|---|---|---|
| Typical job | Change the page (DOM), react to clicks/keys, call APIs | Talk to databases & files, serve HTTP responses |
| Extra globals | `window`, `document`, `fetch`, `localStorage` | `process`, `fs`, `http` modules, `fetch` (Node 18+) |
| Popular tools | React, Angular, Vue | Express, Fastify, NestJS |

- Using JS on both sides = **full-stack JavaScript**.

### Features worth remembering
- **Event-driven** — code reacts to events (click, keypress, request arrived).
- **Async-friendly** — callbacks, Promises, `async/await`.
- **Multi-paradigm** — you can write:
  - **imperative** code: tell the computer *how*, step by step (loops, mutating variables);
  - **declarative** code: describe *what* you want (`map`, `filter`, `reduce`).
- **Huge ecosystem** — npm has packages for almost everything.

### JS vs the standard (my addition)
- The language spec is **ECMAScript** (ES). "ES6"/ES2015 was the big update (`let`, `const`, arrow functions, classes, modules); since then there's a new edition every year (ES2023, ES2024…).
- Java and JavaScript are **unrelated** languages — the name was marketing.

## Example
```js
// Save as hello.js and run:  node hello.js

console.log("Hello, World!"); // Hello, World!

// dynamic typing: the same variable can hold different types
let data = 42;
console.log(typeof data); // number
data = "forty-two";
console.log(typeof data); // string

// imperative style: say HOW (step by step)
const marks = [72, 45, 90, 38];
const passedLoop = [];
for (let i = 0; i < marks.length; i++) {
  if (marks[i] >= 50) passedLoop.push(marks[i]);
}
console.log(passedLoop); // [ 72, 90 ]

// declarative style: say WHAT you want
const passed = marks.filter((m) => m >= 50);
console.log(passed); // [ 72, 90 ]

// browser-only globals don't exist in Node
console.log(typeof document); // undefined
// document.title = "Hi";     // ❌ ReferenceError: document is not defined (works only in a browser)

// single-threaded + async: the timer callback waits until the current code finishes
console.log("1. start");
setTimeout(() => console.log("3. timer done"), 0);
console.log("2. end");
// 1. start
// 2. end
// 3. timer done
```

## Common mistakes / gotchas
- **"Java" ≠ "JavaScript"** — different syntax, different runtime, different everything.
- **Dynamic typing isn't "no types"** — values still have types; JS just converts between them silently (`"5" * 2` → `10`), which causes bugs. See [`03-operators.md`](03-operators.md) for `==` vs `===`.
- **Browser vs Node globals** — `document`, `window`, `alert` don't exist in Node; `process`, `require` don't exist in the browser.
- **`setTimeout(fn, 0)` isn't "run now"** — it runs *after* all the current synchronous code (see the example).
- The article calls arrow functions an example of declarative code — that's not really right. An arrow function is just shorter syntax; declarative vs imperative depends on *how* you write the logic (`filter` vs a manual loop), not on the function syntax.
- The article lists **AngularJS** — that's the old 1.x version, end-of-life since Jan 2022. Today it's just **Angular** (a full framework, not a library).

## My doubts / to revisit
- [ ] How the event loop actually works (call stack, task queue, microtasks) — revisit in `05-asynchronous-javascript`
- [ ] `<script>` placement in HTML: `defer` vs `async` vs `type="module"` — revisit in `07-dom`
