# Error and Exception Handling

**Source:** https://www.geeksforgeeks.org/javascript/javascript-error-and-exceptional-handling-with-examples/
**Date studied:** 2026-12-07

## Key points
- An **error** is something going wrong while code runs. When an error is **thrown** and nobody catches it, the script stops (or Node exits). **Exception handling** means catching it, reacting (fallback, message, log), and keeping the program alive.
- Every built-in error is an object with:

| Property | Example | Note |
|---|---|---|
| `name` | `"TypeError"` | which kind of error |
| `message` | `"x is not a function"` | human-readable text |
| `stack` | `"TypeError: ...\n    at ..."` | where it happened (non-standard but in every engine) |
| `cause` | another error | ES2022, optional, see [03-custom-errors.md](03-custom-errors.md) (my addition) |

- Built-in error types (all inherit from `Error`):

| Type | Thrown when | Example |
|---|---|---|
| `SyntaxError` | code / JSON can't be parsed | `JSON.parse("{bad}")` |
| `ReferenceError` | using a name that was never declared (or is in its TDZ) | `undefinedVariable` |
| `TypeError` | a value is the wrong type for the operation | `null.length`, `(42)()` |
| `RangeError` | a number is outside the allowed range | `new Array(-1)`, `(1.5).toFixed(101)` |
| `URIError` | bad input to `encodeURI` / `decodeURIComponent` | `decodeURIComponent("%")` |
| `EvalError` | legacy, not thrown by modern engines | — |
| `AggregateError` | several errors at once, e.g. `Promise.any` all failed (my addition) | — |

- "Custom error" is not a separate built-in type (the article lists it as one). It means you `throw` your own error, ideally a subclass of `Error`, see [03-custom-errors.md](03-custom-errors.md).
- The tools: `try { risky } catch (err) { handle } finally { always runs }`, plus `throw` to raise your own. Details in [02-throw-and-try-catch.md](02-throw-and-try-catch.md).
- Good practice:
  - catch **specific** errors (`instanceof`) and **re-throw** the ones you can't handle
  - use `finally` for cleanup
  - never swallow errors silently (`catch {}` with nothing inside)
  - throw `Error` objects with clear messages

## Example
```js
// 1. built-in error types: trigger each one, catch it, print name + message (V8 / Node messages)
const attempts = [
  () => undefinedVariable,          // ReferenceError: undefinedVariable is not defined
  () => (42)(),                     // TypeError: 42 is not a function
  () => null.length,                // TypeError: Cannot read properties of null (reading 'length')
  () => new Array(-1),              // RangeError: Invalid array length
  () => (1.5).toFixed(101),         // RangeError: toFixed() digits argument must be between 0 and 100
  () => decodeURIComponent("%"),    // URIError: URI malformed
  () => JSON.parse("{bad json}"),   // SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
];
for (const fn of attempts) {
  try {
    fn();
  } catch (err) {
    console.log(`${err.name}: ${err.message}`);
  }
}

// 2. throw your own error when a result makes no sense
function divide(a, b) {
  const result = a / b;
  if (!Number.isFinite(result)) throw new RangeError(`Cannot divide ${a} by ${b}`);
  return result;
}
try {
  console.log(divide(10, 4));       // 2.5
  console.log(divide(10, 0));       // throws: the rest of the try block is skipped
  console.log("never printed");
} catch (err) {
  console.log("caught:", err.message); // caught: Cannot divide 10 by 0
} finally {
  console.log("finally always runs");  // finally always runs
}

// 3. handle the errors you expect, re-throw the rest
function parseAge(text) {
  const age = JSON.parse(text);     // may throw SyntaxError
  if (typeof age !== "number") throw new TypeError("Age must be a number");
  if (age < 0 || age > 150) throw new RangeError(`Age out of range: ${age}`);
  return age;
}
function safeAge(text) {
  try {
    return parseAge(text);
  } catch (err) {
    if (err instanceof RangeError) return `bad range (${err.message})`;
    if (err instanceof SyntaxError) return "not valid JSON";
    throw err;                      // unknown problem → let the caller decide
  }
}
console.log(safeAge("21"));         // 21
console.log(safeAge("200"));        // bad range (Age out of range: 200)
console.log(safeAge("abc"));        // not valid JSON
try {
  safeAge('"Asha"');                // a string, not a number → TypeError is re-thrown
} catch (err) {
  console.log("re-thrown:", err.name); // re-thrown: TypeError
}

// 4. the Error object itself
const e = new Error("Something broke");
console.log(e.name, "|", e.message);   // Error | Something broke
console.log(String(e));                // Error: Something broke
console.log(e.stack.split("\n")[0]);   // Error: Something broke  (next lines = "at ..." frames)

// 5. try/catch only covers code that runs DURING the try block
try {
  setTimeout(() => {
    try {
      null.length;                  // the try has to be INSIDE the callback
    } catch (err) {
      console.log("caught inside the callback:", err.name); // printed last (timer)
    }
  }, 0);
} catch {
  console.log("never reached");
}
// try { setTimeout(() => null.length, 0); } catch { console.log("too late"); }  // ❌ uncaught TypeError: the outer try already finished, so Node crashes

// Output order:
// ReferenceError: undefinedVariable is not defined
// TypeError: 42 is not a function
// TypeError: Cannot read properties of null (reading 'length')
// RangeError: Invalid array length
// RangeError: toFixed() digits argument must be between 0 and 100
// URIError: URI malformed
// SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
// 2.5
// caught: Cannot divide 10 by 0
// finally always runs
// 21
// bad range (Age out of range: 200)
// not valid JSON
// re-thrown: TypeError
// Error | Something broke
// Error: Something broke
// Error: Something broke
// caught inside the callback: TypeError
```

## Common mistakes / gotchas
- A **SyntaxError in your own source file** can't be caught by `try...catch` in that file. The file fails to parse, so nothing runs. Only **runtime** parsing (`JSON.parse`, `new Function`, `eval`) gives a catchable `SyntaxError`.
- Dividing by zero does **not** throw in JS. It gives `Infinity` (or `NaN` for `0/0`). Check with `Number.isFinite` and throw yourself if needed.
- `try...catch` doesn't catch errors from callbacks or un-awaited promises that fail **later**. Use a `try` inside the callback, `.catch()`, or `await` inside `try` (see [../05-asynchronous-javascript/05-async-await.md](../05-asynchronous-javascript/05-async-await.md)).
- Error **messages** differ between engines (Chrome/Node vs Firefox vs Safari). Branch on `err.name` / `instanceof`, never on message text.
- An empty `catch {}` hides bugs. At least log the error, or re-throw anything you didn't expect.
- The article's `fetch` example expects `catch` to handle HTTP errors, but `fetch` doesn't reject on 404/500. Check `res.ok`.

## My doubts / to revisit
- [ ] Global safety nets: `window.onerror`, `unhandledrejection`, Node's `process.on("uncaughtException")`, and when they're OK to use
- [ ] How the same patterns look with types (`catch (err: unknown)`), see [../../../typescript/geeksforgeeks-notes/02-functions/08-async-await-with-promises.md](../../../typescript/geeksforgeeks-notes/02-functions/08-async-await-with-promises.md)
