## ===== Error and Exception Handling in JavaScript =====
Exception handling lets a program deal with errors **while it is running**. Without it, one error stops the whole script. With it, the program can report the problem and keep going.

Key points:
- `try...catch` catches runtime errors.
- `throw` creates your own error with your own message.
- `finally` runs cleanup code whether or not an error happened.

### What is an error?
An error is a problem that stops code from working the way you expected. Some show up while you write the code (syntax errors). Others only show up at runtime, when that line actually runs.

### Types of Errors in JavaScript

| Type | When it happens | Example message |
|---|---|---|
| `SyntaxError` | Code breaks JS grammar (missing `)`, `}` etc.) | `missing ) after argument list` |
| `ReferenceError` | You use a variable that was never declared | `total is not defined` |
| `TypeError` | A value is the wrong type for what you do with it | `marks.toUpperCase is not a function` |
| `RangeError` | A number is outside the allowed range | `Invalid array length` |
| Custom error | You throw it yourself for your app's rules | whatever message you write |

A `SyntaxError` stops the **whole file** from running, so it can't be caught by `try...catch` in the same file:
```js
// no-run (the parser rejects this whole file)
console.log("hello";
```

The other three happen at runtime, so they can be caught:
```js
try {
  console.log(total);               // never declared
} catch (e) {
  console.log(e.name, "->", e.message); // ReferenceError -> total is not defined
}

try {
  const marks = 95;
  marks.toUpperCase();              // numbers have no toUpperCase
} catch (e) {
  console.log(e.name, "->", e.message); // TypeError -> marks.toUpperCase is not a function
}

try {
  new Array(-1);                    // length can't be negative
} catch (e) {
  console.log(e.name, "->", e.message); // RangeError -> Invalid array length
}

try {
  throw new Error("Seat limit reached"); // custom message
} catch (e) {
  console.log(e.name, "->", e.message); // Error -> Seat limit reached
}
```

### Exception Handling with try...catch...finally
- **try**: the code that might fail.
- **catch**: runs **only if** something in `try` threw. It receives the error object.
- **finally**: **always** runs, error or not.

Syntax:
```js
// no-run (template)
try {
  // risky code
} catch (error) {
  // handle the error
} finally {
  // cleanup, always runs
}
```

Example: dividing by zero does **not** throw in JS. It just gives `Infinity`. So we check the result and throw ourselves.
```js
function divide(a, b) {
  try {
    const result = a / b;           // 10 / 0 is Infinity, no error
    if (!Number.isFinite(result)) throw new Error("Cannot divide by zero");
    console.log("Result:", result);
  } catch (error) {
    console.log("Error occurred:", error.message);
  } finally {
    console.log("Execution completed");
  }
}

divide(10, 2);  // Result: 5          then Execution completed
divide(10, 0);  // Error occurred: Cannot divide by zero   then Execution completed
```

### Throwing Custom Errors
Built-in errors don't know your app's rules (age limit, empty cart, wrong PIN). Use `throw` for those.
```js
function enterExam(age) {
  if (age < 18) throw new Error("Age must be 18 or above");
  console.log("Entry allowed");
}

try {
  enterExam(16);
} catch (error) {
  console.log(error.message);       // Age must be 18 or above
}
// "Entry allowed" never prints: throw stops the function right there
```

### Using finally for Cleanup
```js
try {
  console.log("Opening file...");
  throw new Error("File is corrupted");
} catch (error) {
  console.log(error.message);
} finally {
  console.log("Closing file...");
}
// Opening file...
// File is corrupted
// Closing file...
```

### try...catch with async/await
A rejected Promise behind `await` throws, so the same `try...catch` works:
```js
function loadCourse(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() => (id === 1 ? resolve({ id, title: "JavaScript" }) : reject(new Error("Course not found"))), 50)
  );
}

async function show(id) {
  try {
    const course = await loadCourse(id);
    console.log(course);
  } catch (error) {
    console.log("Error:", error.message);
  }
}

await show(1);  // { id: 1, title: 'JavaScript' }
await show(7);  // Error: Course not found
```

Real API version (needs internet, so not run here):
```js
// no-run
async function fetchData() {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users/1");
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.log("Error:", error.message); // e.g. network failure
  }
}
```

### Benefits of Exception Handling
- **Graceful degradation**: one failure doesn't kill the whole program. It keeps running.
- **Error logging**: you record what went wrong, which makes debugging easier.
- **No crashes**: the user sees a message instead of a broken app.

