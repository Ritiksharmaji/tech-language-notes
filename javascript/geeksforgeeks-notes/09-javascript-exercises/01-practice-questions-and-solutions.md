# JavaScript Exercises — Practice Questions and Solutions

**Source:** Original questions (GeeksforGeeks has no JavaScript exercises section) — topics follow https://www.geeksforgeeks.org/javascript/javascript-tutorial/
**Date studied:** 2026-12-07

## Key points
- GeeksforGeeks has no exercise page for JavaScript, so this is a practice set I wrote myself that walks through the **whole tutorial**: basics → arrays/strings → functions/objects → OOP → async → errors → DOM → advanced.
- The exercises below are **my own**. There is one section per notes folder, and each one mixes topic drills with classic interview questions (flatten, deep clone, event-loop order, retry, debounce, event delegation, custom error class…).
- Each section goes **easy → hard**. Labels: 🟢 easy · 🟡 medium · 🔴 hard.
- How to practise:
  1. Read the task and try it in a local `.js` file (`node file.js`) or the browser console. For DOM exercises, use an `.html` file opened in the browser.
  2. Only then open **Solution**.
  3. Tick the exercise in [Progress](#progress) at the bottom.
- Every `js` solution was run with Node.js 22 and prints what its comments say. The inline scripts of the `html` solutions were syntax-checked with `node --check`.

---

## 1. JavaScript Basics → [`../01-javascript-basics/`](../01-javascript-basics/)

### Exercise 1 — Grade from marks 🟢
Write `getGrade(marks)` for marks out of 100:
- 90+ → `"A"`, 75–89 → `"B"`, 50–74 → `"C"`, below 50 → `"F"`
- anything that isn't a number from 0 to 100 → `"invalid"`

<details><summary>Solution</summary>

```js
function getGrade(marks) {
  if (typeof marks !== "number" || Number.isNaN(marks) || marks < 0 || marks > 100) {
    return "invalid";
  }
  if (marks >= 90) return "A";
  if (marks >= 75) return "B";
  if (marks >= 50) return "C";
  return "F";
}

console.log(getGrade(92));   // A
console.log(getGrade(75));   // B
console.log(getGrade(49));   // F
console.log(getGrade("80")); // invalid
console.log(getGrade(120));  // invalid
```

Key idea: check the **invalid** cases first (guard clauses), then test the ranges from highest to lowest so each `if` only needs one bound.

</details>

### Exercise 2 — Predict the output: coercion and equality 🟢
Without running it, write down what each line prints. Then check.

```js
console.log("5" + 3);
console.log("5" - 3);
console.log(true + 1);
console.log([] + []);
console.log(null == undefined);
console.log(null === undefined);
console.log(NaN === NaN);
console.log("0" == false);
console.log(0 || "default");
console.log(0 ?? "default");
```

<details><summary>Solution</summary>

```js
console.log("5" + 3);            // 53       → + with a string joins strings
console.log("5" - 3);            // 2        → - always converts to numbers
console.log(true + 1);           // 2        → true becomes 1
console.log([] + []);            // (empty)  → both arrays become "", so the result is ""
console.log(null == undefined);  // true     → special rule for loose equality
console.log(null === undefined); // false    → different types
console.log(NaN === NaN);        // false    → NaN equals nothing; use Number.isNaN()
console.log("0" == false);       // true     → both become the number 0
console.log(0 || "default");     // default  → || skips every falsy value
console.log(0 ?? "default");     // 0        → ?? skips only null/undefined
```

Key idea: use `===` by default, and use `??` instead of `||` when `0` or `""` are valid values.

</details>

### Exercise 3 — Palindrome number without strings 🟡
Write `isPalindromeNumber(n)` that returns `true` if a non-negative integer reads the same backwards (`121`, `7`, `1221`). **Don't** convert it to a string — use a `while` loop with `%` and `Math.floor`.

<details><summary>Solution</summary>

```js
function isPalindromeNumber(n) {
  if (!Number.isInteger(n) || n < 0) return false;
  let original = n;
  let reversed = 0;
  while (original > 0) {
    const lastDigit = original % 10;        // take the last digit
    reversed = reversed * 10 + lastDigit;   // add it to the reversed number
    original = Math.floor(original / 10);   // remove the last digit
  }
  return reversed === n;
}

console.log(isPalindromeNumber(121));  // true
console.log(isPalindromeNumber(1221)); // true
console.log(isPalindromeNumber(123));  // false
console.log(isPalindromeNumber(0));    // true
console.log(isPalindromeNumber(-121)); // false
```

Key idea: `% 10` gives the last digit and `Math.floor(n / 10)` removes it. Together they let a loop walk through a number one digit at a time.

</details>

### Exercise 4 — Primes up to N with nested loops 🟡
Write `primesUpTo(n)` that returns an array of all primes `≤ n`. Use a `for` loop with a **labelled `continue`** to skip to the next candidate as soon as a divisor is found, and only test divisors up to `√candidate`.

<details><summary>Solution</summary>

```js
function primesUpTo(n) {
  const primes = [];
  outer: for (let candidate = 2; candidate <= n; candidate++) {
    for (let d = 2; d * d <= candidate; d++) {
      if (candidate % d === 0) continue outer; // not prime → next candidate
    }
    primes.push(candidate);
  }
  return primes;
}

console.log(primesUpTo(30)); // [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
console.log(primesUpTo(1));  // []
```

Key idea: `continue outer` jumps straight to the **next iteration of the outer loop**. Without the label you would need a flag variable.

</details>

---

## 2. Array & String → [`../02-array-and-string/`](../02-array-and-string/)

### Exercise 5 — Title Case 🟢
Write `toTitleCase(sentence)` that capitalises the first letter of every word and lower-cases the rest. Extra spaces between words should collapse to one.

```js
toTitleCase("  hello   wORLD from js ") // "Hello World From Js"
```

<details><summary>Solution</summary>

```js
function toTitleCase(sentence) {
  return sentence
    .trim()
    .split(/\s+/)  // split on one-or-more whitespace → no empty words
    .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

console.log(toTitleCase("  hello   wORLD from js ")); // Hello World From Js
console.log(toTitleCase("asha"));                     // Asha
```

Key idea: strings are **immutable**, so build a new one: `split` → `map` → `join`.

</details>

### Exercise 6 — Word frequency with `reduce` 🟡
Write `wordFrequency(text)` that returns an object mapping each word (lower-case, punctuation removed) to how many times it appears. Then write `topWords(text, k)` that returns the `k` most frequent words, most frequent first.

<details><summary>Solution</summary>

```js
function wordFrequency(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "") // drop punctuation
    .split(/\s+/)
    .filter(Boolean)              // remove empty strings
    .reduce((counts, word) => {
      counts[word] = (counts[word] ?? 0) + 1;
      return counts;
    }, {});
}

function topWords(text, k) {
  return Object.entries(wordFrequency(text))
    .sort((a, b) => b[1] - a[1]) // sort by count, highest first
    .slice(0, k)
    .map(([word]) => word);
}

const text = "The cat sat. The cat ran! A dog sat with the cat.";
console.log(wordFrequency(text));
// { the: 3, cat: 3, sat: 2, ran: 1, a: 1, dog: 1, with: 1 }
console.log(topWords(text, 2)); // [ 'the', 'cat' ]
```

Key idea: `reduce` with an object `{}` as the starting value is the standard way to **count** things. `Object.entries` turns the result back into an array you can sort.

</details>

### Exercise 7 — Flatten a nested array (no `.flat()`) 🟡
Write `flatten(arr, depth = Infinity)` that flattens nested arrays down to `depth` levels, like `Array.prototype.flat`, but without using `.flat()`.

```js
flatten([1, [2, [3, [4]]], 5])    // [1, 2, 3, 4, 5]
flatten([1, [2, [3, [4]]], 5], 1) // [1, 2, [3, [4]], 5]
```

<details><summary>Solution</summary>

```js
function flatten(arr, depth = Infinity) {
  const result = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      result.push(...flatten(item, depth - 1)); // go one level deeper
    } else {
      result.push(item);
    }
  }
  return result;
}

console.log(flatten([1, [2, [3, [4]]], 5]));                  // [ 1, 2, 3, 4, 5 ]
console.log(JSON.stringify(flatten([1, [2, [3, [4]]], 5], 1))); // [1,2,[3,[4]],5]
console.log(flatten([]));                                     // []
```

Key idea: recursion with a **depth counter**. Each recursive call uses up one level, and when it reaches 0 the remaining arrays are kept as they are.

</details>

### Exercise 8 — Write your own `reduce` (polyfill) 🔴
Add `Array.prototype.myReduce(callback, initialValue)` that behaves like the built-in `reduce`:
- callback gets `(accumulator, item, index, array)`
- with no initial value, it starts from the first element
- an **empty array with no initial value** throws `TypeError`
- **holes** in sparse arrays are skipped

<details><summary>Solution</summary>

```js
Array.prototype.myReduce = function (callback, ...rest) {
  if (typeof callback !== "function") {
    throw new TypeError(`${callback} is not a function`);
  }
  const arr = this;
  let i = 0;
  let acc;

  if (rest.length > 0) {
    acc = rest[0]; // initial value given (even if it is undefined)
  } else {
    while (i < arr.length && !(i in arr)) i++; // skip leading holes
    if (i >= arr.length) {
      throw new TypeError("Reduce of empty array with no initial value");
    }
    acc = arr[i++];
  }

  for (; i < arr.length; i++) {
    if (i in arr) acc = callback(acc, arr[i], i, arr); // skip holes
  }
  return acc;
};

console.log([1, 2, 3, 4].myReduce((sum, n) => sum + n));      // 10
console.log([1, 2, 3].myReduce((sum, n) => sum + n, 10));      // 16
console.log([1, , 3].myReduce((count) => count + 1, 0));       // 2 (hole skipped)
console.log(["a", "b"].myReduce((s, ch, i) => s + ch + i, "")); // a0b1

try {
  [].myReduce((a, b) => a + b);
} catch (err) {
  console.log(err.name + ": " + err.message); // TypeError: Reduce of empty array with no initial value
}
```

Key idea: use `...rest` to tell **"no initial value"** apart from **"initial value is `undefined`"**, and use `i in arr` to skip holes. (In real code, avoid changing built-in prototypes.)

</details>

---

## 3. Function & Object → [`../03-function-and-object/`](../03-function-and-object/)

### Exercise 9 — "Overloading" by checking arguments 🟢
JavaScript has no real function overloading: a second function with the same name just **replaces** the first. Write one `area(...)` function that handles:
- `area(r)` → circle area
- `area(w, h)` → rectangle area
- `area({ base, height })` → triangle area
- anything else → throws `TypeError`

<details><summary>Solution</summary>

```js
function area(...args) {
  if (args.length === 1 && typeof args[0] === "number") {
    return Math.PI * args[0] ** 2;
  }
  if (args.length === 2 && args.every((a) => typeof a === "number")) {
    return args[0] * args[1];
  }
  if (args.length === 1 && typeof args[0] === "object" && args[0] !== null) {
    const { base, height } = args[0];
    return 0.5 * base * height;
  }
  throw new TypeError("area() expects (r), (w, h) or ({ base, height })");
}

console.log(area(1).toFixed(2));                  // 3.14
console.log(area(4, 5));                          // 20
console.log(area({ base: 6, height: 3 }));        // 9
try { area("big"); } catch (e) { console.log(e.name); } // TypeError
```

Key idea: JS "overloading" means **one function that branches on `arguments.length` / `typeof`**. Rest parameters (`...args`) make this easy.

</details>

### Exercise 10 — Constructor function + prototype 🟡
Without using `class`, write a constructor function `Student(name, marks)` where:
- `average()` and `addMark(m)` live on the **prototype**, so all instances share them
- calling `Student(...)` **without `new`** still returns a proper object
- `addMark` returns `this` so calls can be chained

<details><summary>Solution</summary>

```js
function Student(name, marks = []) {
  if (!new.target) return new Student(name, marks); // called without `new`
  this.name = name;
  this.marks = [...marks];
}

Student.prototype.average = function () {
  if (this.marks.length === 0) return 0;
  return this.marks.reduce((a, b) => a + b, 0) / this.marks.length;
};

Student.prototype.addMark = function (m) {
  this.marks.push(m);
  return this; // allows chaining
};

const asha = new Student("Asha", [80, 90]);
const ravi = Student("Ravi"); // no `new`, still works

console.log(asha.average());                               // 85
console.log(ravi.addMark(70).addMark(60).average());       // 65
console.log(asha.average === ravi.average);                // true (shared on the prototype)
console.log(ravi instanceof Student);                      // true
console.log(Object.keys(asha));                            // [ 'name', 'marks' ]
```

Key idea: data goes on `this` (one copy per object), and methods go on `Constructor.prototype` (**one shared copy**). `new.target` tells you whether `new` was used.

</details>

### Exercise 11 — Deep clone 🔴
Write `deepClone(value)` that copies plain objects, arrays, `Date`, `Map` and `Set` at **every level**, and handles **circular references** (an object that points back to itself) without looping forever. Show why `{ ...obj }` is not enough.

<details><summary>Solution</summary>

```js
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value; // primitives (and functions) as they are
  if (seen.has(value)) return seen.get(value);                    // circular reference

  if (value instanceof Date) return new Date(value.getTime());

  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    value.forEach((v, k) => copy.set(deepClone(k, seen), deepClone(v, seen)));
    return copy;
  }

  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    value.forEach((v) => copy.add(deepClone(v, seen)));
    return copy;
  }

  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy); // register BEFORE recursing so cycles find it
  for (const key of Reflect.ownKeys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}

const original = {
  name: "Asha",
  joined: new Date("2026-01-15"),
  skills: ["js", { level: "intermediate" }],
  tags: new Set(["dev"]),
};
original.self = original; // circular!

const shallow = { ...original };
const deep = deepClone(original);

original.skills[1].level = "expert";

console.log(shallow.skills[1].level);              // expert       → shallow copy shares nested objects
console.log(deep.skills[1].level);                 // intermediate → deep copy is independent
console.log(deep.self === deep);                   // true         → cycle rebuilt inside the copy
console.log(deep.joined instanceof Date);          // true
console.log(deep.joined !== original.joined);      // true
console.log(deep.tags.has("dev"));                 // true
```

Key idea: recurse into every object, and use a **`WeakMap` of already-copied objects** to handle cycles. In real code, the built-in `structuredClone(value)` does most of this for you (but it can't copy functions or class prototypes).

</details>

---

## 4. OOP → [`../04-oop/`](../04-oop/)

### Exercise 12 — Bank account with private fields 🟢
Write a `class BankAccount` with:
- a truly private `#balance` (cannot be read or changed from outside)
- `deposit(amount)` / `withdraw(amount)` that reject amounts that are not positive and withdrawals larger than the balance (throw an `Error`)
- a read-only `balance` **getter**

<details><summary>Solution</summary>

```js
class BankAccount {
  #balance = 0;

  constructor(owner, opening = 0) {
    this.owner = owner;
    if (opening > 0) this.deposit(opening);
  }

  #validate(amount) { // private method
    if (typeof amount !== "number" || amount <= 0) {
      throw new Error("Amount must be a positive number");
    }
  }

  deposit(amount) {
    this.#validate(amount);
    this.#balance += amount;
    return this.#balance;
  }

  withdraw(amount) {
    this.#validate(amount);
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
    return this.#balance;
  }

  get balance() {
    return this.#balance;
  }
}

const acc = new BankAccount("Asha", 500);
acc.deposit(250);
acc.withdraw(100);
console.log(acc.balance); // 650

try {
  acc.balance = 1_000_000; // getter but no setter → TypeError in strict mode (ignored in sloppy mode)
} catch (e) {
  console.log(e.name);     // TypeError
}
console.log(acc.balance);  // 650

try { acc.withdraw(5000); } catch (e) { console.log(e.message); } // Insufficient funds
try { acc.deposit(-5); } catch (e) { console.log(e.message); }    // Amount must be a positive number
console.log(Object.keys(acc)); // [ 'owner' ] → #balance is not visible
// acc.#balance; // ❌ SyntaxError: Private field '#balance' must be declared in an enclosing class
```

Key idea: `#field` is **enforced by the language**, unlike the old `_balance` naming convention. A getter without a setter makes a property read-only.

</details>

### Exercise 13 — Inheritance and polymorphism 🟡
Create a base `class Shape` with a `name`, an `area()` that throws `"not implemented"`, and a `describe()` that uses `area()`. Make `Circle` and `Rectangle` extend it, and a `Square` that extends `Rectangle`. Then compute the total area of a mixed array of shapes.

<details><summary>Solution</summary>

```js
class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    throw new Error(`${this.constructor.name}.area() not implemented`);
  }
  describe() {
    return `${this.name} with area ${this.area().toFixed(2)}`; // calls the subclass's area()
  }
}

class Circle extends Shape {
  constructor(r) {
    super("Circle"); // must call super() before using `this`
    this.r = r;
  }
  area() {
    return Math.PI * this.r ** 2;
  }
}

class Rectangle extends Shape {
  constructor(w, h, name = "Rectangle") {
    super(name);
    this.w = w;
    this.h = h;
  }
  area() {
    return this.w * this.h;
  }
}

class Square extends Rectangle {
  constructor(side) {
    super(side, side, "Square"); // reuse the Rectangle logic
  }
}

const shapes = [new Circle(1), new Rectangle(2, 3), new Square(4)];
shapes.forEach((s) => console.log(s.describe()));
// Circle with area 3.14
// Rectangle with area 6.00
// Square with area 16.00

const total = shapes.reduce((sum, s) => sum + s.area(), 0);
console.log(total.toFixed(2));                  // 25.14
console.log(new Square(2) instanceof Shape);    // true

try { new Shape("Blob").describe(); } catch (e) { console.log(e.message); } // Shape.area() not implemented
```

Key idea: **polymorphism** means the same `describe()` call runs a different `area()` for each object. Subclasses must call `super(...)` before they use `this`.

</details>

### Exercise 14 — Build an EventEmitter class 🔴
Write a `class EventEmitter` with:
- `on(event, listener)`, which returns a function that unsubscribes
- `off(event, listener)`
- `once(event, listener)`, which runs only the first time
- `emit(event, ...args)`, which calls the listeners in order and returns `true` if there were any
- a **static** counter of how many emitters were created

<details><summary>Solution</summary>

```js
class EventEmitter {
  static count = 0;
  #listeners = new Map(); // event → array of listeners

  constructor() {
    EventEmitter.count++;
  }

  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(listener);
    return () => this.off(event, listener); // unsubscribe function
  }

  off(event, listener) {
    const list = this.#listeners.get(event);
    if (!list) return;
    const i = list.findIndex((l) => l === listener || l.original === listener);
    if (i !== -1) list.splice(i, 1);
  }

  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    wrapper.original = listener; // so off(event, listener) also works
    return this.on(event, wrapper);
  }

  emit(event, ...args) {
    const list = this.#listeners.get(event);
    if (!list || list.length === 0) return false;
    [...list].forEach((l) => l(...args)); // copy: listeners may remove themselves
    return true;
  }
}

const chat = new EventEmitter();
const unsubscribe = chat.on("message", (from, text) => console.log(`${from}: ${text}`));
chat.once("message", () => console.log("(first message received)"));

chat.emit("message", "Asha", "Hi!");
// Asha: Hi!
// (first message received)
chat.emit("message", "Ravi", "Hello!");
// Ravi: Hello!

unsubscribe();
console.log(chat.emit("message", "Asha", "Anyone?")); // false (no listeners left)

new EventEmitter();
console.log(EventEmitter.count); // 2
```

Key idea: keep a **Map of event → listener array**. `once` wraps the listener in a function that removes itself. Copy the array before looping, because listeners can change it while `emit` runs.

</details>

---

## 5. Asynchronous JavaScript → [`../05-asynchronous-javascript/`](../05-asynchronous-javascript/)

### Exercise 15 — From callback to promise 🟢
Here is a callback-style function:

```js
function loadUser(id, callback) {
  setTimeout(() => {
    if (id <= 0) callback(new Error("Invalid id"));
    else callback(null, { id, name: id === 1 ? "Asha" : "Ravi" });
  }, 100);
}
```

1. Write `sleep(ms)` that returns a promise which resolves after `ms`.
2. Write `loadUserAsync(id)` that wraps `loadUser` in a promise.
3. Use both with `async/await`.

<details><summary>Solution</summary>

```js
function loadUser(id, callback) {
  setTimeout(() => {
    if (id <= 0) callback(new Error("Invalid id"));
    else callback(null, { id, name: id === 1 ? "Asha" : "Ravi" });
  }, 100);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function loadUserAsync(id) {
  return new Promise((resolve, reject) => {
    loadUser(id, (err, user) => (err ? reject(err) : resolve(user)));
  });
}

async function main() {
  await sleep(50);
  const user = await loadUserAsync(1);
  console.log(user.name); // Asha

  try {
    await loadUserAsync(0);
  } catch (err) {
    console.log("Failed:", err.message); // Failed: Invalid id
  }
}

main();
```

Key idea: `new Promise((resolve, reject) => …)` turns **"error-first" callbacks** into promises. (Node also has `util.promisify` for this.)

</details>

### Exercise 16 — Event loop: predict the output order 🟡
Write down the order in which the numbers are printed, then explain why.

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
queueMicrotask(() => console.log("4"));
(async () => {
  console.log("5");
  await null;
  console.log("6");
})();
console.log("7");
```

<details><summary>Solution</summary>

```js
console.log("1");                                  // sync
setTimeout(() => console.log("2"), 0);             // macrotask (timer queue)
Promise.resolve().then(() => console.log("3"));    // microtask #1
queueMicrotask(() => console.log("4"));            // microtask #2
(async () => {
  console.log("5");                                // sync: an async body runs immediately up to the first await
  await null;
  console.log("6");                                // microtask #3 (the code after await)
})();
console.log("7");                                  // sync

// Output: 1 5 7 3 4 6 2
```

Key idea: **all synchronous code first** → then **every microtask** (promises, `await` continuations, `queueMicrotask`) in the order they were queued → then the **next macrotask** (`setTimeout`). A 0 ms timer still waits for the microtasks.

</details>

### Exercise 17 — Sequential vs parallel `await` 🟡
`fetchScore(name)` takes 100 ms. Fetch scores for `["Asha", "Ravi", "Meena"]`:
1. **sequentially** (one after another), and
2. **in parallel**.

Time both. Then explain why `forEach(async …)` is the wrong tool here.

<details><summary>Solution</summary>

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scores = { Asha: 91, Ravi: 78, Meena: 85 };

async function fetchScore(name) {
  await sleep(100);
  return scores[name];
}

const names = ["Asha", "Ravi", "Meena"];
const roundTo100 = (ms) => Math.round(ms / 100) * 100;

async function sequential() {
  const result = [];
  for (const name of names) {
    result.push(await fetchScore(name)); // waits for each one before starting the next
  }
  return result;
}

async function parallel() {
  return Promise.all(names.map((name) => fetchScore(name))); // all start at once
}

async function main() {
  let t = Date.now();
  console.log(await sequential(), `~${roundTo100(Date.now() - t)}ms`); // [ 91, 78, 85 ] ~300ms

  t = Date.now();
  console.log(await parallel(), `~${roundTo100(Date.now() - t)}ms`);   // [ 91, 78, 85 ] ~100ms

  // ❌ forEach ignores the promises its callback returns, so nothing waits:
  const wrong = [];
  names.forEach(async (name) => wrong.push(await fetchScore(name)));
  console.log(wrong); // [] → still empty, forEach did not wait
}

main();
```

Key idea: `await` inside `for…of` runs the tasks **one after another**, while `Promise.all(arr.map(…))` runs them **at the same time**. `forEach` does not wait for async callbacks.

</details>

### Exercise 18 — Retry with exponential backoff 🔴
Write `retry(fn, { retries = 3, delay = 100, factor = 2 })`, which calls the async function `fn`. If it rejects, wait `delay` ms and try again, doubling the wait each time (`100 → 200 → 400`). After `retries` failed **retries**, reject with the last error. Test it with a fake function that fails twice and then succeeds.

<details><summary>Solution</summary>

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(fn, { retries = 3, delay = 100, factor = 2 } = {}) {
  let wait = delay;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(attempt); // `return await` so the catch below sees the rejection
    } catch (err) {
      if (attempt >= retries) throw err; // out of retries
      console.log(`attempt ${attempt + 1} failed (${err.message}), retrying in ${wait}ms`);
      await sleep(wait);
      wait *= factor;
    }
  }
}

