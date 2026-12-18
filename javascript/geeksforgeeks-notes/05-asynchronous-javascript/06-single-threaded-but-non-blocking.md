# Single-Threaded but Non-Blocking: How JavaScript Does Both

**Source:** my own interview-prep notes (builds on [01-asynchronous-javascript.md](01-asynchronous-javascript.md) and [04-event-loop.md](04-event-loop.md))
**Date studied:** 2026-12-18

## Key points

### The question
> "If JavaScript has only one thread, and a single thread blocks while it works, how can JavaScript be non-blocking?"

**Short answer:** JavaScript runs **your code** on one main thread, but it **hands off** slow waiting work (timers, network, file I/O) to the **runtime** (browser or Node.js). The thread doesn't wait. When the work is done, the result comes back through a **queue**, and the **event loop** runs the callback once the main thread is free.

### 1. "Single-threaded" and "blocking" are two different ideas

| Term | Meaning |
|---|---|
| **Single-threaded** | there is **one call stack**, so only one piece of JavaScript runs at a time |
| **Blocking** | an operation keeps the thread busy, so the next line can't run until it finishes |

- Your intuition is half right: **your own JavaScript code does block** while it runs. A long `for`/`while` loop or a big calculation freezes everything.
- What's **non-blocking** is **waiting**. JS never sits idle waiting for a timer, a server or a disk. It starts the operation and moves on.

```js
console.log("Start");
const start = Date.now();
while (Date.now() - start < 2000) {}   // CPU work: the ONE thread is busy for 2 s
console.log("End");                    // can only run after the loop
// Start
// (2 s pause, nothing else can run: no clicks, no timers, no responses)
// End
```

### 2. The parts that make it work

| Part | Role |
|---|---|
| **Call stack** | runs JavaScript functions, one at a time (the single thread) |
| **Runtime APIs** (Web APIs in the browser, libuv + OS in Node) | do the waiting **outside** the JS thread: timers, `fetch`/network, file I/O, DOM events |
| **Macrotask queue** (task / callback queue) | callbacks from `setTimeout`, `setInterval`, I/O, UI events |
| **Microtask queue** | Promise callbacks (`.then/.catch/.finally`), code after `await`, `queueMicrotask` |
| **Event loop** | when the call stack is empty, it runs **all** microtasks, then the **next** macrotask, and repeats |

```
   your JS (1 thread, call stack)
            │ setTimeout / fetch / fs.readFile → handed off
            ▼
   runtime: browser Web APIs  |  Node: OS kernel (sockets) + libuv thread pool (files, DNS, crypto)
            │ done → callback queued
            ▼
   microtask queue (promises)   ┐
   macrotask queue (timers, I/O)┘ ← event loop picks from these when the stack is empty
```

- "Single-threaded" means **one thread runs your JS**, not that the whole browser or Node process has one thread. The waiting happens in the runtime's own threads and in the OS.
- Restaurant comparison: one waiter (the JS thread) takes your order, passes it to the kitchen (the runtime), and serves other tables. When the kitchen rings the bell (callback queued), the waiter brings your food. A *blocking* waiter would stand in the kitchen until your dish is ready.

### 3. Walkthrough: `setTimeout`

```js
console.log("Start");
setTimeout(() => console.log("Inside Timeout"), 2000);
console.log("End");
// Start
// End
// Inside Timeout   (after ~2 s)
```

| Step | What happens | State |
|---|---|---|
| 1 | `console.log("Start")` runs on the call stack | completed |
| 2 | `setTimeout(...)` gives the timer to the runtime. JS does **not** wait 2 s | delegated |
| 3 | `console.log("End")` runs immediately | completed |
| 4 | the timer finishes, and its callback goes into the **macrotask queue** | queued |
| 5 | the call stack is empty and microtasks are done, so the event loop runs the callback | executed |

- The delay is a **minimum**, not a guarantee: the callback still has to wait for the stack (and microtasks) to clear.

### 4. Walkthrough: `fetch`

```js
console.log("Start");
fetch("https://jsonplaceholder.typicode.com/users")   // free public test API
  .then((response) => response.json())
  .then((data) => console.log("API data:", data.length, "users"));
console.log("End");
// Start
// End
// API data: 10 users   (whenever the network answers)
```

