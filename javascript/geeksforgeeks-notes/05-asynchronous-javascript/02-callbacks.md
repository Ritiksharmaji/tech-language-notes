# Callbacks

**Source:** https://www.geeksforgeeks.org/javascript/javascript-callbacks/
**Date studied:** 2026-12-07

## Key points
- A **callback** is a function you pass **into** another function, which calls it at the right moment. Functions are values in JS, so they can be passed around like numbers or strings.
- A function that takes (or returns) a function is a **higher-order function**.
- Callbacks are either **sync** or **async**:

| Kind | When it runs | Examples |
|---|---|---|
| Synchronous | right now, before the outer function returns | `arr.map(fn)`, `arr.filter(fn)`, `arr.sort(fn)` |
| Asynchronous | later, after something finishes or happens | `setTimeout(fn)`, `addEventListener("click", fn)`, old Node APIs like `fs.readFile(path, fn)` |

- Common uses: **passing behaviour** in (`calc(a, b, add)`), **events** (click handlers), and **async results** (timers, I/O).
- **Error-first callbacks** (Node convention): `callback(err, result)`. On failure the first argument is an `Error`. On success it is `null` and the data comes second. Always check `err` first.
- **Callback hell** ("pyramid of doom") happens when each step needs the previous step's result, so callbacks nest deeper and deeper. Each level also has to handle errors on its own.
- Fix: wrap the callback API in a [Promise](03-promises.md) and use `.then()` or [`async/await`](05-async-await.md). Node ships `util.promisify` for this (my addition).
- Callbacks are still the right tool for **events** and **array methods**. Most modern I/O APIs (`fetch`, `fs/promises`) return Promises instead (my addition).

## Example
```js
// 1. a callback is just a function passed to another function
function greet(name, done) {
  console.log(`Hello, ${name}`);
  done();
}
greet("Asha", () => console.log("greet finished"));
// Hello, Asha
// greet finished

// 2. passing behaviour in (higher-order function)
function calc(a, b, operation) {
  return operation(a, b);
}
console.log(calc(4, 5, (x, y) => x + y)); // 9
console.log(calc(4, 5, (x, y) => x * y)); // 20
// calc(4, 5, "add");                     // ❌ TypeError: operation is not a function

// 3. synchronous callback: map calls it immediately, once per item
console.log([1, 2, 3].map((n) => n * 10)); // [ 10, 20, 30 ]

// 4. async + error-first callback: callback(err, result)
function readScore(student, callback) {
  setTimeout(() => {
    if (!student) return callback(new Error("No student given"));
    callback(null, { student, score: 82 });
  }, 100);
}
readScore("Ravi", (err, data) => {
  if (err) return console.log("Error:", err.message);
  console.log(`${data.student} scored ${data.score}`);   // ~100ms: Ravi scored 82
});
readScore("", (err) => {
  if (err) console.log("Error:", err.message);           // ~100ms: Error: No student given
});

// 5. callback hell: each step needs the previous one's result
function step(label, ms, callback) {
  setTimeout(() => callback(null, label), ms);
}
step("login", 200, (err1, a) => {
  if (err1) return console.log(err1.message);
  step("profile", 50, (err2, b) => {
    if (err2) return console.log(err2.message);
    step("orders", 50, (err3, c) => {
      if (err3) return console.log(err3.message);
      console.log("nested:", [a, b, c].join(" -> "));    // ~300ms: nested: login -> profile -> orders
    });
  });
});

// 6. the fix: wrap the callback API in a Promise once (hand-made promisify; my addition)
const stepP = (label, ms) =>
  new Promise((resolve, reject) =>
    step(label, ms, (err, value) => (err ? reject(err) : resolve(value))));

async function flat() {
  try {
    const a = await stepP("login", 400);
    const b = await stepP("profile", 50);
    const c = await stepP("orders", 50);
    console.log("flat:", [a, b, c].join(" -> "));        // ~500ms: flat: login -> profile -> orders
  } catch (err) {
    console.log(err.message);                            // one catch handles every step
  }
}
flat();

// Output order:
// Hello, Asha
// greet finished
// 9
// 20
// [ 10, 20, 30 ]
// Ravi scored 82
// Error: No student given
// nested: login -> profile -> orders
// flat: login -> profile -> orders
```

## Common mistakes / gotchas
- **Calling** the function instead of **passing** it: `setTimeout(sayHi(), 1000)` runs `sayHi` right away and passes its return value (`undefined`). Write `setTimeout(sayHi, 1000)`.
- Forgetting `return` after reporting an error: `if (err) callback(err);` falls through and calls the callback a **second** time with bad data. Use `return callback(err)`.
- A `try...catch` around an async function call **cannot** catch errors thrown inside its callback, because by then the `try` has already finished. Errors have to be passed along as `err` instead (see [exception handling](../06-exception-handling/01-error-and-exception-handling.md)).
- Article bug: its API example defines a function named `fetch` that calls `fetch(...)` inside itself. That shadows the built-in, so it calls itself forever. Never name a wrapper after a global you use inside it.
- Some APIs call a callback sync in one case and async in another. Mixed timing like that causes confusing order bugs, so pick one (my addition).

## My doubts / to revisit
- [ ] Node's `util.promisify` and `fs/promises` vs hand-written wrappers
- [ ] Event listener callbacks and `this` (arrow vs normal function), see the DOM section [../07-dom/](../07-dom/)
