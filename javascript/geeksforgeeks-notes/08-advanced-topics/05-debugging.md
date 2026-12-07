# Debugging

**Source:** https://www.geeksforgeeks.org/javascript/debugging-in-javascript/
**Date studied:** 2026-12-07

## Key points
- **Debugging** = finding *why* code misbehaves and fixing it — by inspecting values, following the flow, and pausing execution.
- Three kinds of bugs:

| Type | When it shows up | Example | Found by |
|------|------------------|---------|----------|
| Syntax error | before anything runs (parse time) | `console.log("Hi);` | the error message points at the line |
| Runtime error | while running → throws | `undefined.length` → `TypeError` | stack trace |
| Logic error | never throws, result is just wrong | `a - b` instead of `a + b` | logging, breakpoints, tests |

- **Console methods** beyond `log` (my addition — the article only uses `console.log`):

| Method | Use |
|--------|-----|
| `console.table(arr)` | array of objects as a table |
| `console.group(label)` / `groupEnd()` | indent related logs |
| `console.time(label)` / `timeEnd(label)` | measure how long code took |
| `console.count(label)` | how many times a line ran |
| `console.assert(cond, msg)` | logs `Assertion failed: msg` **only if `cond` is false** (doesn't throw) |
| `console.trace(msg)` | prints the call stack — "who called this?" |
| `console.warn` / `console.error` | goes to stderr; shown yellow/red in DevTools |

- **`debugger;`** statement = a breakpoint written in code. Pauses **only when a debugger is attached** (DevTools open / Node inspector); otherwise it does nothing.
- **Chrome DevTools** (F12, or Cmd+Option+I on Mac):
  1. **Sources** panel → open the file → click a line number to add a breakpoint.
  2. Trigger the code → execution pauses there.
  3. Step controls: **resume** (F8), **step over** (F10), **step into** (F11), **step out** (Shift+F11).
  4. Look at **Scope** (local/closure/global variables), **Watch** expressions, and **Call Stack**.
  5. Right-click a line number → **conditional breakpoint** / **logpoint** (log without editing code) (my addition).
- **Node** (my addition):
  - `node inspect file.mjs` → CLI debugger; `c` continue, `n` next, `s` step in, `o` step out, `repl` to inspect variables.
  - `node --inspect-brk file.mjs` → open `chrome://inspect` in Chrome → **Open dedicated DevTools for Node** → same UI as the browser.
  - VS Code: *Run and Debug* → "Node.js" → breakpoints in the editor gutter.

## Example
```js
// run normally: node 05-debugging.mjs  (the `debugger` line is ignored)
// run with a debugger: node inspect 05-debugging.mjs  → it pauses at `debugger`

const cart = [
  { item: "Pen", price: 20, qty: 3 },
  { item: "Book", price: 250, qty: 1 },
  { item: "Bag", price: 700, qty: 0 },
];

// logic bug: forgot to multiply by qty
function buggyTotal(items) {
  return items.reduce((sum, i) => sum + i.price, 0);
}
function fixedTotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
console.log(buggyTotal(cart)); // 970  ← wrong, no error thrown
console.log(fixedTotal(cart)); // 310

// 1. table
console.table(cart);
// ┌─────────┬────────┬───────┬─────┐
// │ (index) │ item   │ price │ qty │
// ├─────────┼────────┼───────┼─────┤
// │ 0       │ 'Pen'  │ 20    │ 3   │
// │ 1       │ 'Book' │ 250   │ 1   │
// │ 2       │ 'Bag'  │ 700   │ 0   │
// └─────────┴────────┴───────┴─────┘

// 2. group
console.group("Checkout");
console.log("user: Asha");
console.log("items:", cart.length);
console.groupEnd();
// Checkout
//   user: Asha
//   items: 3

// 3. count + assert
for (const line of cart) {
  console.count("line checked");                       // line checked: 1 / 2 / 3
  console.assert(line.qty > 0, `${line.item} has qty 0`);
}
// Assertion failed: Bag has qty 0   (printed only for Bag, to stderr)

// 4. time
console.time("sum loop");
let s = 0;
for (let i = 0; i < 1e6; i++) s += i;
console.timeEnd("sum loop"); // sum loop: 1.234ms  (number varies)

// 5. trace — who called applyCoupon?
function applyCoupon(total) {
  console.trace("applyCoupon called");
  // Trace: applyCoupon called
  //     at applyCoupon (file:///.../05-debugging.mjs:...)
  //     at checkout (file:///.../05-debugging.mjs:...)
  return total - 50;
}
function checkout() {
  const total = fixedTotal(cart);
  debugger; // pauses here only when DevTools / `node inspect` is attached
  return applyCoupon(total);
}
console.log(checkout()); // 260

// 6. runtime errors: read the message + stack, then guard or catch
const user = { name: "Ravi" };
// console.log(user.address.city);   // ❌ TypeError: Cannot read properties of undefined (reading 'city')
console.log(user.address?.city);      // undefined — optional chaining guard

try {
  JSON.parse("{ bad json }");
} catch (err) {
  console.log(err.name);              // SyntaxError
}

// 7. a runtime-created syntax error is still a SyntaxError
// new Function('console.log("Hi);'); // ❌ SyntaxError: Invalid or unexpected token
```

## Common mistakes / gotchas
- Leaving `debugger;` or noisy `console.log`s in committed code — linters (`no-debugger`, `no-console`) catch this.
- `console.log(obj)` in the **browser** shows a *live* reference: expand it later and you may see values changed after the log. Use `console.log(structuredClone(obj))` or `JSON.stringify(obj)` for a snapshot (my addition).
- `console.assert` **doesn't stop** execution — it only logs. Use `throw` or tests if it must stop.
- The article's syntax-error "fix" adds only the closing quote; `console.log("Hello);` also needs the `)` → `console.log("Hello");`.
- `fetch().catch()` catches **network** failures only. A 404/500 still resolves — check `response.ok` ([Async Await](../05-asynchronous-javascript/05-async-await.md)).
- `getElementById("wrong-id")` returns `null`, so the *next* line (`.addEventListener`) throws — the bug is the id, not the listener ([DOM Elements](../07-dom/02-dom-elements.md)).
- A `setInterval` that keeps pushing into an array "leaks" until you call `clearInterval(id)`. Find leaks with DevTools **Memory** → heap snapshots (the article doesn't show how).
- Read the **first** line of the stack trace that points at *your* file — frames inside libraries are usually just the messenger.

## My doubts / to revisit
- [ ] Practise conditional breakpoints and logpoints in Chrome on the [Closure](01-closure.md) counter example
- [ ] Error types and `try/catch/finally` in depth ([Throw and Try Catch](../06-exception-handling/02-throw-and-try-catch.md))