// Fake flaky API: fails on the first 2 calls
let calls = 0;
async function flakyFetch() {
  calls++;
  if (calls <= 2) throw new Error("Network error");
  return { status: 200, data: "Asha's profile" };
}

async function main() {
  const res = await retry(flakyFetch, { retries: 3, delay: 50 });
  console.log(res.data, "after", calls, "calls");
  // attempt 1 failed (Network error), retrying in 50ms
  // attempt 2 failed (Network error), retrying in 100ms
  // Asha's profile after 3 calls

  try {
    await retry(() => Promise.reject(new Error("Server down")), { retries: 1, delay: 10 });
  } catch (err) {
    console.log("Gave up:", err.message);
    // attempt 1 failed (Server down), retrying in 10ms
    // Gave up: Server down
  }
}

main();
```

Key idea: put `try { return await fn() }` inside a loop and `await sleep(wait)` between attempts. Without the `await` in `return await`, the rejection would **skip the `catch`**.

</details>

---

## 6. Exception Handling → [`../06-exception-handling/`](../06-exception-handling/)

### Exercise 19 — Safe JSON parse with `finally` 🟢
Write `safeParse(json, fallback)` that returns the parsed value, or `fallback` if the JSON is invalid (log the error's name). Use `finally` to count how many times it was called, whether it succeeded or failed.

<details><summary>Solution</summary>

```js
let parseCalls = 0;

