# Operators in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-operators/
**Date studied:** 2026-12-07

## Key points
- An operator is a symbol/keyword that works on one, two or three **operands** and produces a value.
- **Unary** (one operand: `!x`, `typeof x`), **binary** (`a + b`), **ternary** (`c ? a : b` — the only one).

### Arithmetic
| Op | Meaning | Example → result |
|---|---|---|
| `+ - * /` | basic maths | `7 / 2` → `3.5` (no integer division) |
| `%` | remainder (my addition) | `7 % 3` → `1`, `-7 % 3` → `-1` (sign follows the left side) |
| `**` | power (my addition) | `2 ** 10` → `1024` |
| `++` / `--` | add / subtract 1 | `x++` returns old value, `++x` returns new value |
| unary `+` / `-` | convert to number / negate | `+"42"` → `42` |

### Assignment
- `=` plus compound forms: `+=  -=  *=  /=  %=  **=` (my addition: the full list).
- **Logical assignment** (ES2021, my addition): `a ||= b`, `a &&= b`, `a ??= b` — assign only if the condition holds.

### Comparison
| Op | Meaning |
|---|---|
| `==` / `!=` | **loose** — converts types first, then compares |
| `===` / `!==` | **strict** — different types → always `false` |
| `< > <= >=` | strings compare char by char (Unicode order), otherwise convert to number |

- Use **`===` always**; the one common exception is `x == null`, which is a shortcut for `x === null || x === undefined`.
- `Object.is(a, b)` is like `===` but `Object.is(NaN, NaN)` → `true` and `Object.is(0, -0)` → `false` (my addition).

### Logical
| Op | Returns |
|---|---|
| `a && b` | `a` if `a` is falsy, else `b` |
| `a \|\| b` | `a` if `a` is truthy, else `b` |
| `!a` | `true`/`false` (always a boolean) |
| `a ?? b` (my addition) | `a` unless `a` is `null`/`undefined`, then `b` |

- `&&` and `||` **return one of the operands**, not necessarily a boolean, and they **short-circuit** (stop as soon as the answer is known).
- **Falsy values** (my addition): `false, 0, -0, 0n, "", null, undefined, NaN`. Everything else is truthy (even `"0"`, `[]`, `{}`).
- **`||` vs `??`**: `||` replaces *any falsy* value, `??` replaces only `null`/`undefined` → use `??` for defaults when `0` or `""` are valid.

### Others
| Group | Operators | Note |
|---|---|---|
| Ternary | `cond ? a : b` | an *expression* → can be assigned |
| Optional chaining | `obj?.prop`, `obj?.[key]`, `fn?.()` | if the left side is `null`/`undefined`, stops and gives `undefined` |
| Bitwise | `& \| ^ ~ << >> >>>` | work on 32-bit integers |
| `typeof` | `typeof x` → type name as a string | |
| `delete` | removes an object **property** | |
| `in` | `"key" in obj` → is the property there (own or inherited)? | |
| `instanceof` | `obj instanceof Class` → checks the prototype chain | |
| Comma | `(a, b)` → evaluates both, returns `b` | rarely used |
| Spread (my addition) | `...arr` | not technically an operator, but you'll see it everywhere |

### Precedence (my addition — the article skips it)
- Roughly, high → low: `()` grouping → `?.` / member access / calls → `!` `typeof` unary → `**` → `* / %` → `+ -` → `< >` → `== ===` → `&&` → `|| ??` → `? :` → `=`.
- `**` is **right-associative**: `2 ** 3 ** 2` = `2 ** 9` = `512`.
- When unsure — **add parentheses**.

