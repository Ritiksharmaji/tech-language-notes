# Function Expression in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-function-expression/
**Date studied:** 2026-12-07

## Key points
- A **function expression** creates a function **as part of an expression** — usually the right side of `=`, an argument, or a return value.
- Compare with a **function declaration**, which is a standalone statement starting with `function`.

```js
function declared(a) { return a; }          // declaration (statement)
const expressed = function (a) { return a; };  // expression (value)
const arrow = (a) => a;                      // arrow = expression too
```

- Can be **anonymous** or **named**. The name of a named function expression (NFE) is visible **only inside** the function → good for recursion and clearer stack traces.
- Where they're used: storing in variables/objects, **callbacks** (`setTimeout`, `map`, event handlers), **IIFEs**, functions built at runtime (factories / closures).
- Hoisting difference (the article simplifies this — "not hoisted" depends on the keyword) (my addition):

| Defined with | Call **before** the line | Error |
|---|---|---|
| `function f() {}` | ✅ works — whole function is hoisted | — |
| `const f = function () {}` / `let` | ❌ | `ReferenceError` (temporal dead zone) |
| `var f = function () {}` | ❌ | `TypeError: f is not a function` (`f` is `undefined`) |

- Declaration vs expression:

| | Declaration | Expression |
|---|---|---|
| Hoisted with body | ✅ | ❌ |
| Name required | ✅ | ❌ (optional) |
| Can be passed / returned inline | ❌ (must define first) | ✅ |
| Can be run immediately (IIFE) | ❌ | ✅ |
| Can be chosen conditionally at runtime | awkward | ✅ `const f = cond ? a : b` |

- **Arrow functions** are a shorter kind of function expression: implicit return for one expression, **lexical `this`** (inherits it from the surrounding code), no own `arguments`, can't be used with `new` (my addition: last two points).

## Example
```js
// 1. anonymous function expression stored in a variable
const greet = function (name) {
  return `Hi ${name}`;
};
console.log(greet("Asha"));             // Hi Asha
console.log(greet.name);                // greet  (name inferred from the variable)

// 2. named function expression → name usable only inside
const countdown = function tick(n) {
  return n === 0 ? "liftoff" : `${n} ` + tick(n - 1);
};
console.log(countdown(3));              // 3 2 1 liftoff
console.log(typeof tick);               // undefined  (not visible outside)

// 3. hoisting: declaration works early, expression doesn't
console.log(early(2));                  // 4
function early(x) {
  return x * 2;
}
// console.log(late(2));                // ❌ ReferenceError: Cannot access 'late' before initialization
const late = function (x) {
  return x * 2;
};

// 4. as a callback
const prices = [100, 250, 40];
const withTax = prices.map(function (p) {
  return p * 1.1;
});
console.log(withTax.map(Math.round));   // [ 110, 275, 44 ]

// 5. IIFE → runs once, keeps its variables private
const config = (function () {
  const secret = "s3cr3t";
  return { hasSecret: secret.length > 0 };
})();
console.log(config);                    // { hasSecret: true }

// 6. chosen at runtime
const isMember = true;
const discount = isMember
  ? function (p) { return p * 0.9; }
  : function (p) { return p; };
console.log(discount(200));             // 180

// 7. arrow functions: lexical `this` vs regular `this`
const team = {
  name: "Ravi's team",
  members: ["Asha", "Ravi"],
  listArrow() {
    return this.members.map((m) => `${m} @ ${this.name}`);   // arrow sees team's `this`
  },
  listRegular() {
    return this.members.map(function (m) {
      return `${m} @ ${this?.name}`;                        // own `this` → not team
    });
  },
};
console.log(team.listArrow());   // [ "Asha @ Ravi's team", "Ravi @ Ravi's team" ]
console.log(team.listRegular()); // [ 'Asha @ undefined', 'Ravi @ undefined' ]

// 8. arrows can't be constructors
const Maker = () => {};
// new Maker();                         // ❌ TypeError: Maker is not a constructor

// 9. callback with setTimeout (runs after the rest of the file)
setTimeout(function () {
  console.log("timer done");            // timer done (printed last)
}, 0);
```

## Common mistakes / gotchas
- Calling a `const`/`let` function expression before its line → `ReferenceError`. Order your code, or use a declaration.
- `function () {}()` at the start of a line is a **SyntaxError** — the parser reads it as a declaration. Wrap it: `(function () {})()`.
- Missing semicolon before an IIFE can glue it to the previous line: `const a = 1\n(function(){})()` → tries to call `1` (my addition).
- A regular `function` callback inside a method **loses `this`** (example 7). Use an arrow, or `.bind(this)`.
- Don't use arrows as **object methods** if you need `this` to be the object — `{ n: 1, get: () => this.n }` won't work.
- The article claims expressions "avoid polluting the global namespace" — a top-level `const f = function(){}` is still a top-level binding; only an IIFE or a module truly keeps things private.

## My doubts / to revisit
- [ ] Hoisting and the temporal dead zone in depth — [Hoisting](../08-advanced-topics/02-hoisting.md)
- [ ] When to pick declaration vs `const` + arrow as a team style rule
