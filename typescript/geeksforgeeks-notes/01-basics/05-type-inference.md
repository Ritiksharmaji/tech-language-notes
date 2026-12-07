# Type Inference in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-inference/
**Date studied:** 2026-12-07

## Key points
- **Inference** = TS works out the type from the value, so you don't have to write it.
- It still gives full type safety and autocomplete — the type is just implicit.
- TS infers types for:

| What | Code | Inferred type |
|------|------|---------------|
| Variable | `let count = 10;` | `number` |
| Array | `let names = ["a", "b"];` | `string[]` |
| Function return | `function add(a: number, b: number) { return a + b; }` | returns `number` |
| Object | `let person = { name: "Asha", age: 21 };` | `{ name: string; age: number }` |

### Extra rules (my addition — not covered in the GfG article)
- **`let` vs `const` (literal widening):**
  `let x = "hi"` → `string`, but `const x = "hi"` → the literal type `"hi"`, because a `const` can never change.
- **Best common type:** for mixed arrays TS picks a union — `[1, "a", true]` → `(string | number | boolean)[]`.
- **Contextual typing:** the type flows *in* from where the value is used:
  ```ts
  ["a", "b"].map((s) => s.toUpperCase()); // s is inferred as string
  ```
- **No value, no type:** `let x;` becomes `any` — inference needs an initial value.

## Example
```ts
let score = 50;          // number
// score = "fifty";      // ❌ Type 'string' is not assignable to type 'number'

const method = "GET";    // type: "GET"
let method2 = "GET";     // type: string

function multiply(a: number, b: number) {
  return a * b;          // return type inferred: number
}

const user = { name: "Ravi", active: true };
// user.age = 30;        // ❌ Property 'age' does not exist

let list = [];           // any[]  ⚠️ — give it a type: let list: string[] = [];
```

## When to annotate vs let TS infer
| Let TS infer | Write the type |
|--------------|----------------|
| Variables with an obvious initial value | Function **parameters** (TS can't infer these) |
| Return types of small internal functions | Return types of exported / public functions |
| Callback params inside `.map`, `.filter` etc. | Empty arrays / objects you fill later |
| | When a variable is declared now and assigned later |

## Common mistakes / gotchas
- Function parameters are **never** inferred from usage — without a type they become `any`.
- Empty array `[]` infers poorly — always annotate it.
- Objects are inferred with the properties they start with; you can't add new ones later. Declare the full shape up front (with `?` for optional ones).
- Hover over a variable in VS Code to see what TS inferred — fastest way to check.

## My doubts / to revisit
- [ ] Literal types and `as const` in depth
- [ ] How inference works with generics → Generics section
