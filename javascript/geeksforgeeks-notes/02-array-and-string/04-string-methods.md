# String Methods in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-string-methods/
**Date studied:** 2026-12-07

## Key points
- Strings are immutable → **no string method ever mutates**. Each returns a new value; the original stays the same. (Big difference from arrays — see [`02-array-methods.md`](02-array-methods.md).)
- Negative indexes: `slice` and `at` count from the end; `substring` treats negatives as `0`.

### Extract
| Method | Does | Example → result |
|---|---|---|
| `slice(start, end)` | part from `start` up to (not incl.) `end`; negatives OK | `"hello".slice(1, 3)` → `"el"`, `"hello".slice(-3)` → `"llo"` |
| `substring(start, end)` | like `slice`, but negatives → `0` and swaps if `start > end` | `"hello".substring(3, 1)` → `"el"` |
| `substr(start, length)` | ⚠️ **deprecated** (legacy) — use `slice` | `"hello".substr(1, 3)` → `"ell"` |
| `at(i)` | char at `i`, negatives from end | `"hello".at(-1)` → `"o"` |
| `charAt(i)` | char at `i` (`""` if out of range) | `"hello".charAt(1)` → `"e"` |
| `charCodeAt(i)` | UTF-16 code unit (number) | `"A".charCodeAt(0)` → `65` |
| `codePointAt(i)` | full Unicode code point | `"😀".codePointAt(0)` → `128512` |

### Search / test
| Method | Returns |
|---|---|
| `indexOf(sub, from)` / `lastIndexOf(sub)` | position or `-1` |
| `includes(sub)` | `true`/`false` |
| `startsWith(sub)` / `endsWith(sub)` | `true`/`false` |
| `search(regex)` | position of first regex match or `-1` |
| `match(regex)` | array of matches (with `g`) / match details (without `g`) / `null` |
| `matchAll(regex)` | iterator of all matches with groups (regex **must** have `g`) |

### Change (all return a NEW string)
| Method | Does |
|---|---|
| `toUpperCase()` / `toLowerCase()` | change case (no arguments) |
| `toLocaleUpperCase(locale)` / `toLocaleLowerCase(locale)` | language-aware case (e.g. Turkish `i`) |
| `replace(pattern, replacement)` | replaces the **first** match (or all if regex has `g`); replacement can be a function |
| `replaceAll(pattern, replacement)` | replaces **every** match (regex must have `g`) |
| `trim()` / `trimStart()` / `trimEnd()` | remove whitespace from both / start / end |
| `padStart(len, fill)` / `padEnd(len, fill)` | pad to a target length |
| `repeat(n)` | `"ab".repeat(3)` → `"ababab"` |
| `concat(...strs)` | join any number of strings (prefer `+` or templates) |
| `normalize(form)` | unify Unicode forms (`"é"` precomposed vs `e` + accent) |

### Split / convert
| Method | Does |
|---|---|
| `split(separator, limit)` | string → array; `split("")` gives characters |
| `toString()` / `valueOf()` | the primitive value |
| `localeCompare(other)` | negative / `0` / positive — for alphabetical sorting |
| `isWellFormed()` / `toWellFormed()` (ES2024) | check / fix lone surrogate halves |

### Static methods
| Method | Does |
|---|---|
| `String.fromCharCode(...codes)` | `String.fromCharCode(72, 105)` → `"Hi"` |
| `String.fromCodePoint(...points)` | like above but for any Unicode code point |
| `String.raw` | template tag that ignores escapes: ``String.raw`C:\new` `` → `C:\new` |

