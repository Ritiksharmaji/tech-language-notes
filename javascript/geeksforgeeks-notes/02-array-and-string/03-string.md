# Strings in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-strings/
**Date studied:** 2026-12-07

## Key points
- A string is a sequence of characters (text). There's **no separate `char` type** — one character is just a string of length 1.
- Strings are **immutable**: every method returns a **new** string; you can't change a character in place.
- Indexes are **zero-based**, like arrays.

### Creating strings
| Way | Example | Note |
|---|---|---|
| Single / double quotes | `'Asha'`, `"Asha"` | identical — pick one style and stick to it |
| Template literal | `` `Hi ${name}` `` | interpolation + real multi-line strings |
| `String(x)` (my addition) | `String(42)` → `"42"` | converts to a **primitive** string |
| `new String("x")` | ❌ avoid | creates an **object** wrapper, not a primitive |
| Empty | `""` | length 0, falsy |

### Basic operations
| Task | How |
|---|---|
| Length | `str.length` |
| Read a char | `str[0]`, `str.charAt(0)`, `str.at(-1)` (my addition — negative = from end) |
| Join | `+`, `+=`, template literal, `concat()` |
| Part of a string | `slice(start, end)` (preferred), `substring(start, end)` |
| Case | `toUpperCase()`, `toLowerCase()` |
| Search | `indexOf()`, `includes()`, `startsWith()`, `endsWith()` |
| Replace | `replace()` (first match), `replaceAll()` / regex with `g` (all) |
| Whitespace | `trim()`, `trimStart()`, `trimEnd()` |
| Compare | `===` (exact), `<`/`>` (code-unit order), `localeCompare()` (human/alphabetical) |
| Loop (my addition) | `for (const ch of str)` |

- Full method table → [`04-string-methods.md`](04-string-methods.md).

### Escape sequences
| Escape | Meaning |
|---|---|
| `\'` `\"` `` \` `` | quote inside the same kind of quotes |
| `\\` | a backslash |
| `\n` / `\t` | new line / tab |
| `\u{1F600}` (my addition) | Unicode code point |

### Primitive vs `String` object
- `"hi"` is a primitive; `new String("hi")` is an object.
- `"hi" == new String("hi")` → `true` (object gets converted), but `===` → `false`, and `typeof` says `"object"`.
- You can still call methods on primitives (`"hi".toUpperCase()`) because JS wraps them **temporarily** (auto-boxing, my addition).

## Example
```js
// creating
const first = "Asha";
const last = 'Rao';
const city = "Pune";
const intro = `Hi, I'm ${first} ${last} from ${city}. 2 + 3 = ${2 + 3}`;
console.log(intro); // Hi, I'm Asha Rao from Pune. 2 + 3 = 5

// multi-line with template literals
const poem = `line one
line two`;
console.log(poem.split("\n").length); // 2

// length & characters
const word = "JavaScript";
console.log(word.length);                  // 10
console.log(word[0], word.charAt(4), word.at(-1)); // J S t
console.log(word[50], JSON.stringify(word.charAt(50))); // undefined ""

// immutable
const name = "ravi";
// name[0] = "R";              // ❌ TypeError: Cannot assign to read only property '0' of string 'ravi' (strict mode / modules; silently ignored in sloppy scripts)
console.log(name);             // ravi
const fixed = name[0].toUpperCase() + name.slice(1);
console.log(fixed);            // Ravi

// concatenation
console.log("Hello, " + fixed + "!");  // Hello, Ravi!
let msg = "a";
msg += "b";
console.log(msg, "x".concat("y", "z")); // ab xyz

// escapes
console.log('It\'s fine', "She said \"hi\"", "C:\\temp"); // It's fine She said "hi" C:\temp
console.log("tab:\tend"); // tab:	end

// slicing, searching, replacing, trimming
const sentence = "  learn JS, love JS  ";
const clean = sentence.trim();
console.log(clean);                      // learn JS, love JS
console.log(clean.slice(0, 5));          // learn
console.log(clean.slice(-2));            // JS
console.log(clean.indexOf("JS"));        // 6
console.log(clean.indexOf("Python"));    // -1
console.log(clean.includes("love"));     // true
console.log(clean.replace("JS", "JavaScript"));    // learn JavaScript, love JS  (first only)
console.log(clean.replaceAll("JS", "JavaScript")); // learn JavaScript, love JavaScript
console.log(clean.toUpperCase());        // LEARN JS, LOVE JS

// comparing
console.log("apple" === "apple");           // true
console.log("Zebra" < "apple");             // true  ('Z' code 90 < 'a' code 97)
console.log("a".localeCompare("b"));        // -1
console.log(["ravi", "Asha", "meera"].sort((a, b) => a.localeCompare(b))); // [ 'Asha', 'meera', 'ravi' ]

// primitive vs object
const p = "hi";
const o = new String("hi");
console.log(typeof p, typeof o); // string object
console.log(p == o, p === o);    // true false

// looping
for (const ch of "abc") console.log(ch); // a / b / c
```

## Common mistakes / gotchas
- **Trying to edit a character** — `str[0] = "X"` does nothing (or throws in strict mode / ES modules). Build a new string.
- **Calling a method and expecting the original to change** — `name.toUpperCase();` alone does nothing useful; assign the result.
- **`"5" + 1` → `"51"`** — `+` concatenates if either side is a string (see [`../01-javascript-basics/03-operators.md`](../01-javascript-basics/03-operators.md)).
- **`replace("a", "b")` replaces only the first match** — use `replaceAll` or `/a/g`.
- **`new String()`** — avoid it; `===` and `typeof` behave unexpectedly, and `new String("")` is truthy (it's an object).
- **`<` compares code units**, so uppercase sorts before lowercase — use `localeCompare` for alphabetical order.
- **`length` counts UTF-16 code units** — `"😀".length` is `2`. Use `[..."😀"].length` to count characters (my addition).
- The article's "break a long string with a backslash" section is muddled: a backslash **immediately before a line break** is valid line continuation (ES5+, works in strict mode). A backslash followed by a *space* isn't continuation at all. Today, just use `+` or a template literal.

## My doubts / to revisit
- [ ] Tagged templates (`` tag`text ${x}` ``) and `String.raw` — what are they used for?
- [ ] Unicode: code units vs code points vs grapheme clusters (`Intl.Segmenter`)
