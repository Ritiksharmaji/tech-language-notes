## ===== Closure in JavaScript =====
A **closure** is a function together with the variables around it where it was **written** (its lexical environment). The function keeps those variables even **after the outer function has finished**.

A **closure** is the combination of a function and its lexical environment, allowing the function to access variables from its outer scope even after the outer function has finished executing.

Q. **what is lexical environment**

**Answer:** A **lexical environment** is the place where JS **stores the variables of a scope**, plus a **link to its outer (parent) environment**.

Each time a function is called (or a `{ }` block with `let`/`const` runs), JS creates a new lexical environment. It has two parts:

| Part | What it holds |
|---|---|
| **Environment record** | The variables, functions and parameters declared in that scope (its own "box" of names) |
| **Outer reference** | A link to the lexical environment **where this code was written** (its parent) |

"Lexical" means **decided by where the code is written** in the file, not by where or how it is called.

```
Global environment       { college: "City College", outer: fn }   outer → null
   ↑
outer() environment      { student: "Asha", inner: fn }           outer → Global
   ↑
inner() environment      { marks: 90 }                            outer → outer()
```

```js
const college = "City College";       // global environment

function outer() {
  const student = "Asha";             // outer()'s environment
  function inner() {
    const marks = 90;                 // inner()'s environment
    console.log(marks, student, college);
  }
  return inner;
}

const fn = outer();                   // outer() has finished...
fn();                                 // 90 Asha City College   ...but its environment is still alive
```

How `inner` finds each name:
1. `marks` → found in **its own** environment record.
2. `student` → not found → follows the outer reference to **outer()'s** environment → found.
3. `college` → not found → goes up again to the **global** environment → found.
4. If a name isn't found even in global, the result is a `ReferenceError`.

This chain of outer references is the **scope chain**.

**How it connects to closures:** normally a function's environment is thrown away when the function finishes. But `inner` still holds a reference to `outer()`'s environment, so JS keeps that environment alive. **That function + the environment it keeps = a closure.**

**Interview one-liner:** *A lexical environment is a structure that holds a scope's variables (environment record) and a reference to its parent environment. The parent is fixed by where the code is written. Closures and the scope chain both work because of it.*

Key points:
- An inner function keeps access to its outer function's variables.
- It remembers the scope where it was defined (lexical scope).
- It lets you make **private** data (encapsulation).
- It's used everywhere in callbacks, timers and async code.

```js
function outer() {
  const message = "I am from the outer function";
  return function inner() {
    console.log(message);          // inner still sees message
  };
}

const sayIt = outer();             // outer() has finished here
sayIt();                           // I am from the outer function
sayIt();                           // I am from the outer function
```
`outer()` is done, but `message` is not thrown away, because `inner` (the closure) still uses it.

### Lexical Scoping
Scope is decided by **where a function is written**, not where it is called.
- A function keeps access to the scope it was defined in.
- Inner functions can read the variables of outer functions.
- This is how closures "remember" their environment.

```js
const college = "City College";
function showCollege() {
  console.log(college);            // looks where it was WRITTEN
}
function run() {
  const college = "Other College"; // not seen by showCollege
  showCollege();
}
run();                             // City College
```

### Private Variables
A closure can hide a variable so nothing outside can change it directly.
- It helps encapsulation.
- It creates private variables.
- It prevents accidental changes.

```js
function makeCounter() {
  let count = 0;                   // private: no one outside can touch it
  return function () {
    count++;
    return count;
  };
}

const next = makeCounter();
console.log(next());               // 1
console.log(next());               // 2
console.log(next());               // 3
console.log(typeof count);         // undefined (not reachable from outside)
```

### Closures and IIFE
An **IIFE** (Immediately Invoked Function Expression) runs once right away. Its variables stay private, and it returns only the methods you want to share. This is the classic "module pattern".
- Data stays inside the IIFE.
- Nothing leaks into the global scope.
- The returned methods are closures over the private data.
- Good for modular code.

