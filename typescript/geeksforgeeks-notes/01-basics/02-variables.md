# Variables in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/variables-in-typescript/
**Date studied:** 2026-12-07

## Key points
- Declare with `let`, `const` or `var`, optionally followed by a type annotation: `let name: type = value`.
- Three ways to declare:
  | Form | Example | Type |
  |------|---------|------|
  | type + value | `let age: number = 25;` | `number` |
  | type only | `let city: string;` | `string` (value is `undefined` until assigned) |
  | value only | `let active = true;` | inferred as `boolean` |
- **`let` vs `const` vs `var`:**
  | | Scope | Re-assign | Re-declare in same scope | Use it? |
  |---|---|---|---|---|
  | `var` | function | ✅ | ✅ | ❌ avoid |
  | `let` | block `{ }` | ✅ | ❌ | when the value changes |
  | `const` | block `{ }` | ❌ | ❌ | **default choice** |
- **Scopes:** global (outside everything), function (inside a function), block (inside `{ }` — `if`, `for`, etc.).
- `var` ignores blocks — a `var` declared inside an `if` is visible in the whole function (or globally).
- **Naming rules:** letters, digits, `_`, `$`; can't start with a digit; case-sensitive (`total` ≠ `Total`); can't be a reserved word like `class` or `let`.

## Example
```ts
const appName: string = "Notes";      // can't be re-assigned
let score: number = 10;               // can change
score = 20;                           // ✅
// appName = "Other";                 // ❌ Cannot assign to 'appName' because it is a constant

let user;                             // type is 'any' — avoid
let email: string;                    // declared, assigned later
email = "me@example.com";

function scopeDemo() {
  if (true) {
    var a = 1;   // function-scoped
    let b = 2;   // block-scoped
  }
  console.log(a); // ✅ 1
  // console.log(b); // ❌ Cannot find name 'b'
}
```

## Common mistakes / gotchas
- **`const` doesn't freeze objects** — you can't re-assign the variable, but you can change its contents:
  ```ts
  const user = { name: "Asha" };
  user.name = "Ravi";      // ✅ allowed
  // user = { name: "X" } // ❌ not allowed
  ```
  Use `as const` or `Readonly<T>` for real immutability.
- **Hoisting:** `var` is moved to the top of its function and starts as `undefined`, so using it early gives `undefined` instead of an error. `let`/`const` are also hoisted but sit in the "temporal dead zone" — using them before the declaration line is an error.
- **`var` in loops** shares one variable across iterations, which breaks callbacks:
  ```ts
  for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
  for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2
  ```
- `let x;` with no type and no value becomes `any` (under `noImplicitAny`, TS will warn). Always give a type or a value.
- `const` without a value is an error: `const x;` ❌

## My doubts / to revisit
- [ ] Literal types: why `const x = "hi"` has type `"hi"` but `let x = "hi"` has type `string` → see Type Inference (`05-type-inference.md`)
- [ ] `as const` and `Readonly<T>` in depth → Advanced section