function safeParse(json, fallback = null) {
  try {
    return JSON.parse(json);
  } catch (err) {
    console.log(`${err.name} caught`); // SyntaxError
    return fallback;
  } finally {
    parseCalls++; // runs after return AND after catch
  }
}

console.log(safeParse('{"name":"Asha"}').name); // Asha
console.log(safeParse("{bad json}", {}));        // SyntaxError caught, then {}
console.log(safeParse(undefined, "none"));       // SyntaxError caught, then none
console.log(parseCalls);                         // 3
```

Key idea: `finally` **always** runs, even after a `return` in `try` or `catch`. Catch only where you can actually handle the error (here: by returning a fallback).

</details>

### Exercise 20 — The invalid sort argument `TypeError` 🟡
Asha wrote `[3, 1, 2].sort("desc")` and got a `TypeError`.
1. Explain the error.
2. Write `sortNumbers(arr, order = "asc")` that returns a **new** sorted array, accepts only `"asc"`/`"desc"`, and throws a `RangeError` for anything else.
3. Show why `[10, 9, 1].sort()` gives a surprising result.

<details><summary>Solution</summary>

```js
try {
  [3, 1, 2].sort("desc");
} catch (err) {
  console.log(err.name); // TypeError
  // sort() only accepts a compare FUNCTION (or nothing), not a string
}