```js
const attendance = (function () {
  let present = 0;                 // private
  return {
    mark() { present++; console.log("Present:", present); },
    reset() { present = 0; console.log("Attendance reset"); },
  };
})();

attendance.mark();                 // Present: 1
attendance.mark();                 // Present: 2
attendance.reset();                // Attendance reset
console.log(attendance.present);   // undefined (private)
```

### Closure and setTimeout
Closures keep values alive for code that runs **later**: timers, server responses, callbacks, promises.
- They keep state for delayed code.
- They work with callbacks and promises.
- They are common with `setTimeout` and `setInterval`.
- They help manage async data.

```js
for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log("Timer", i), i * 100);
}
// Timer 1   (after 100 ms)
// Timer 2   (after 200 ms)
// Timer 3   (after 300 ms)
```
`let` creates a **new `i` for every loop round**, so each timer's closure holds its own value.

### Closures and the this keyword
A closure remembers **variables**, but **not `this`**. `this` depends on **how a function is called**.
- `this` is decided at the call.
- Arrow functions take `this` from the surrounding code.
- Use `bind`, `call`, `apply` or an arrow function to fix it.

```js
function Student(name) {
  this.name = name;
  this.sayName = function () {
    console.log(this.name);
  };
  setTimeout(function () {
    console.log("Later:", this.name);
  }.bind(this), 100);              // bind keeps this = the student
}

const s = new Student("Asha");
s.sayName();                       // Asha
// Later: Asha   (after 100 ms)
```
Without `.bind(this)`, `this` inside the timer callback would be `undefined` in strict mode (or the global object in sloppy mode), so `this.name` would fail or be empty. An arrow function `() => console.log(this.name)` also works.

### Common Pitfalls
- **Memory leaks**: a closure keeps its variables alive. Holding a closure over big data you no longer need wastes memory.
- **Performance**: every closure keeps its scope, which uses more memory.
- **Loops with `var`**: all closures share **one** variable.

```js
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), 50);
}
// 4
// 4
// 4
```
`var` has one `i` for the whole loop. By the time the timers run, the loop has finished and `i` is 4. Fix: use `let`.

(See also: currying, which is built on closures. It's covered in Higher Order Functions below.)



## ===== Hoisting in JavaScript =====
**Hoisting** refers to the behavior where JavaScript moves the declarations of variables, functions, and classes to the top of their scope during the compilation phase. This can sometimes lead to surprising results, especially when using var, let, const, or function expressions.



- It applies to variable and function declarations.
- **Only the declaration is hoisted, not the value** (initialization).
- `var` is hoisted and set to `undefined`.
- `let` and `const` are hoisted but **not initialized**. They stay in the **Temporal Dead Zone** until their line runs.

What you write vs how JS treats it:
```js
// no-run (picture of what hoisting means)
console.log(x);   //  var x;            ← declaration moved up
var x = 5;        //  console.log(x);   → undefined
                  //  x = 5;            ← value stays here
```

### Temporal Dead Zone (TDZ)
The TDZ is the time **from the start of the scope until the `let`/`const` line runs**. Touching the variable in that time throws a `ReferenceError`.
- `let` and `const` are hoisted but not initialized.
- Using them early gives a `ReferenceError`.
- They get their value when the code reaches the declaration line.
- The TDZ exists only inside the scope where they're declared.
- It applies only to `let` and `const`, not `var`.

```js
try {
  console.log(total);              // inside the TDZ
  let total = 100;
} catch (e) {
  console.log(e.name + ": " + e.message); // ReferenceError: Cannot access 'total' before initialization
}
```

### Types of Hoisting

#### 1. var hoisting
The declaration goes up. The value is `undefined` until the assignment line.
```js
console.log(a);                    // undefined
var a = 5;
console.log(a);                    // 5
```

#### 2. let and const hoisting
They are hoisted, but you can't use them before the line (TDZ).
```js
try {
  console.log(b);
  let b = 10;
} catch (e) {
  console.log(e.message);          // Cannot access 'b' before initialization
}
```

#### 3. Function declaration hoisting
The **whole function** (name and body) is hoisted, so you can call it before it's written.
```js
greet();                           // Hello, Ravi!

function greet() {
  console.log("Hello, Ravi!");
}
```

#### 4. Function expression hoisting
Only the **variable** is hoisted (as `undefined` with `var`). The function is assigned later, so calling it early fails.
```js
try {
  hello();                         // hello is undefined right now
} catch (e) {
  console.log(e.name + ": " + e.message); // TypeError: hello is not a function
}

var hello = function () {
  console.log("Hi");
};
hello();                           // Hi
```
With `let` or `const` instead of `var`, it's a `ReferenceError` (TDZ) instead (my addition).

#### 5. let and const inside functions
The TDZ works the same inside a function's own scope.
```js
function check() {
  try {
    console.log(x);
    let x = 50;
  } catch (e) {
    console.log(e.name);           // ReferenceError
  }
}
check();
```

#### 6. Class hoisting
Classes are hoisted but **not initialized** (like `let`), so you can't use one before its line.
```js
try {
  const s = new Course("JS");
} catch (e) {
  console.log(e.name + ": " + e.message); // ReferenceError: Cannot access 'Course' before initialization
}

class Course {
  constructor(name) { this.name = name; }
}
console.log(new Course("JS").name); // JS
```

#### 7. Re-declaring with var
`var` lets you declare the same name again with no error. `let` and `const` don't allow that in the same scope (it's a SyntaxError).
```js
var marks = 10;
var marks = 20;                    // allowed with var
console.log(marks);                // 20
```