1. JS **starts** the request. The browser's (or Node's) networking code handles it.
2. JS continues with the next line straight away, so `End` prints.
3. When the response arrives, the Promise **settles**.
4. Its `.then()` callback goes into the **microtask queue**.
5. The event loop runs it once the call stack is clear.

### 5. Which operations block?

| Operation | Blocking or non-blocking? |
|---|---|
| Normal (synchronous) JavaScript function | **blocking** while it runs |
| Heavy `for`/`while` loop, big calculation, `JSON.parse` of a huge string | **blocking** |
| `setTimeout` / `setInterval` | non-blocking (the timer runs in the runtime) |
| `fetch` / network requests | non-blocking |
| Promise callbacks (`.then`, `await`) | asynchronous (they run later as microtasks) |
| Node `fs.readFileSync` | **blocking** |
| Node `fs.readFile` / `fs.promises.readFile` | non-blocking |

- **Promises don't move CPU work to another thread.** Wrapping a heavy loop in a Promise or an `async` function still runs it on the main thread and still freezes it.
- For CPU-heavy work, use real extra threads: **Web Workers** (browser) or **`worker_threads`** (Node.js).

### 6. Interview-ready answer
> "JavaScript is single-threaded because it has one call stack that executes JavaScript code. It is non-blocking because asynchronous operations like timers, network requests and file I/O are handled by the browser or Node.js runtime, not by that thread. When they finish, their callbacks are put in queues: Promise callbacks in the microtask queue, timers and I/O in the macrotask queue. The event loop runs them when the call stack is empty, all microtasks first, then the next macrotask. CPU-heavy JavaScript still blocks, so that goes to Web Workers or worker threads."

**Learning order:** call stack → Web APIs / runtime → microtask queue → macrotask (callback) queue → event loop. This matters a lot for React and Node interviews.

## Example
```js
// One runnable file that shows everything above (Node 18+).
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const t0 = Date.now();
const at = () => `${Math.round((Date.now() - t0) / 100) * 100}ms`;

console.log("1. sync: start");

setTimeout(() => console.log("5. macrotask: timer (0 ms)"), 0);

readFile(fileURLToPath(import.meta.url)).then(() =>
  console.log("6. file read finished (done by libuv, not the JS thread)")
);

Promise.resolve().then(() => console.log("4. microtask: promise .then"));

console.log("2. sync: nothing above waited");

// CPU work blocks the single thread: the 0 ms timer can't fire during it
const end = Date.now() + 300;
while (Date.now() < end) {}
console.log(`3. sync: busy loop finished at ~${at()}, timer still hasn't run`);

// Output:
// 1. sync: start
// 2. sync: nothing above waited
// 3. sync: busy loop finished at ~300ms, timer still hasn't run
// 4. microtask: promise .then
// 5. macrotask: timer (0 ms)
// 6. file read finished (done by libuv, not the JS thread)
// Why: all sync code first (1, 2, 3, and the loop blocks for 300 ms even though the
// timer was "0 ms"), then every microtask (4), then macrotasks (5); the file read
// finishes later, when libuv reports back.
```

## Practice question (interview classic)
What does this print?
```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");
```
Options: (a) A B C D  (b) A D B C  (c) A D C B  (d) A C D B

<details><summary>Answer</summary>

**(c) A D C B.**
- `A` and `D` are synchronous, so they run first, in order.
- When the stack is empty, the **microtask** queue runs first, so `C` (the Promise callback).
- Only then the next **macrotask**: `B` (the timer), even though its delay was 0.

</details>

## Common mistakes / gotchas
- "Single thread means everything blocks." No: only **running** JS occupies the thread. **Waiting** happens in the runtime.
- "Async/Promise makes code run in parallel." No: the callback still runs on the same single thread, just later. Only Workers / `worker_threads` give real parallel JS.
- "`setTimeout(fn, 0)` runs immediately." It runs after all sync code **and** all microtasks.
- Using `fs.readFileSync` (or other `*Sync` APIs) inside a Node server blocks every request until it finishes.
- A Promise chain that keeps queueing microtasks forever starves timers and rendering, just like an infinite loop.

## My doubts / to revisit
- [ ] Node's event-loop phases (timers → poll → check) and where `setImmediate` / `process.nextTick` fit, see [04-event-loop.md](04-event-loop.md)
- [ ] Try a Web Worker / `worker_threads` demo that moves a heavy loop off the main thread