function sortNumbers(arr, order = "asc") {
  if (order !== "asc" && order !== "desc") {
    throw new RangeError(`order must be "asc" or "desc", got "${order}"`);
  }
  const compare = order === "asc" ? (a, b) => a - b : (a, b) => b - a;
  return [...arr].sort(compare); // copy first: sort() mutates
}

const nums = [10, 9, 1, 25];
console.log([10, 9, 1].sort());          // [ 1, 10, 9 ] → compared as strings!
console.log(sortNumbers(nums));          // [ 1, 9, 10, 25 ]
console.log(sortNumbers(nums, "desc"));  // [ 25, 10, 9, 1 ]
console.log(nums);                       // [ 10, 9, 1, 25 ] → original unchanged

try { sortNumbers(nums, "up"); } catch (e) { console.log(e.name + ": " + e.message); }
// RangeError: order must be "asc" or "desc", got "up"
```

Key idea: `sort()` needs a **compare function** `(a, b) => a - b` for numbers, because by default it compares items as **strings**. Use `TypeError` for the wrong type and `RangeError` for a value outside the allowed set. (`toSorted()` returns a sorted copy too.)

</details>

### Exercise 21 — Custom error classes and error chaining 🔴
Build a small sign-up validator:
1. A base `AppError extends Error` that sets `name` automatically and takes an optional `cause`.
2. `ValidationError extends AppError` with a `field` property.
3. `validateUser(user)` throws `ValidationError` for a missing name or an age outside 13–120.
4. `registerUser(user)` (async) catches **only** `ValidationError`, wraps it in `AppError("Registration failed", { cause })`, and lets any other error pass through unchanged.

<details><summary>Solution</summary>

```js
class AppError extends Error {
  constructor(message, options) {
    super(message, options); // options.cause is supported natively (ES2022)
    this.name = this.constructor.name; // "AppError", "ValidationError", …
  }
}