#### 8. var in loops with timers
One shared `var` means every callback sees the **final** value. `let` gives each round its own value.
```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i), 100);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let:", j), 200);
}
// var: 3   var: 3   var: 3
// let: 0   let: 1   let: 2
```

#### 9. Hoisted functions with parameters
A hoisted function can be called early **with arguments**. The arguments are used at call time.
```js
square(6);                         // 36

function square(n) {
  console.log(n * n);
}
```

#### 10. Hoisting in nested functions
`var` is hoisted to the top of **its own** function, at every level.
```js
function outer() {
  console.log(a);                  // undefined
  var a = 1;

  function inner() {
    console.log(b);                // undefined
    var b = 2;
  }
  inner();
}
outer();
```

### Quick table (my addition)
| Declaration | Hoisted? | Value before its line |
|---|---|---|
| `var` | yes | `undefined` |
| `let` / `const` | yes | TDZ → `ReferenceError` |
| function declaration | yes (whole function) | callable |
| function expression / arrow | only the variable | `undefined` (var) or TDZ (let/const) |
| `class` | yes | TDZ → `ReferenceError` |



## ===== Scope in JavaScript =====
**Scope** is **where** a variable can be used. It controls a variable's visibility and how long it lives.
- It decides who can access a variable.
- It avoids name clashes, because the same name can live in different scopes.
- It keeps code organised and readable.
- It defines a variable's lifetime while the code runs.
- The main types are **global**, **function (local)** and **block**, plus **lexical** and **module** scope.

```js
let college = "City College";      // global

function show() {
  let student = "Asha";            // local to show()
  console.log(college, ",", student);
}
show();                            // City College , Asha
```

### 1. Global and Local Scope

#### Global scope
Declared outside every function and block, so it's usable **everywhere**. (In a browser script, a top-level `var` also becomes `window.x`. In ES modules and Node, top-level variables stay inside the module.)
```js
const fee = 5000;                  // global

function printFee() {
  console.log(fee);                // 5000
}
printFee();
```

#### Local (function) scope
Declared inside a function, so it's usable **only inside that function**.
```js
function exam() {
  const marks = 80;                // local
  console.log(marks);              // 80
}
exam();
console.log(typeof marks);         // undefined (not visible outside)
```

- Before **ES6 (2015)** there was only `var`. It is **function-scoped**, and at the top level of a classic script it becomes global.
- ES6 added `let` and `const`. They are **block-scoped**, which avoids accidental globals and re-declarations.

### 2. Block and Lexical Scope

