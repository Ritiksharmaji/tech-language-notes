# Function Overloading in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/function-overloading-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Overloading (Java, C++) = **several functions with the same name**, picked by the **number or types** of arguments.
- **JavaScript does not support it.** A function name is just a binding to one function object, so a second declaration with the same name **replaces** the first — the last one wins, for *every* call.
- Why it can't work: JS never checks argument count or types. Missing args become `undefined`, extra args are ignored — so there's nothing to choose an overload by.
- In ES modules or inside blocks in strict mode, a duplicate declaration is a **SyntaxError** instead of a silent overwrite (my addition). Inside a normal function body or a classic script, it's silently replaced.
- **Emulating it** = write **one** function that looks at its inputs and branches. Ways to do it:

| Technique | Check with | Good for |
|---|---|---|
| Argument count | `args.length` (rest param) or `arguments.length` | "1 arg vs 2 args" |
| Argument type | `typeof`, `Array.isArray`, `instanceof` | "string vs number vs array" |
| Default parameters (my addition) | — | optional trailing args |
| Options object (my addition) | destructuring with defaults | many optional settings, any order |
| Separate names (my addition) | — | when the cases are really different jobs: `findById`, `findByName` |

- Prefer `...args` over the old `arguments` object — `args` is a real array and also works in arrow functions (my addition).
- TypeScript adds **overload signatures** for typing, but the compiled JS is still a single function with branches → [TS Function Overloading](../../../typescript/geeksforgeeks-notes/02-functions/06-function-overloading.md).

## Example
```js
// 1. the problem: last declaration wins
function demoLastWins() {
  function describe(name) {
    return `Name: ${name}`;
  }
  function describe(name, city) {          // silently replaces the one above
    return `Name: ${name}, City: ${city}`;
  }
  return describe("Asha");
}
console.log(demoLastWins());               // Name: Asha, City: undefined

// 2. emulate by argument count (rest parameter)
function area(...args) {
  if (args.length === 1) return Math.round(Math.PI * args[0] ** 2);  // circle
  if (args.length === 2) return args[0] * args[1];                   // rectangle
  throw new TypeError(`area() expects 1 or 2 numbers, got ${args.length}`);
}
console.log(area(2));                      // 13
console.log(area(4, 5));                   // 20
// area();                                 // ❌ TypeError: area() expects 1 or 2 numbers, got 0

// 3. emulate by argument type
function format(value) {
  if (typeof value === "number") return value.toFixed(2);
  if (typeof value === "string") return value.trim().toUpperCase();
  if (Array.isArray(value)) return value.map(format).join(" | ");
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value);
}
console.log(format(3.14159));              // 3.14
console.log(format("  ravi "));            // RAVI
console.log(format([1, " asha"]));         // 1.00 | ASHA
console.log(format(new Date(Date.UTC(2026, 11, 7))));   // 2026-12-07
console.log(format(null));                 // null

// 4. default parameters cover "optional" overloads
function greet(name, greeting = "Hello") {
  return `${greeting}, ${name}!`;
}
console.log(greet("Asha"));                // Hello, Asha!
console.log(greet("Ravi", "Namaste"));     // Namaste, Ravi!

// 5. options object → one signature, many combinations
function createUser({ name, role = "student", active = true } = {}) {
  return `${name} (${role}, ${active ? "active" : "inactive"})`;
}
console.log(createUser({ name: "Asha" }));                  // Asha (student, active)
console.log(createUser({ name: "Ravi", active: false }));   // Ravi (student, inactive)

// 6. dispatcher method in a class (same idea as the article, written my way)
class Calculator {
  add(...args) {
    if (args.length === 1 && Array.isArray(args[0])) {
      return args[0].reduce((sum, n) => sum + n, 0);
    }
    if (args.every((a) => typeof a === "number")) {
      return args.reduce((sum, n) => sum + n, 0);
    }
    return args.join("");                  // fall back to string join
  }
}
const calc = new Calculator();
console.log(calc.add(1, 2, 3));            // 6
console.log(calc.add([10, 20]));           // 30
console.log(calc.add("Java", "Script"));   // JavaScript
```

## Common mistakes / gotchas
- Expecting the "right" version to run because you wrote two functions with the same name — only the last one exists.
- `typeof null === "object"` and `typeof [] === "object"` — check `null` and arrays **before** a generic object check.
- `arguments` doesn't exist in arrow functions (it refers to the outer function's, or throws `ReferenceError` at top level of a module).
- Branching on `args.length` breaks if someone passes `undefined` explicitly: `area(2, undefined)` counts as **2** args → `NaN`.
- The article's dispatcher re-creates its inner helper functions on **every call** and returns `undefined` for unknown input — throw a clear error instead (as in `area`).
- The article mentions rest parameters but never shows them; they're the modern replacement for `arguments`.

## My doubts / to revisit
- [ ] Is a "dispatcher" or separate function names better for readability in real code?
- [ ] How TS overload signatures map to this — compare with [TS Function Overloading](../../../typescript/geeksforgeeks-notes/02-functions/06-function-overloading.md)