class ValidationError extends AppError {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}

function validateUser(user) {
  if (!user.name?.trim()) throw new ValidationError("name", "Name is required");
  if (!Number.isInteger(user.age) || user.age < 13 || user.age > 120) {
    throw new ValidationError("age", "Age must be between 13 and 120");
  }
  return true;
}

async function registerUser(user) {
  try {
    validateUser(user);
    return `Registered ${user.name}`;
  } catch (err) {
    if (err instanceof ValidationError) {
      throw new AppError("Registration failed", { cause: err });
    }
    throw err; // not ours to handle → rethrow unchanged
  }
}

async function main() {
  console.log(await registerUser({ name: "Asha", age: 21 })); // Registered Asha

  try {
    await registerUser({ name: "Ravi", age: 7 });
  } catch (err) {
    console.log(err.name, "-", err.message);             // AppError - Registration failed
    console.log(err.cause.name, "-", err.cause.field);   // ValidationError - age
    console.log(err.cause instanceof AppError);          // true
  }

  try {
    await registerUser(null); // reading null.name → TypeError, not a ValidationError
  } catch (err) {
    console.log(err.name); // TypeError → passed through unchanged
  }
}

main();
```

Key idea: subclass `Error`, set `name`, add your own fields, and check with **`instanceof`**. Wrap low-level errors with `{ cause }` so the original stays available, and **rethrow** anything you didn't expect.

</details>

---

## 7. DOM → [`../07-dom/`](../07-dom/)

### Exercise 22 — Click counter 🟢
Build a page with a heading showing `Count: 0` and three buttons: **+1**, **−1** and **Reset**. The count must never go below 0, and the **−1** button should be disabled when the count is 0.

<details><summary>Solution</summary>

```html
<h1 id="label">Count: 0</h1>
<button id="inc">+1</button>
<button id="dec" disabled>−1</button>
<button id="reset">Reset</button>