#### Block scope
`let` and `const` inside `{ }` (an `if`, a `for`, or a plain block) exist **only inside those braces**. Using them before their line is a TDZ `ReferenceError`.

`var` **ignores blocks**. It belongs to the whole function, or is global at the top of a classic script (module-scoped in ES modules).
```js
{
  var a = 10;
  const b = 20;
  let c = 30;
  console.log(a, b, c);            // 10 20 30
}
console.log(a);                    // 10 (var escapes the block)
console.log(typeof b, typeof c);   // undefined undefined (block only)
```

#### Lexical scope
A function can use variables from **where it was written**, its outer functions included. The code's structure decides this, not where the function is called.
```js
function outer() {
  const x = 10;
  function inner() {
    const y = 20;
    console.log(x, y);             // 10 20 (inner reads outer's x)
  }
  inner();
}
outer();
```

#### Module scope
Each **module file** has its own scope. Its variables are private unless you `export` them, and other files use them with `import`.
```js
// no-run (two files)
// math.js
export const base = 10;
export function add(a, b) { return a + b; }

// main.js
import { base, add } from "./math.js";
console.log(base);                 // 10
console.log(add(3, 5));            // 8
```
- Everything in a module lives in that module's scope.
- Other files can reach it only through `export` / `import`.

### Scope chain (my addition)
When JS looks up a name, it checks the current scope first, then the outer one, and so on up to global. The **nearest** match wins.
```js
const level = "global";
function a() {
  const level = "a";
  function b() {
    console.log(level);            // a (nearest one wins)
  }
  b();
}
a();
```



## ===== Higher Order Functions =====
A **higher-order function (HOF)** is a function that **takes a function as an argument**, **returns a function**, or does both. This works because in JS functions are values, just like numbers and strings. HOFs make code reusable and modular.

```js
function repeatTwice(action) {     // takes a function
  action();
  action();
}

repeatTwice(() => console.log("Hello, World!"));
// Hello, World!
// Hello, World!
```
- `repeatTwice` is the higher-order function.
- The arrow function passed in is a **callback**.

### Popular higher-order functions (array methods)

#### 1. map()
Runs a function on **every** item and returns a **new array** of the results.
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.map((n) => n * n));   // [ 1, 4, 9, 16, 25 ]
```

#### 2. filter()
Returns a **new array** with only the items that pass a test.
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.filter((n) => n % 2 === 0)); // [ 2, 4 ]
```

#### 3. reduce()
Combines all items into **one value**. The second argument is the starting value of the accumulator.
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.reduce((sum, n) => sum + n, 0)); // 15
```

#### 4. forEach()
Runs a function for each item, for side effects like printing. It **returns nothing** (`undefined`) and gives you no new array.
```js
[1, 2, 3].forEach((n) => console.log(n * 2));
// 2
// 4
// 6
```

#### 5. find()
Returns the **first** item that passes the test, or `undefined` if none does.
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.find((n) => n % 2 === 0));   // 2
console.log(nums.find((n) => n > 10));        // undefined
```

#### 6. some()
`true` if **at least one** item passes.
```js
console.log([1, 2, 3, 4, 5].some((n) => n < 0)); // false
```

#### 7. every()
`true` only if **all** items pass.
```js
console.log([1, 2, 3, 4, 5].every((n) => n > 0)); // true
```

### Advanced techniques

#### 1. Function composition
Join functions so one's output becomes the next one's input: `compose(f, g)(x)` = `f(g(x))`.
```js
const compose = (f, g) => (x) => f(g(x));
const addTwo = (x) => x + 2;
const triple = (x) => x * 3;

console.log(compose(addTwo, triple)(4)); // 14   (4 * 3 = 12, then + 2)
```

#### 2. Currying
Turn `f(a, b)` into `f(a)(b)`: a chain of one-argument functions. This lets you **fix some arguments now** and pass the rest later (partial application).
```js
const multiply = (a) => (b) => a * b;

const double = multiply(2);        // a = 2 is remembered (closure)
console.log(double(5));            // 10
console.log(multiply(3)(4));       // 12
```

