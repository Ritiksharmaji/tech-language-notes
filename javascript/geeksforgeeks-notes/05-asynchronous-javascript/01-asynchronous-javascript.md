# Asynchronous JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/asynchronous-javascript/
**Date studied:** 2026-12-07

## Key points
- JavaScript runs on **one thread** and executes your code **line by line**. A slow line (a big loop, a long calculation) holds up everything after it. That's **blocking**.
- **Asynchronous** code splits a slow task into two parts. You start it now, keep running the rest of the script, and handle the result **later** when it's ready. The waiting itself (timers, network, disk) is done by the runtime (browser / Node), not by your thread.
- So JS is single-threaded but **non-blocking**. The [event loop](04-event-loop.md) decides when the "later" part gets to run.
- How one thread can be non-blocking, step by step with an interview answer: [06-single-threaded-but-non-blocking.md](06-single-threaded-but-non-blocking.md)
- Three ways to handle "the result comes later". Each one builds on the previous:

| Approach | Looks like | Note |
|---|---|---|
| [Callbacks](02-callbacks.md) | `load(id, (err, data) => { ... })` | oldest style; nesting gets messy ("callback hell") |
| [Promises](03-promises.md) | `load(id).then(...).catch(...)` | an object that stands for a future value; can be chained |
| [async / await](05-async-await.md) | `const data = await load(id)` | syntax on top of Promises; reads like sync code (my addition: the article only covers callbacks and promises) |

- An async operation **never** interrupts code that is already running. A 0 ms timer still waits until the current script has finished.

## Difference between synchronous and asynchronous

**Synchronous** code runs one line at a time, and each line waits for the one before it. **Asynchronous** code starts a slow task, moves on, and handles the result later.

Think of a restaurant:
- **Synchronous:** the waiter takes your order and stands in the kitchen until it's cooked. Everyone else waits.
- **Asynchronous:** the waiter gives your order to the kitchen, serves other tables, and brings your food when it's ready.

| | Synchronous | Asynchronous |
|---|---|---|
| Runs | in order, each line waits for the previous one | starts now, finishes later |
| While waiting | nothing else can run | the rest of the script keeps going |
| Result | returned directly | delivered to a callback / Promise |
| Typical use | maths, loops, string work | timers, HTTP requests, file I/O, user events |

**Synchronous example**
```js
console.log("1");
console.log("2");
console.log("3");
// Output: 1, 2, 3
```

**Asynchronous example**
```js
console.log("1");
setTimeout(() => console.log("2"), 1000);   // start a timer, don't wait
console.log("3");
// Output: 1, 3, then 2 after about a second
```

`3` prints before `2`, because JavaScript doesn't wait for the timer.

**Is it asynchronous?**

| Code | Async? | Why |
|---|---|---|
| `2 + 2`, a `for` loop | No | JavaScript does the work itself, right now |
| `[1, 2].map(fn)` | No | It takes a callback, but runs it immediately |
| `setTimeout(fn, 1000)` | Yes | The callback runs later |
| `fetch("/api/users")` | Yes | The answer comes over the network |
| A click handler | Yes | It runs when the user clicks |

**`await` pauses only its own function**, not the whole program:
```js
async function demo() {
  console.log("A");
  await null;
  console.log("C");
}
demo();
console.log("B");
// Output: A, B, C
```

## Example
```js
// fake slow operations: setTimeout stands in for a network call
function loadUserCb(id, callback) {
  setTimeout(() => callback({ id, name: "Asha" }), 100);
}
function loadUserP(id) {
  return new Promise((resolve) => setTimeout(() => resolve({ id, name: "Ravi" }), 200));
}

console.log("script start");                                  // (1)

// async: schedule it and move on
setTimeout(() => console.log("500ms timer fired"), 500);      // (8) last

// 1. callback style
loadUserCb(1, (user) => console.log("callback got:", user.name));   // (5) ~100ms

// 2. promise style
loadUserP(2).then((user) => console.log("promise got:", user.name)); // (6) ~200ms

// 3. async/await style (my addition)
async function showUser() {
  const user = await loadUserP(3);
  console.log("await got:", user.name);                       // (7) ~200ms
}
showUser();

// blocking: a sync busy loop holds the thread, so even a 0ms timer has to wait
const t0 = Date.now();
setTimeout(() => console.log(`0ms timer ran after ~${Math.round((Date.now() - t0) / 50) * 50}ms`), 0); // (4) "~50ms"
while (Date.now() - t0 < 50) {} // busy-wait 50ms (never do this in real code)

console.log("script end");                                    // (2)
console.log("nothing async has run yet");                     // (3)

// Output order:
// script start
// script end
// nothing async has run yet
// 0ms timer ran after ~50ms
// callback got: Asha
// promise got: Ravi
// await got: Ravi
// 500ms timer fired
```

## Common mistakes / gotchas
- Trying to **return** an async result straight away:
  ```js
  function getName() {
    let name;
    setTimeout(() => { name = "Asha"; }, 100);
    return name;           // undefined: the timer hasn't run yet
  }
  ```
  Return a Promise instead, or take a callback.
- `setTimeout(fn, 0)` means "run **after** the current code, as soon as possible". It does not mean "run now". The delay is a minimum, not a promise.
- Async does **not** make CPU-heavy work faster or parallel. A long loop still freezes the page or server. Move heavy work to a Web Worker / `worker_threads` (my addition).
- "JS is synchronous" (the article's wording) is half true. The **language** runs one thing at a time, but the **runtime** (browser / Node) does the waiting in the background.

## My doubts / to revisit
- [ ] How the "later" part is ordered: microtasks vs macrotasks, see [04-event-loop.md](04-event-loop.md)
- [ ] Compare with the TypeScript version: [../../../typescript/geeksforgeeks-notes/02-functions/07-async-functions.md](../../../typescript/geeksforgeeks-notes/02-functions/07-async-functions.md)