<script>
  let count = 0;
  const label = document.getElementById("label");
  const decBtn = document.querySelector("#dec");

  function render() {
    label.textContent = `Count: ${count}`; // textContent, not innerHTML, for plain text
    decBtn.disabled = count === 0;
  }

  document.getElementById("inc").addEventListener("click", () => {
    count++;
    render();
  });
  decBtn.addEventListener("click", () => {
    count = Math.max(0, count - 1);
    render();
  });
  document.getElementById("reset").addEventListener("click", () => {
    count = 0;
    render();
  });
</script>
```

Key idea: keep the **state in a variable** and have one `render()` function that updates the DOM from it, instead of reading the number back out of the page.

</details>

### Exercise 23 — To-do list with event delegation 🟡
Build a to-do list:
- an input + **Add** button (Enter also adds), ignoring empty text
- each item has a **✕** delete button; clicking the item text toggles a `done` class
- use **one** click listener on the `<ul>` (event delegation), not one per item
- user text must not be interpreted as HTML

<details><summary>Solution</summary>

```html
<style>
  .done { text-decoration: line-through; color: gray; }
</style>

<form id="todo-form">
  <input id="todo-input" placeholder="New task" autocomplete="off" />
  <button type="submit">Add</button>
</form>
<ul id="todo-list"></ul>