#### 3. Memoization
**Cache** results so a repeated call with the same input skips the slow work.
```js
function memoize(fn) {
  const cache = {};
  return function (n) {
    if (n in cache) return cache[n];   // already computed
    return (cache[n] = fn(n));
  };
}

function slowDouble(n) {
  console.log("Computing...");
  return n * 2;
}

const fastDouble = memoize(slowDouble);
console.log(fastDouble(5));        // Computing...  then 10
console.log(fastDouble(5));        // 10   (from cache, no "Computing...")
```

### Use cases

#### 1. Passing functions as arguments
You control **what happens next** by passing a different callback.
```js
function greet(name, next) {
  console.log("Hello, " + name);
  next();
}
function bye() {
  console.log("Goodbye!");
}

greet("Ravi", bye);
// Hello, Ravi
// Goodbye!
```

#### 2. Returning functions from functions
A function "factory" makes custom functions. The returned function remembers `factor` through a closure.
```js
function multiplier(factor) {
  return (x) => x * factor;
}

const byTwo = multiplier(2);
const byThree = multiplier(3);
console.log(byTwo(5));             // 10
console.log(byThree(5));           // 15
```

#### 3. map(): transform without changing the original
```js
const marks = [1, 2, 3, 4, 5];
const doubled = marks.map((m) => m * 2);
console.log(doubled);              // [ 2, 4, 6, 8, 10 ]
console.log(marks);                // [ 1, 2, 3, 4, 5 ]  (unchanged)
```

#### 4. filter(): keep what matches
```js
const ages = [1, 2, 3, 4, 5];
console.log(ages.filter((a) => a % 2 === 0)); // [ 2, 4 ]  (original unchanged)
```

#### 5. reduce(): one value out
It can sum, multiply, count or flatten.
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.reduce((a, n) => a + n, 0));             // 15
console.log(nums.reduce((a, n) => a * n, 1));             // 120
console.log([[1, 2], [3], [4, 5]].reduce((a, r) => a.concat(r), [])); // [ 1, 2, 3, 4, 5 ]
```

### Chaining (my addition)
```js
const students = [
  { name: "Asha", marks: 82 },
  { name: "Ravi", marks: 45 },
  { name: "Neha", marks: 91 },
];

const toppers = students
  .filter((s) => s.marks >= 80)
  .map((s) => s.name)
  .join(", ");