### Best Practices
- Catch **specific** errors when you can. Check `error.name` or use `instanceof`.
- Use `finally` for cleanup: closing files, connections, loaders.
- **No silent failures.** Never leave an empty `catch {}`. At least log the error.
- Use custom errors so messages explain the real problem.



## ===== throw and try...catch =====
- `throw` **creates** an error and **stops** execution at that line.
- `try...catch` **handles** the error so the program doesn't crash.
- `finally` runs after both, whatever happened.
- Custom errors are made by **extending** the `Error` class.

Calling a function that doesn't exist throws a `ReferenceError`, and `catch` gets it:
```js
try {
  calculateFees();                  // not defined anywhere
} catch (err) {
  console.log(err.name + ": " + err.message); // ReferenceError: calculateFees is not defined
}
```

### Syntax
```js
// no-run (template)
try {
  // code to check for errors
} catch (err) {
  // code that shows / handles the error
}
```

If `try` has **no** error, `catch` is skipped completely:
```js
try {
  const a = 10;
  console.log("Value of a is:", a); // Value of a is: 10
} catch (err) {
  console.log("never runs");
}
```

### The throw Statement
- `throw` creates an error yourself.
- It stops the current code right away and jumps to the nearest `catch`.
- You **can** throw anything (string, number, object), but always throw an `Error` object. It carries `name`, `message` and `stack`.

```js
try {
  throw new Error("Invalid roll number");
} catch (err) {
  console.log(err.name);            // Error
  console.log(err.message);         // Invalid roll number
}

// throwing a plain string works, but you lose name and stack (my addition)
try {
  throw "just a string";
} catch (err) {
  console.log(typeof err, err.message); // string undefined
}
```

### The finally Block
`finally` runs no matter what: success, error, or even a `return`.
```js
try {
  console.log("try");
} catch (err) {
  console.log("catch");             // skipped, no error
} finally {
  console.log("finally");
}
// try
// finally
```

Careful: a `return` inside `finally` **overrides** whatever `try` or `catch` returned (my addition):
```js
function pick() {
  try {
    return "from try";
  } finally {
    return "from finally";          // this one wins
  }
}
console.log(pick());                // from finally
```

### Creating Custom Error Types
Extend `Error` to get your own error class with its own `name`:
```js
class ValidationError extends Error {
  constructor(message) {
    super(message);                 // sets this.message
    this.name = "ValidationError";
  }
}

function checkMarks(marks) {
  if (marks < 0) throw new ValidationError("Marks must be a positive number");
  return marks;
}

try {
  checkMarks(-5);
} catch (err) {
  console.log(`${err.name}: ${err.message}`); // ValidationError: Marks must be a positive number
}
```



## ===== Custom Errors in JavaScript =====
JS already throws its own errors (`TypeError`, `RangeError`...). Custom errors are **your** error types for **your** app's problems, like `PaymentError` or `LoginError`.

### The Error class
All built-in errors (`RangeError`, `TypeError`, ...) **inherit** from the base `Error` class. Custom errors work the same way: inherit from `Error`.

```js
console.log(new TypeError("x") instanceof Error);  // true
console.log(new RangeError("x") instanceof Error); // true
```

Constructor: `new Error(message)`
- `message`: the error text.
- Some browsers (Firefox) also accept `fileName` and `lineNumber`, but that's **non-standard**. Don't rely on it.

Useful parts of an error:
- `name`: type of error, e.g. `"Error"`, `"TypeError"`.
- `message`: the text you passed.
- `stack`: where it happened (non-standard but in every engine).
- `toString()`: gives `"name: message"`.
- `Error.captureStackTrace()`: V8 only (Chrome, Node).

```js
const e = new Error("Something broke");
console.log(e.name);                // Error
console.log(e.message);             // Something broke
console.log(e.toString());          // Error: Something broke
```

### Two ways to create a custom error
1. A **class** that `extends Error` (modern, recommended).
2. A **function constructor** that inherits from `Error` (old style, before ES6 classes).

### 1. Class extending Error
Syntax:
```js
// no-run (template)
class MyError extends Error {
  constructor(message) {
    super(message);
    this.name = "MyError";
  }
}
```