<script>
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading; Enter submits the form for us
    const text = input.value.trim();
    if (!text) return;

    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "text";
    span.textContent = text; // safe: "<b>hi</b>" shows as text, not bold
    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "✕";

    li.append(span, " ", del);
    list.append(li);
    input.value = "";
    input.focus();
  });

  // ONE listener handles every item, including ones added later
  list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li || !list.contains(li)) return;

    if (e.target.matches(".delete")) {
      li.remove();
    } else if (e.target.matches(".text")) {
      e.target.classList.toggle("done");
    }
  });
</script>
```

Key idea: events **bubble up**, so a single listener on the parent can handle clicks on any child. Use `e.target.closest()` / `matches()` to find which child was clicked. This also works for items added later.

</details>

### Exercise 24 — Custom events between components 🔴
Two parts of a page should not know about each other:
- a **cart button** area that, when clicked, fires a custom `cart:add` event with `{ id, name, price }` in `detail`
- a **cart summary** that listens for `cart:add` on `document` and shows `"3 items — ₹750"`

Make the event **bubble** from the button up to `document`, and let a listener **cancel** it with `preventDefault()` (for example, out-of-stock items).

<details><summary>Solution</summary>

```html
<div id="products">
  <button data-id="1" data-name="Notebook" data-price="250">Add Notebook</button>
  <button data-id="2" data-name="Pen" data-price="50">Add Pen</button>
  <button data-id="3" data-name="Bag" data-price="900" data-stock="0">Add Bag</button>
</div>
<p id="summary">0 items — ₹0</p>
<p id="message"></p>

<script>
  // --- Component 1: product buttons (only dispatches events) ---
  document.getElementById("products").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;

    const event = new CustomEvent("cart:add", {
      detail: {
        id: Number(btn.dataset.id),
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
        inStock: btn.dataset.stock !== "0",
      },
      bubbles: true,    // travels up to document
      cancelable: true, // allows preventDefault()
    });

    const notCancelled = btn.dispatchEvent(event); // false if someone called preventDefault()
    document.getElementById("message").textContent = notCancelled
      ? `${event.detail.name} added`
      : `${event.detail.name} is out of stock`;
  });

  // --- Component 2: stock guard (can cancel the event) ---
  document.addEventListener("cart:add", (e) => {
    if (!e.detail.inStock) e.preventDefault();
  });

  // --- Component 3: cart summary (only listens) ---
  const cart = [];
  document.addEventListener("cart:add", (e) => {
    if (e.defaultPrevented) return; // respect the stock guard
    cart.push(e.detail);
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    document.getElementById("summary").textContent = `${cart.length} items — ₹${total}`;
  });
</script>
```

Key idea: `new CustomEvent(name, { detail, bubbles, cancelable })` + `dispatchEvent` lets parts of a page **talk without referencing each other**. `dispatchEvent` returns `false` when a listener called `preventDefault()`.

</details>

---

## 8. Advanced Topics → [`../08-advanced-topics/`](../08-advanced-topics/)

### Exercise 25 — Closure counter 🟢
Write `createCounter(start = 0, step = 1)` that returns an object with `increment()`, `decrement()`, `reset()` and `value()`. The count must be **private**: it should be impossible to change it except through these methods. Two counters must not share state.

<details><summary>Solution</summary>

```js
function createCounter(start = 0, step = 1) {
  let count = start; // lives in the closure, not on the object

  return {
    increment() { count += step; return count; },
    decrement() { count -= step; return count; },
    reset()     { count = start; return count; },
    value()     { return count; },
  };
}

const a = createCounter();
const b = createCounter(100, 10);

a.increment();
a.increment();
b.decrement();

console.log(a.value()); // 2
console.log(b.value()); // 90  → separate closures, separate counts
console.log(a.count);   // undefined → no way to reach `count` directly
console.log(a.reset()); // 0
```

Key idea: a **closure** is a function that remembers the variables of the scope where it was created. Each call to `createCounter` creates a **new** scope, so every counter gets its own private `count`.

</details>

### Exercise 26 — Hoisting and scope: predict the output 🟡
Write down what each `console.log` prints, then check.

```js
console.log(typeof greet);
console.log(a);
var a = 1;
function greet() {}

try { console.log(b); } catch (e) { console.log(e.name); }
let b = 2;

var x = "global";
function show() {
  console.log(x);
  var x = "local";
}
show();

for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));
```

<details><summary>Solution</summary>

```js
console.log(typeof greet); // function   → function declarations are hoisted WITH their body
console.log(a);            // undefined  → `var` is hoisted but its value is not
var a = 1;
function greet() {}

try { console.log(b); } catch (e) { console.log(e.name); } // ReferenceError → `let` is in the TDZ
let b = 2;

var x = "global";
function show() {
  console.log(x);          // undefined  → the local `var x` is hoisted and hides the global one
  var x = "local";
}
show();