console.log(toppers);              // Asha, Neha
```



## ===== Debugging in JavaScript =====
**Debugging** means finding and fixing mistakes so the program works correctly. You check variable values, follow the flow of the logic, and watch how the code runs step by step.

### Types of errors

#### 1. Syntax errors
The code breaks JS grammar, so **nothing runs**. The parser catches it before execution.
```js
// no-run (the whole file fails to parse)
console.log("Hello);               // SyntaxError: missing closing quote
```

#### 2. Runtime errors
The code is valid but fails **while running**.
```js
try {
  let student;                     // undefined
  console.log(student.name);
} catch (e) {
  console.log(e.name + ": " + e.message);
  // TypeError: Cannot read properties of undefined (reading 'name')
}
```

#### 3. Logical errors
No error message at all, just a **wrong answer**. These are the hardest to find.
```js
function add(a, b) {
  return a - b;                    // bug: should be a + b
}
console.log(add(5, 3));            // 2  (expected 8)
```

### JavaScript debuggers

#### 1. Built-in browser tools
Every modern browser has developer tools with a debugger. You can turn it on or off, see errors, set breakpoints, and inspect variables while the code runs.

How to open the console:
- **Chrome**: Menu → More tools → Developer tools → **Console**
- **Firefox**: Menu → Web Developer (More tools) → **Web Console**
- **Edge**: Menu → Developer Tools → **Console**
- **Opera**: Menu → Developer → Developer tools → **Console**
- **Safari**: Preferences → Advanced → turn on **Show Develop menu**, then Develop → **Show JavaScript Console**

Shortcut in most browsers: **F12**, or **Ctrl+Shift+I** (Cmd+Option+I on Mac).

#### 2. console.log()
The simplest tool: print values with a label.
```js
const x = 10;
console.log("Value of x:", x);     // Value of x: 10
```

#### 3. Breakpoints
A breakpoint **pauses** the code on a line so you can look at every variable at that moment.
1. Open DevTools (F12 or Ctrl+Shift+I).
2. Go to the **Sources** tab and open your file.
3. Click a **line number** to set a breakpoint.
4. Reload or trigger the code. It stops there. Use **step over / step into**, then press **Resume** (▶) to continue.

#### 4. The debugger keyword
Writing `debugger;` in code acts like a breakpoint. If DevTools is open, the code pauses there. If no debugger is open, the line does **nothing**.
```js
function check() {
  const value = 42;
  debugger;                        // pauses here when DevTools is open
  console.log(value);              // 42
}
check();
```
In Node, run `node inspect file.js` to pause on `debugger;` (my addition).

### Common debugging issues and fixes

#### 1. Syntax errors
They're caught when the file is parsed. Your editor or a linter (like ESLint) underlines them before you even run the code.
```js
// no-run
let msg = "Hello;                  // ✗ missing closing quote
let msg2 = "Hello";                // ✓ fixed
```

#### 2. Track values with console.log()
Gives quick feedback and is good for logic errors.
```js
let x = 5;
console.log("X value:", x);        // X value: 5
```
More console helpers (my addition): `console.table(array)`, `console.error()`, `console.warn()`, `console.time()` / `console.timeEnd()`.

#### 3. Breakpoints in DevTools
Pause, inspect, and step line by line. This is best for logic errors in bigger functions.
```js
function add(a, b) {
  return a + b;                    // set a breakpoint here, check a and b
}
console.log(add(5, 10));           // 15
```

#### 4. Finding undefined variables
`undefined` usually means a **missing argument** or a **scope problem**.
- Always pass the arguments a function needs.
- Check that the variable exists where you use it.

```js
function greet(name) {
  console.log("Hello, " + name);
}
greet();                           // Hello, undefined   ✗ forgot the argument
greet("Asha");                     // Hello, Asha        ✓
```

#### 5. Catch errors with try...catch
Stops one bad value from crashing everything. A common use is parsing JSON.
```js
try {
  JSON.parse("{ name: 'Ravi' }");  // invalid JSON: keys and strings need double quotes
} catch (e) {
  console.log("Parsing error:", e.name);  // Parsing error: SyntaxError
}
console.log(JSON.parse('{ "name": "Ravi" }').name); // Ravi  ✓ valid JSON
```

#### 6. Debugging async code (Promises)
Async errors don't show up in the normal flow, so always add `.catch()` (or `try...catch` with `await`).
```js
fetch("not-a-valid-url")
  .then((res) => res.json())
  .catch((err) => console.log("Request failed:", err.name)); // Request failed: TypeError
```

#### 7. Debugging event listeners
A listener that "doesn't work" is often attached to the **wrong element**, or to one that **doesn't exist** (`null`).
```js
// no-run (browser only)
const btn = document.getElementById("submitBtn");
if (!btn) console.log("No element with id submitBtn");   // check first
btn?.addEventListener("click", () => console.log("Button clicked"));
```
Also make sure the script runs **after** the element exists: put `<script>` at the end of `<body>` or use `defer`.

#### 8. Memory leaks
Leaks slow the app down over time.
- Use Chrome DevTools → **Memory** tab (heap snapshots) to find them.
- Avoid creating or keeping data you don't need.

```js
// no-run (runs forever)
const data = [];
setInterval(() => {
  data.push(new Array(10000).fill("x")); // ✗ grows forever, never cleared
}, 1000);
```
Fix: clear old data, call `clearInterval()` when done, and remove listeners you no longer need.

### One line to remember
**Closure = a function plus its remembered variables. Hoisting = declarations are processed first, values are not. Scope = where a name is visible. HOF = functions in, functions out. Debugging = log, breakpoint, `debugger;`, `try...catch`.**