Example:
```js
class CheckCondition extends Error {
  constructor(message) {
    super(message);
    this.name = "CheckCondition";
  }
}

try {
  const a = 10, b = 20;
  if (a !== b) throw new CheckCondition(`${a} is not equal to ${b}`);
} catch (err) {
  console.log(err.toString());              // CheckCondition: 10 is not equal to 20
  console.log(err instanceof CheckCondition); // true
  console.log(err instanceof Error);          // true
}
```

### 2. Function constructor inheriting Error
Syntax:
```js
// no-run (template)
function MyError(message) {
  this.name = "MyError";
  this.message = message;
}
MyError.prototype = Object.create(Error.prototype);
MyError.prototype.constructor = MyError;
```

Example:
```js
function CheckCondition(message) {
  this.name = "CheckCondition";
  this.message = message;           // use "message", not another name, so toString() works
  this.stack = new Error(message).stack;
}
CheckCondition.prototype = Object.create(Error.prototype);
CheckCondition.prototype.constructor = CheckCondition;

try {
  throw new CheckCondition("10 is not equal to 20");
} catch (err) {
  console.log(err.toString());       // CheckCondition: 10 is not equal to 20
  console.log(err instanceof Error); // true
}
```
Use `Object.create(Error.prototype)`, **not** `MyError.prototype = Error.prototype`. The second shares one object, so changing your prototype would change every `Error` too (my addition).

### Catching different custom errors (my addition)
```js
class LoginError extends Error { constructor(m) { super(m); this.name = "LoginError"; } }
class PaymentError extends Error { constructor(m) { super(m); this.name = "PaymentError"; } }

function handle(err) {
  if (err instanceof LoginError) console.log("Please sign in again:", err.message);
  else if (err instanceof PaymentError) console.log("Payment failed:", err.message);
  else throw err;                   // not ours, pass it on
}

try { throw new LoginError("Session expired"); } catch (e) { handle(e); }   // Please sign in again: Session expired
try { throw new PaymentError("Card declined"); } catch (e) { handle(e); }   // Payment failed: Card declined
```



## ===== Invalid Sort Argument TypeError =====
This `TypeError` happens when you pass `sort()` something that is **not** `undefined` and **not** a compare function.

Messages (different engines word it differently):
- Chrome / Node: `The comparison function must be either a function or undefined` (Node adds the bad value at the end)
- Firefox: `invalid Array.prototype.sort argument`
- Old Edge: `argument is not a function object`

**Error type:** `TypeError`

### Cause
`sort()` accepts only two things:
- **nothing** (`undefined`): sorts as strings.
- a **compare function** `(a, b) => number`: negative means a comes first, positive means b comes first, 0 means keep the order.

Anything else (a number, a string, an object) throws.

### Example 1: passing a number
```js
const marks = [40, 95, 12, 67, 3];
try {
  marks.sort(3);
} catch (e) {
  console.log(e.name + ": " + e.message);
  // TypeError: The comparison function must be either a function or undefined: 3
}
```

### Example 2: a lookup that falls back to a string
```js
const compare = {
  asc: (a, b) => a - b,
  desc: (a, b) => b - a,
};

const order = "random";             // key that doesn't exist
try {
  [5, 1, 4].sort(compare[order] || "asc"); // falls back to the STRING "asc"
} catch (e) {
  console.log(e.name + ": " + e.message);
  // TypeError: The comparison function must be either a function or undefined: asc
}
```

### Fix
Pass a real function (or nothing):
```js
const compare = {
  asc: (a, b) => a - b,
  desc: (a, b) => b - a,
};
const order = "random";

console.log([5, 1, 4].sort(compare[order] || compare.asc)); // [ 1, 4, 5 ]
console.log([5, 1, 4].sort());                              // [ 1, 4, 5 ]
console.log([10, 9, 1].sort());                             // [ 1, 10, 9 ]  (string order!)
console.log([10, 9, 1].sort((a, b) => a - b));             // [ 1, 9, 10 ]
```

A compare function must return a **number**, not `true`/`false`. `a > b` gives booleans and sorts wrongly (my addition):
```js
console.log([3, 1, 2].sort((a, b) => a > b));     // [ 3, 1, 2 ]  booleans: wrong, unsorted
console.log([3, 1, 2].sort((a, b) => a - b));     // [ 1, 2, 3 ]  number: correct
```

### One line to remember
**`try` = risky code, `catch` = handle the error, `finally` = always runs, `throw` = make your own error, `extends Error` = your own error type.**