for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i)); // var 3, var 3, var 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j)); // let 0, let 1, let 2
```

Key idea: `var` is **function-scoped** and hoisted as `undefined`. `let`/`const` are **block-scoped** and stay in the *temporal dead zone* until their line runs. `let` in a `for` loop creates a **new binding each iteration**.

</details>

### Exercise 27 — Debounce 🟡
Write `debounce(fn, wait)`. It returns a function that, however many times it is called, runs `fn` only **once**, `wait` ms after the **last** call, with the latest arguments and the right `this`. Add a `.cancel()` method. Test it with simulated typing in a search box.

<details><summary>Solution</summary>

```js
function debounce(fn, wait) {
  let timerId = null;

  function debounced(...args) {
    clearTimeout(timerId); // forget the previous pending call
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args); // keep `this` and the latest arguments
    }, wait);
  }

  debounced.cancel = () => {
    clearTimeout(timerId);
    timerId = null;
  };
  return debounced;
}

const search = debounce((q) => console.log(`Searching for "${q}"`), 100);

// Simulate typing "java" quickly: one keystroke every 30 ms
["j", "ja", "jav", "java"].forEach((q, i) => setTimeout(() => search(q), i * 30));
// ...only once, 100 ms after the last keystroke:
// Searching for "java"

const save = debounce(() => console.log("saved"), 50);
save();
save.cancel(); // nothing is logged for this one
```

Key idea: every call **clears the previous timer and starts a new one**, so `fn` only runs after the calls stop for `wait` ms. (Throttle is different: it runs at most once **per** interval while the calls keep coming.)

</details>

### Exercise 28 — Memoize and curry (higher-order functions) 🔴
1. Write `memoize(fn)` that caches results by arguments, and use it to make a recursive `fibonacci(50)` instant. Count how many real calls happen.
2. Write `curry(fn)` that lets a function be called with its arguments **one or several at a time**: `add3(1)(2)(3)`, `add3(1, 2)(3)` and `add3(1)(2, 3)` all give `6`.

<details><summary>Solution</summary>

```js
// 1. memoize
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

let realCalls = 0;
const fibonacci = memoize((n) => {
  realCalls++;
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2); // recursive calls also hit the cache
});

console.log(fibonacci(50)); // 12586269025
console.log(realCalls);     // 51 → once per n from 0 to 50 (without memo: billions of calls)

// 2. curry
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args); // enough arguments → call the real function
    }
    return (...more) => curried.apply(this, [...args, ...more]); // wait for more
  };
}

const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3)); // 6
console.log(add3(1, 2)(3)); // 6
console.log(add3(1)(2, 3)); // 6

const greet = curry((greeting, name) => `${greeting}, ${name}!`);
const sayHi = greet("Hi"); // partially applied
console.log(sayHi("Asha")); // Hi, Asha!
console.log(sayHi("Ravi")); // Hi, Ravi!
```

Key idea: both are **higher-order functions**: they take a function and return a new one, and use a closure to remember state (`cache`, or the arguments collected so far). `fn.length` tells `curry` how many arguments to wait for.

</details>

---

## Common mistakes / gotchas
- Using `==` and `||` where `===` and `??` were meant (Ex 2). `0`, `""` and `NaN` are all falsy.
- Calling `sort()` without a compare function on numbers, and forgetting that `sort()`/`reverse()` **mutate** the array (Ex 20). Copy first or use `toSorted()`.
- `{ ...obj }` and `Object.assign` are **shallow** copies, so nested objects are still shared (Ex 11).
- `forEach(async …)` does not wait. Use `for…of` + `await` or `Promise.all` (Ex 17).
- `return fn()` instead of `return await fn()` inside `try` means the rejection skips your `catch` (Ex 18).
- Building DOM from user text with `innerHTML` opens the door to XSS. Use `textContent` / `createElement` (Ex 23).
- `var` in loops + callbacks: every callback sees the final value. Use `let` (Ex 26).
- Changing built-in prototypes (Ex 8) is fine for practice but should be avoided in real code.

## My doubts / to revisit
- [ ] Redo Ex 16 and Ex 26 (output puzzles) from memory in a week
- [ ] Write `throttle` and compare it with `debounce` (Ex 27)
- [ ] Extend `deepClone` (Ex 11) to keep property descriptors / getters, and compare with `structuredClone`
- [ ] Add a concurrency limit to Ex 17 (run at most 2 fetches at a time)

## Progress

**JavaScript Basics**
- [ ] 1. Grade from marks
- [ ] 2. Predict the output: coercion and equality
- [ ] 3. Palindrome number without strings
- [ ] 4. Primes up to N with nested loops

**Array & String**
- [ ] 5. Title Case
- [ ] 6. Word frequency with `reduce`
- [ ] 7. Flatten a nested array (no `.flat()`)
- [ ] 8. Write your own `reduce` (polyfill)

**Function & Object**
- [ ] 9. "Overloading" by checking arguments
- [ ] 10. Constructor function + prototype
- [ ] 11. Deep clone

**OOP**
- [ ] 12. Bank account with private fields
- [ ] 13. Inheritance and polymorphism
- [ ] 14. Build an EventEmitter class

**Asynchronous JavaScript**
- [ ] 15. From callback to promise
- [ ] 16. Event loop: predict the output order
- [ ] 17. Sequential vs parallel `await`
- [ ] 18. Retry with exponential backoff

**Exception Handling**
- [ ] 19. Safe JSON parse with `finally`
- [ ] 20. The invalid sort argument `TypeError`
- [ ] 21. Custom error classes and error chaining

**DOM**
- [ ] 22. Click counter
- [ ] 23. To-do list with event delegation
- [ ] 24. Custom events between components

**Advanced Topics**
- [ ] 25. Closure counter
- [ ] 26. Hoisting and scope: predict the output
- [ ] 27. Debounce
- [ ] 28. Memoize and curry (higher-order functions)