## Example
```js
// arithmetic
console.log(7 / 2, 7 % 3, -7 % 3, 2 ** 10); // 3.5 1 -1 1024
console.log(2 ** 3 ** 2);                    // 512  (right-assoc: 2 ** 9)
console.log(0.1 + 0.2);                      // 0.30000000000000004

// + with strings = concatenation; other maths converts to number
console.log("5" + 2);   // 52
console.log("5" - 2);   // 3
console.log("5" * "2"); // 10
console.log(+"42");     // 42
console.log(+"abc");    // NaN

// ++ prefix vs postfix
let n = 5;
console.log(n++); // 5  (returns old value, then n = 6)
console.log(++n); // 7  (adds first, then returns)

// == vs ===
console.log(5 == "5");          // true
console.log(5 === "5");         // false
console.log(0 == "");           // true   (both become 0)
console.log(null == undefined); // true
console.log(null == 0);         // false
console.log(Object.is(NaN, NaN)); // true

// logical operators return operands
console.log("Asha" && "Ravi"); // Ravi
console.log(0 && "Ravi");      // 0
console.log("" || "guest");    // guest

// || vs ?? for defaults
const settings = { volume: 0, nickname: "" };
console.log(settings.volume || 50);   // 50   ❗ 0 was a real value
console.log(settings.volume ?? 50);   // 0    ✅
console.log(settings.nickname ?? "anon"); // "" (prints an empty line)
// console.log(null || undefined ?? "x"); // ❌ SyntaxError — ?? can't be mixed with || / && without parentheses
console.log((null || undefined) ?? "x"); // x

// logical assignment
const user = { name: "Ravi" };
user.role ??= "student";   // only set if null/undefined
user.name ||= "Unknown";   // name is truthy → unchanged
console.log(user);          // { name: 'Ravi', role: 'student' }

// optional chaining
const order = { customer: { name: "Asha" } };
console.log(order.customer?.name);        // Asha
console.log(order.shipping?.city);        // undefined
console.log(order.notify?.());            // undefined (method doesn't exist, no call)
// console.log(order.shipping.city);      // ❌ TypeError: Cannot read properties of undefined (reading 'city')

// ternary
const age = 20;
const status = age >= 18 ? "adult" : "minor";
console.log(status); // adult

// typeof, in, instanceof, delete
console.log(typeof "hi");               // string
console.log("name" in user);            // true
console.log([] instanceof Array);       // true
delete user.role;
console.log(user);                      // { name: 'Ravi' }

// bitwise
console.log(5 & 3, 5 | 3, 5 ^ 3, ~5);   // 1 7 6 -6
console.log(1 << 4, -16 >> 2, -16 >>> 28); // 16 -4 15

// BigInt can't be mixed with Number
console.log(10n + 5n);       // 15n
// console.log(10n + 5);     // ❌ TypeError: Cannot mix BigInt and other types, use explicit conversions
console.log(10n + BigInt(5)); // 15n

// comma operator
const last = (1, 2, 3);
console.log(last); // 3
```

## Common mistakes / gotchas
- **`=` vs `==` vs `===`** — `if (x = 5)` *assigns* and is always truthy. Use `===`.
- **`+` concatenates if either side is a string** — `"Total: " + 2 + 3` → `"Total: 23"`; write `"Total: " + (2 + 3)`.
- **`||` for defaults eats `0`, `""`, `false`** — use `??` (see example).
- **Mixing `??` with `||`/`&&`** without parentheses is a SyntaxError.
- **`0.1 + 0.2 !== 0.3`** — floating-point. Compare with a tolerance: `Math.abs(a - b) < Number.EPSILON`.
- `?.` checks the **left side** for `null`/`undefined` — it does *not* check "does the property exist" (the article's wording). `({}).a?.b` is safe because `.a` is `undefined`; but `({}).a.b` throws — the `?.` must sit right after the part that might be missing.
- Don't use `?.` on the left of `=`: `obj?.x = 1` ❌ SyntaxError.
- The article's "logical operators determine equality" is wrong — that's comparison operators. And "string operators" aren't a separate category; `+` just concatenates when a string is involved.
- `delete` on an **array element** leaves a hole — use `splice` instead (see [`../02-array-and-string/02-array-methods.md`](../02-array-and-string/02-array-methods.md)).

## My doubts / to revisit
- [ ] Full `==` coercion table (`[] == ![]` is `true`?!) — ties back to [`02-variables.md`](02-variables.md)
- [ ] Practical uses of bitwise operators (flags, permissions masks)
