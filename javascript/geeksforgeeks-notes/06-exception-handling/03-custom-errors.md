# Custom Errors

**Source:** https://www.geeksforgeeks.org/javascript/how-to-create-custom-errors-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Built-in types (`TypeError`, `RangeError`, ...) don't describe **app** problems like "user not found" or "invalid email". A **custom error** gives each problem its own type, so callers can tell them apart with `instanceof`.
- Modern way: `class MyError extends Error`.
  1. call **`super(message, options)`**. This sets `message`, the `stack` and (if given) `cause`.
  2. set **`this.name`**. Otherwise `name` stays `"Error"` and logs show `Error: ...` instead of `MyError: ...` (the article's class example forgets this).
  3. add any **extra fields** you need (`field`, `status`, `code`, ...).
- Because of the prototype chain, one custom error passes several checks: `err instanceof FieldError`, `instanceof ValidationError` and `instanceof Error` are all `true`. So you can build a **hierarchy** and catch broad or narrow.
- **`cause`** (ES2022, my addition, the article doesn't cover it): `new MyError("high-level msg", { cause: lowLevelErr })`. You wrap a low-level error in a meaningful one **without losing** the original. Pass `options` through to `super` or `cause` won't be set.
- Base-class trick (my addition): `this.name = new.target.name` in one `AppError` base class sets the right name for **every** subclass automatically.

| Approach | Verdict |
|---|---|
| `class X extends Error` | ✅ use this |
| function constructor + `X.prototype = Error.prototype` (article's 2nd way) | ❌ shares `Error`'s prototype, so `instanceof X` is true for **every** error. Needs `Object.create(Error.prototype)`. Outdated anyway. |
| `throw { code: 404 }` (plain object) | ❌ no stack, no `instanceof Error` |

- Side notes (my addition):
  - `Error.captureStackTrace(this, X)` is a **V8-only static** method (Chrome / Node), not an instance method as the article lists it. Classes get a stack automatically, so you rarely need it.
  - `new Error(msg, fileName, lineNumber)` extra arguments are **Firefox-only**.

## Example
```js
// 1. a basic custom error: name + options pass-through
class ValidationError extends Error {
  constructor(message, options) {
    super(message, options);          // options carries { cause }
    this.name = "ValidationError";    // without this, name would be "Error"
  }
}

// 2. a sub-type with an extra field (hierarchy: FieldError → ValidationError → Error)
class FieldError extends ValidationError {
  constructor(field, message, options) {
    super(`${field}: ${message}`, options);
    this.name = "FieldError";
    this.field = field;
  }
}

// 3. base class that names subclasses automatically (my addition)
class AppError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = new.target.name;      // the class actually being constructed
  }
}
class NotFoundError extends AppError {
  constructor(resource, id) {
    super(`${resource} #${id} not found`);
    this.status = 404;
  }
}

// --- using them ---
function validateUser(user) {
  if (!user.name) throw new FieldError("name", "is required");
  if (user.age < 18) throw new FieldError("age", `must be 18+, got ${user.age}`);
  return true;
}
for (const user of [{ name: "Asha", age: 22 }, { age: 30 }, { name: "Ravi", age: 15 }]) {
  try {
    validateUser(user);
    console.log("valid:", user.name);
  } catch (err) {
    if (err instanceof FieldError) console.log(`${err.name} on "${err.field}" -> ${err.message}`);
    else throw err;                   // not ours → don't hide it
  }
}
// valid: Asha
// FieldError on "name" -> name: is required
// FieldError on "age" -> age: must be 18+, got 15

const err = new FieldError("email", "is invalid");
console.log(err instanceof FieldError, err instanceof ValidationError, err instanceof Error); // true true true
console.log(err instanceof RangeError);   // false
console.log(String(err));                 // FieldError: email: is invalid
console.log(err.stack.split("\n")[0]);    // FieldError: email: is invalid

// 4. cause: wrap a low-level error in a meaningful one
const db = { find: (id) => (id === 1 ? { id, name: "Asha" } : undefined) };
function getUser(id) {
  const user = db.find(id);
  if (!user) throw new NotFoundError("User", id);
  return user;
}
function loadProfile(id) {
  try {
    return getUser(id);
  } catch (e) {
    throw new AppError(`Could not load profile ${id}`, { cause: e });
  }
}
console.log(loadProfile(1).name);         // Asha
try {
  loadProfile(7);
} catch (e) {
  console.log(e.name, "-", e.message);                      // AppError - Could not load profile 7
  console.log("cause:", e.cause.name, e.cause.status, "-", e.cause.message); // cause: NotFoundError 404 - User #7 not found
  console.log(e.cause instanceof NotFoundError);            // true
}

// throw new NotFoundError("Order", 3);   // ❌ uncaught NotFoundError: Order #3 not found (with status: 404)

// Output order:
// valid: Asha
// FieldError on "name" -> name: is required
// FieldError on "age" -> age: must be 18+, got 15
// true true true
// false
// FieldError: email: is invalid
// FieldError: email: is invalid
// Asha
// AppError - Could not load profile 7
// cause: NotFoundError 404 - User #7 not found
// true
```

## Common mistakes / gotchas
- Forgetting **`super(...)`**: using `this` before `super()` in a subclass constructor is a `ReferenceError`.
- Forgetting **`this.name`**: logs show a plain `Error: ...`, and code that checks `err.name` breaks.
- Accepting `options` but **not passing it** to `super`: `{ cause }` silently disappears.
- `this.constructor.name` / `new.target.name` can turn into garbage like `"a"` after **minification** in bundled browser code. Set the name as a string if logs matter (my addition).
- Too many error classes is clutter too. Make one only when a caller will actually **handle it differently**.
- Article bugs: its function-constructor example stores the text in `this.msg`, so `err.message` is empty, and it shares `Error.prototype` directly.

## My doubts / to revisit
- [ ] `AggregateError` (from `Promise.any`) as a built-in "many errors" type, see [../05-asynchronous-javascript/03-promises.md](../05-asynchronous-javascript/03-promises.md)
- [ ] How custom errors are serialized to JSON for API responses (`message` / `stack` are non-enumerable, so `JSON.stringify(err)` gives `{}`-ish output)
