# Throw and Try...Catch

**Source:** https://www.geeksforgeeks.org/javascript/javascript-errors-throw-and-try-to-catch/
**Date studied:** 2026-12-07

## Key points
- Four building blocks:

| Keyword | Job |
|---|---|
| `try { }` | wraps code whose errors you want to handle. It doesn't "check" anything; it just marks the area. |
| `catch (err) { }` | runs **only if** something in `try` threw; `err` is the thrown value |
| `finally { }` | runs **always**: after a success, after `catch`, and even after a `return` |
| `throw value` | stops the current function right away and jumps to the nearest `catch` up the call stack |

- At least one of `catch` / `finally` is required. `try...finally` with no catch is valid: it cleans up and lets the error keep going up.
- If no `try` up the stack catches the error, it is **uncaught**: the script stops and the error is printed.
- You can `throw` **any value** (`"oops"`, `404`, `{}`), but throw `Error` objects (or subclasses), because only they carry `name`, `message` and `stack`.
- Pick the right built-in type for your own checks: `TypeError` for the wrong kind of value, `RangeError` for out of bounds, plain `Error` otherwise. For app-specific ones, see [custom errors](03-custom-errors.md).
- **`finally` overrides**: a `return` (or `throw`) **inside `finally`** replaces whatever `try` / `catch` returned or threw. The article says finally can "override the message of the catch block"; really it overrides the **outcome**.
- Modern extras (my addition, not in the article):
  - **optional catch binding** (ES2019): `catch { }` when you don't need the error
  - **`cause`** (ES2022): `new Error("msg", { cause: err })` keeps the original error when you re-throw
- `throw` is a **statement**, not an expression, so `x ?? throw err` and `() => throw err` are syntax errors (my addition).

## Example
```js
// 1. a runtime error gets caught
try {
  notDefinedFn();                     // never declared
} catch (err) {
  console.log(err.name);              // ReferenceError
  console.log(err.message);           // notDefinedFn is not defined
}

// 2. no error → catch is skipped entirely
try {
  const total = 10 + 5;
  console.log("total is", total);     // total is 15
} catch (err) {
  console.log("never printed");
}

// 3. throw stops the function immediately
function checkMarks(marks) {
  if (!Number.isInteger(marks)) throw new TypeError(`marks must be an integer, got ${marks}`);
  if (marks < 0 || marks > 100) throw new RangeError(`marks must be 0-100, got ${marks}`);
  return marks >= 40 ? "pass" : "fail";
}
for (const m of [72, 25, 120, "ninety"]) {
  try {
    console.log(m, "->", checkMarks(m));
  } catch (err) {
    console.log(m, "->", `${err.name}: ${err.message}`);
  }
}
// 72 -> pass
// 25 -> fail
// 120 -> RangeError: marks must be 0-100, got 120
// ninety -> TypeError: marks must be an integer, got ninety

// checkMarks(-5);                    // ❌ RangeError: marks must be 0-100, got -5 (uncaught → script stops)

// 4. you CAN throw anything, but non-Errors have no name/stack
try {
  throw "plain string";
} catch (err) {
  console.log(typeof err, err instanceof Error, err.stack); // string false undefined
}

// 5. finally runs on every path...
function withReturn() {
  try {
    console.log("in try");
    return "from try";
  } finally {
    console.log("in finally");        // runs AFTER the return value is decided, before leaving
  }
}
console.log(withReturn());
// in try
// in finally
// from try

// ...and a return inside finally wins over everything
function override() {
  try {
    throw new Error("this error is lost");
  } catch (err) {
    return "from catch";
  } finally {
    return "from finally";            // ⚠️ replaces the catch's return value
  }
}
console.log(override());              // from finally

// 6. re-throw with context, keeping the original as `cause` (ES2022)
function loadConfig(json) {
  try {
    return JSON.parse(json);
  } catch (err) {
    throw new Error("Config is not valid JSON", { cause: err });
  }
}
try {
  loadConfig("{oops");
} catch (err) {
  console.log(err.message, "| cause:", err.cause.name); // Config is not valid JSON | cause: SyntaxError
}

// 7. try...finally without catch: clean up, let the error continue upwards
function useResource(name) {
  console.log(`open ${name}`);
  try {
    throw new Error(`${name} failed`);
  } finally {
    console.log(`close ${name}`);     // still runs
  }
}
try {
  useResource("file A");
} catch (err) {
  console.log("outer caught:", err.message);
}
// open file A
// close file A
// outer caught: file A failed

// 8. optional catch binding (ES2019): no (err) needed
function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
console.log(isValidJson("[1,2]"), isValidJson("[1,")); // true false

// Output order:
// ReferenceError
// notDefinedFn is not defined
// total is 15
// 72 -> pass
// 25 -> fail
// 120 -> RangeError: marks must be 0-100, got 120
// ninety -> TypeError: marks must be an integer, got ninety
// string false undefined
// in try
// in finally
// from try
// from finally
// Config is not valid JSON | cause: SyntaxError
// open file A
// close file A
// outer caught: file A failed
// true false
```

## Common mistakes / gotchas
- **`return` / `throw` inside `finally`** silently throws away the real result or error (see `override()`). Keep `finally` for cleanup only.
- `throw new Error(...)` vs `throw Error(...)`: both work (`Error` can be called without `new`). But `throw "text"` loses the stack, which makes debugging painful.
- Variables declared with `let` / `const` **inside** `try` aren't visible in `catch` or after the block. Declare them before the `try` if you need them later.
- `try` around **async** code only works with `await`. `try { setTimeout(() => { throw e }) } catch {}` catches nothing (see [01-error-and-exception-handling.md](01-error-and-exception-handling.md)).
- Re-throwing a **new** error without `{ cause }` loses the original error and its stack.
- `const f = () => throw new Error("x");` is a **SyntaxError** (`Unexpected token 'throw'`). Use a block body: `() => { throw new Error("x"); }`.

## My doubts / to revisit
- [ ] `try...catch` performance myths: is it slow in hot loops in modern V8?
- [ ] The `using` / `Symbol.dispose` proposal (explicit resource management) as a cleaner `finally`. Compare with async cleanup in [../05-asynchronous-javascript/05-async-await.md](../05-asynchronous-javascript/05-async-await.md)
