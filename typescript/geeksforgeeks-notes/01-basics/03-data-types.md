# Data Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/data-types-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A data type says **what kind of value** a variable can hold. TS uses it to block invalid assignments, make code easier to read, and power editor autocomplete.
- Types fall into three groups:

### 1. Primitive types (immutable, assigned directly)
| Type | Holds | Example |
|------|-------|---------|
| `number` | integers **and** decimals (no separate `int`/`float`) | `let n: number = 3.5;` |
| `string` | text | `let s: string = "hi";` |
| `boolean` | `true` / `false` | `let ok: boolean = true;` |
| `null` | deliberately "no value" | `let x: null = null;` |
| `undefined` | declared but not assigned | `let y: undefined;` |
| `symbol` | a guaranteed-unique value, often an object key | `const id = Symbol("id");` |
| `bigint` | integers bigger than `Number.MAX_SAFE_INTEGER` | `let big: bigint = 9007199254740993n;` |

### 2. Object (non-primitive) types (mutable)
| Type | What it is | Example |
|------|-----------|---------|
| array | list of one type | `let nums: number[] = [1, 2];` |
| tuple | **fixed length**, type per position | `let pt: [number, number] = [10, 20];` |
| enum | set of named constants | `enum Role { Admin, User }` |
| function | callable with typed params / return | `let f: (a: number) => number;` |
| class | blueprint for objects | `class Car { wheels = 4; }` |
| interface | describes an object's shape | `interface User { name: string }` |
| `object` | any non-primitive — too vague, prefer a specific shape | `let o: object = {};` |

### 3. Advanced types (covered in detail later)
- **Union** `A | B` — either type.
- **Intersection** `A & B` — both at once.
- **Literal** `"GET" | "POST"` — only those exact values.
- **Mapped** — build a new type from another type's keys (e.g. `Partial<T>`).

### Special types (my addition — not covered in the GfG article)
| Type | Meaning |
|------|---------|
| `any` | turns type checking **off** — avoid |
| `unknown` | "could be anything", but you must narrow it before use — safe version of `any` |
| `void` | function returns nothing |
| `never` | can never happen — function that always throws, or an impossible branch |

## Example
```ts
let price: number = 99.5;
let title: string = "Notebook";
let inStock: boolean = true;

let tags: string[] = ["paper", "a5"];
let size: [number, number] = [148, 210];   // tuple

enum Status { Draft, Published }
let s: Status = Status.Published;          // 1

interface Product { title: string; price: number }
const p: Product = { title, price };

let input: unknown = "42";
if (typeof input === "string") {
  console.log(input.length);               // ✅ narrowed to string
}
```

## Common mistakes / gotchas
- Use lowercase `string`, `number`, `boolean` — **not** `String`, `Number`, `Boolean` (those are wrapper objects).
- `bigint` and `number` don't mix: `10n + 5` ❌ — convert one side first.
- Tuples only check length/types at compile time; `push()` still works on them at runtime. Use `readonly [number, number]` to stop that.
- Numeric enums allow any number: `let s: Status = 99` compiles. String enums (`enum Status { Draft = "DRAFT" }`) are stricter.
- With `strictNullChecks` on (part of `strict`), `null` and `undefined` are **not** assignable to other types — you must write `string | null`.

## My doubts / to revisit
- [ ] `enum` vs union of string literals — which is preferred?
- [ ] `type` vs `interface` for object shapes
- [ ] Union / intersection / literal types in depth