## Example
```js
const s = "  JavaScript is fun  ";
const t = s.trim();
console.log(`[${t}]`, `[${s.trimStart()}]`, `[${s.trimEnd()}]`);
// [JavaScript is fun] [JavaScript is fun  ] [  JavaScript is fun]
console.log(`[${s}]`); // [  JavaScript is fun  ]  (original unchanged)

// extract
console.log(t.slice(0, 4));        // Java
console.log(t.slice(-3));          // fun
console.log(t.substring(4, 0));    // Java  (args swapped)
console.log(t.substring(-3));      // JavaScript is fun  (negative → 0)
console.log(t.at(-1), t.charAt(0), t.charCodeAt(0)); // n J 74

// search
console.log(t.indexOf("a"), t.lastIndexOf("a"));       // 1 3
console.log(t.includes("is"), t.startsWith("Java"), t.endsWith("!")); // true true false
console.log(t.search(/[A-Z]/g), t.search(/\d/));        // 0 -1
console.log(t.match(/a/g));                             // [ 'a', 'a' ]
console.log(t.match(/xyz/));                            // null

// matchAll with capture groups
const log = "Asha:88, Ravi:72";
for (const m of log.matchAll(/(\w+):(\d+)/g)) console.log(m[1], Number(m[2]));
// Asha 88
// Ravi 72

// case
console.log(t.toUpperCase(), "|", t.toLowerCase()); // JAVASCRIPT IS FUN | javascript is fun

// replace vs replaceAll
const txt = "cat, cat, cat";
console.log(txt.replace("cat", "dog"));     // dog, cat, cat
console.log(txt.replaceAll("cat", "dog"));  // dog, dog, dog
console.log(txt.replace(/cat/g, "cow"));    // cow, cow, cow
console.log("ravi kumar".replace(/\b\w/g, (c) => c.toUpperCase())); // Ravi Kumar
// txt.replaceAll(/cat/, "dog");            // ❌ TypeError: replaceAll called with a non-global RegExp

// padding & repeat
console.log("7".padStart(3, "0"));          // 007
console.log("Asha".padEnd(8, ".") + "|");   // Asha....|
console.log("ab".repeat(3), "-".repeat(10)); // ababab ----------

// split & join
console.log("a,b,,c".split(","));           // [ 'a', 'b', '', 'c' ]
console.log("a,b,c".split(",", 2));         // [ 'a', 'b' ]
console.log("hey".split(""));               // [ 'h', 'e', 'y' ]
console.log("madam".split("").reverse().join("") === "madam"); // true (palindrome)

// concat accepts many args
console.log("Hi".concat(", ", "Ravi", "!")); // Hi, Ravi!

// compare & sort
console.log("b".localeCompare("a"), "a".localeCompare("a")); // 1 0

// static
console.log(String.fromCharCode(72, 105));   // Hi
console.log(String.fromCodePoint(128512));   // 😀
console.log(String.raw`C:\new\table`);       // C:\new\table

// emoji & length
const e = "hi😀";
console.log(e.length, [...e].length);        // 4 3
console.log(e.charCodeAt(2), e.codePointAt(2)); // 55357 128512

// methods need a string — calling on null/undefined fails
const maybe = null;
console.log(maybe?.toUpperCase());           // undefined
// maybe.toUpperCase();                      // ❌ TypeError: Cannot read properties of null (reading 'toUpperCase')
// "ab".repeat(-1);                          // ❌ RangeError: Invalid count value: -1
```

## Common mistakes / gotchas
- **Ignoring the return value** — `str.trim();` on its own does nothing; write `str = str.trim()`.
- **`replace` with a string only hits the first match** — the article doesn't stress this. Use `replaceAll` or a `g` regex.
- **`replaceAll` / `matchAll` with a non-global regex** throw a `TypeError`.
- **`substr` is deprecated** (Annex B legacy) — the article lists it as normal. Use `slice`.
- **`slice` vs `substring`** — they differ only with negative or swapped arguments; just use `slice`.
- Article errors fixed here: `toUpperCase()`/`toLowerCase()` take **no** parameters; `concat()` takes **any number** of arguments; `split()` has an optional second `limit` argument; `charCodeAt` gives a **UTF-16 code unit** (use `codePointAt` for emoji etc.); `localeCompare` returns negative/zero/positive, not just "a positive number"; `String.fromCodePoint` works with any Unicode value, not just ASCII.
- **`split("")` breaks emoji** into broken halves — use `[...str]` or `Array.from(str)`.
- **`indexOf` returns `0` for a match at the start**, which is falsy — `if (s.indexOf(x))` is a bug; use `includes` or `!== -1`.
- `toUpperCase`/`toLowerCase` for case-insensitive compare works for English; for other languages consider `localeCompare(b, undefined, { sensitivity: "base" })`.

## My doubts / to revisit
- [ ] Regular expressions in depth (groups, lookahead, flags `g i m s u y`) — needed for `match`, `replace`, `split`
- [ ] `normalize()` and `Intl` APIs for real-world text (accents, sorting names) — see [`03-string.md`](03-string.md) Unicode doubt
