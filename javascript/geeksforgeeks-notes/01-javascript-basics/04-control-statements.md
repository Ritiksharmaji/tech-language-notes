# Control Statements in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/control-statements-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Control statements decide **which** code runs and **how many times** — without them code just runs top to bottom once.
- Three families: **conditionals** (choose), **loops** (repeat), **jumps** (`break`, `continue`, `return`).

### Conditionals
| Statement | Use when |
|---|---|
| `if` | run a block only if a condition is truthy |
| `if…else` | two branches |
| `if…else if…else` | several ranges/conditions, checked **top to bottom**, first match wins |
| `switch` | one value compared against many fixed cases |
| `cond ? a : b` | choosing between two **values** (it's an expression) |

- `if` accepts any value — it's converted to boolean (truthy/falsy, see [`03-operators.md`](03-operators.md)).
- `switch` compares with **`===`** (my addition) — `"1"` will not match `case 1`.
- Without `break`, a matching `case` **falls through** into the next ones. Sometimes useful for grouping cases.
- `default` runs when nothing matches (can be anywhere, usually last).

### Loops
| Loop | Use when |
|---|---|
| `for (init; cond; step)` | you know the count / need the index |
| `while (cond)` | repeat until something changes, count unknown; may run **0** times |
| `do { } while (cond)` | must run **at least once** |
| `for…of` (my addition) | loop over **values** of an iterable (array, string, Map, Set) |
| `for…in` (my addition) | loop over **keys** of an object |
| `arr.forEach(fn)` (my addition) | callback per element; can't `break` |

### Jumps (my addition — the article only names them)
- `break` — leave the loop / `switch` right now.
- `continue` — skip the rest of this iteration, go to the next.
- **Labels** — `outer: for (...)` then `break outer` to exit nested loops.
- `return` — leaves the whole function (and its loops).

## Example
```js
// if / else if / else — first true branch wins
function grade(marks) {
  if (marks >= 90) return "A";
  else if (marks >= 75) return "B";
  else if (marks >= 50) return "C";
  else return "Fail";
}
console.log(grade(95), grade(80), grade(40)); // A B Fail

// ternary for picking a value
const temp = 31;
const feel = temp > 30 ? "hot" : "pleasant";
console.log(feel); // hot

// switch uses ===, and fall-through groups cases
function dayType(day) {
  switch (day) {
    case "Sat":
    case "Sun":
      return "weekend";      // Sat falls through to here
    case "Mon":
      return "ugh, Monday";
    default:
      return "weekday";
  }
}
console.log(dayType("Sun"), dayType("Mon"), dayType("Wed")); // weekend ugh, Monday weekday

const code = "1";
switch (code) {
  case 1:
    console.log("number one");
    break;
  default:
    console.log("no match — '1' !== 1"); // no match — '1' !== 1
}

// accidental fall-through (forgot break)
let level = 1;
switch (level) {
  case 1:
    console.log("level 1");
  case 2:
    console.log("level 2 (oops, fell through)");
    break;
  case 3:
    console.log("level 3");
}
// level 1
// level 2 (oops, fell through)

// for
let sum = 0;
for (let i = 1; i <= 5; i++) sum += i;
console.log(sum); // 15

// while — may run zero times
let tries = 0;
while (tries < 3) tries++;
console.log(tries); // 3

// do...while — runs once even though the condition is false
let k = 10;
do {
  console.log("ran once, k =", k); // ran once, k = 10
} while (k < 5);

// for...of (values) vs for...in (keys)
const names = ["Asha", "Ravi"];
for (const name of names) console.log(name); // Asha, then Ravi
const marks = { Asha: 88, Ravi: 72 };
for (const key in marks) console.log(key, marks[key]); // Asha 88, then Ravi 72

// break and continue
const odds = [];
for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) continue; // skip evens
  if (i > 7) break;          // stop completely
  odds.push(i);
}
console.log(odds); // [ 1, 3, 5, 7 ]

// labelled break out of nested loops
outer: for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (r * c === 2) {
      console.log("found at", r, c); // found at 1 2
      break outer;
    }
  }
}

// forEach can't be stopped with break
// [1, 2, 3].forEach((x) => { if (x === 2) break; }); // ❌ SyntaxError: Illegal break statement
```

## Common mistakes / gotchas
- **Order of `else if`** matters — `if (marks >= 50)` placed first would catch 95 too.
- **Missing `break` in `switch`** → silent fall-through (see example). Returning from each case avoids it.
- **`switch` is strict** — input from forms/URLs is a *string*; convert with `Number()` first.
- **`=` inside a condition** — `if (x = 0)` assigns and is falsy; use `===`.
- **Infinite loops** — forgetting `i++` or updating the wrong variable in `while`.
- **`for…in` on arrays** — gives string keys (`"0"`, `"1"`) and also inherited/extra props. Use `for…of` for arrays.
- **`var` in a `for` loop** leaks outside and is shared by callbacks — use `let`.
- `forEach` ignores `break`/`continue` (`return` only skips the current item). Use `for…of`, or `some`/`every`/`find` if you need to stop early.
- The article's ternary section says "in some programming languages" — JS definitely has it, and it's an expression you can assign (`const x = c ? a : b`).

## My doubts / to revisit
- [ ] `switch (true)` pattern for ranges — is it readable or a hack?
- [ ] Looping over objects: `Object.entries()` + `for…of` vs `for…in` — revisit in `03-function-and-object`
