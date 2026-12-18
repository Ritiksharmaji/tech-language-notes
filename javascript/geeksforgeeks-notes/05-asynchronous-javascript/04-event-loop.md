# Event Loop

**Source:** https://www.geeksforgeeks.org/javascript/what-is-an-event-loop-in-javascript/
**Date studied:** 2026-12-07

## Key points
- The **event loop** is how one JS thread juggles async work without blocking. It's not a JS feature. The **host** (browser or Node) provides it.
- Why "single-threaded" and "non-blocking" don't contradict each other, with `setTimeout`/`fetch` walkthroughs and the A-D-C-B interview puzzle: [06-single-threaded-but-non-blocking.md](06-single-threaded-but-non-blocking.md)
- The parts:

| Part | What lives there |
|---|---|
| **Call stack** | functions running right now. JS can only run what is on top. |
| **Host APIs** (Web APIs / Node's libuv) | timers, network, file I/O, waiting **outside** the JS thread |
| **Macrotask queue** (also "task" / "callback" queue) | `setTimeout`, `setInterval`, I/O callbacks, UI events, `setImmediate` (Node) |
| **Microtask queue** | `.then` / `.catch` / `.finally` callbacks, code after an `await`, `queueMicrotask(fn)` |

- One **turn** of the loop:
  1. Run the current macrotask (the first one is the whole script) until the call stack is **empty**.
  2. Run **every** microtask, including any new ones queued while draining.
  3. (Browser) maybe render the page.
  4. Take the **next** macrotask and repeat.
- So microtasks **always beat** timers, even `setTimeout(fn, 0)`, and they run **between every** macrotask, not just once (my addition, the article blurs this).
- `async` functions run **synchronously up to the first `await`**. Everything after the `await` is a microtask (my addition).
- Node extra (my addition): `process.nextTick` runs before promise microtasks in CommonJS, and Node's loop has phases (timers → poll → check / `setImmediate`). The browser model above is enough for ordering puzzles.
- What goes wrong:

| Problem | Why |
|---|---|
| Frozen page / server | a long sync loop never empties the stack, so nothing else runs |
| Late timer | the delay is a **minimum**: the timer waits for the stack and microtasks to clear |
| Starved timers / rendering | microtasks that keep queueing more microtasks never let the loop move on |

## Example
```js
const t0 = Date.now();

console.log("1. script start");                                       // sync

setTimeout(() => {
  console.log(`7. timer A (asked for 0ms, ran after ~${Math.round((Date.now() - t0) / 100) * 100}ms)`);
}, 0);
setTimeout(() => {
  console.log("8. timer B");
  Promise.resolve().then(() => console.log("9. microtask queued inside timer B")); // runs before timer C
}, 0);
setTimeout(() => console.log("10. timer C"), 0);

Promise.resolve()
  .then(() => console.log("4. then #1"))
  .then(() => console.log("6. then #2 (queued only after #1 ran)"));

queueMicrotask(() => console.log("5a. queueMicrotask"));

async function task() {
  console.log("2. async fn, before await (still sync!)");
  await null;
  console.log("5b. async fn, after await (microtask)");
}
task();

// block the call stack for 100ms: no timer or microtask can run during this
while (Date.now() - t0 < 100) {}

console.log("3. script end (stack about to be empty)");

// Output order:
// 1. script start
// 2. async fn, before await (still sync!)
// 3. script end (stack about to be empty)
// 4. then #1
// 5a. queueMicrotask
// 5b. async fn, after await (microtask)
// 6. then #2 (queued only after #1 ran)
// 7. timer A (asked for 0ms, ran after ~100ms)
// 8. timer B
// 9. microtask queued inside timer B
// 10. timer C
//
// Why: sync code first (1, 2, 3). Then the microtask queue drains in FIFO order:
// [then#1, queueMicrotask, after-await]. Running then#1 adds then#2 at the end.
// Then one timer per turn, and the microtask queue is drained after each one (9 before 10).
```

## Common mistakes / gotchas
- Thinking `setTimeout(fn, 0)` runs "immediately". It runs after the current script **and** all pending microtasks.
- Thinking `await` blocks the program. It only pauses **that async function**, and the caller carries on (see "3. script end" printing before "5b").
- An endless microtask chain (`function loop() { Promise.resolve().then(loop); }`) freezes things just like `while (true)`, and timers never fire.
- The article says an infinite loop gives a "Time Limit Exceeded" error. That's an online-judge message, not a JS error. In real JS the tab or process just hangs.
- Node vs browser order can differ for `setTimeout(0)` vs `setImmediate`, and for `process.nextTick` in ES modules vs CommonJS. Don't depend on that order in real code (my addition).

## My doubts / to revisit
- [ ] Node's event-loop phases in detail (`setImmediate`, `process.nextTick`)
- [ ] `requestAnimationFrame` and where rendering fits, later in the DOM section [../07-dom/](../07-dom/)
