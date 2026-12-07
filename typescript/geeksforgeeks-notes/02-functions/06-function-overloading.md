# Function Overloading in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-function-overloads/
**Date studied:** 2026-12-07

## Key points
- Overloading = **one function, several call signatures** (different parameter types/counts, and possibly different return types).
- Structure:
  1. **Overload signatures** — declarations with no body, one per allowed way of calling.
  2. **One implementation signature** + body — must be general enough to handle *every* overload.
- Callers only see the overload signatures; the implementation signature is **hidden** (my addition — important rule).
- Inside the body you figure out which case you're in with `typeof`, `undefined` checks, `Array.isArray`, etc.
- Big benefit: the **return type can depend on the arguments** — something a single union signature can't express.

```ts
function f(x: string): string;          // overload 1
function f(x: number): number;          // overload 2
function f(x: string | number): string | number {  // implementation
  /* ... */
}
```

## Example
```ts
// 1. different argument counts
function greet(name: string): string;
function greet(name: string, age: number): string;
function greet(name: string, age?: number): string {
  return age === undefined ? `Hi ${name}` : `Hi ${name}, you are ${age}`;
}
greet("Asha");       // Hi Asha
greet("Asha", 21);   // Hi Asha, you are 21

// 2. return type follows argument type
function combine(a: number, b: number): number;
function combine(a: string, b: string): string;
function combine(a: number | string, b: number | string): number | string {
  if (typeof a === "number" && typeof b === "number") return a + b;
  return `${a}${b}`;
}
const n = combine(2, 3);        // n: number → 5
const s = combine("ts", "!");   // s: string → "ts!"
// combine(2, "x");             // ❌ No overload matches this call

// 3. different input → different output shape
function fetchData(id: number): string;
function fetchData(query: string): string[];
function fetchData(input: number | string): string | string[] {
  if (typeof input === "number") return `Item #${input}`;
  return [`${input} result 1`, `${input} result 2`];
}
const one = fetchData(7);        // string
const many = fetchData("pens");  // string[]

// 4. circle vs rectangle
function area(radius: number): number;
function area(width: number, height: number): number;
function area(a: number, b?: number): number {
  return b === undefined ? Math.PI * a * a : a * b;
}
area(2);      // 12.566…
area(4, 5);   // 20
```

## Common mistakes / gotchas
- The implementation signature is **not callable directly** — if no overload matches, the call fails even if the implementation would accept it (see `combine(2, "x")`).
- Every overload must be **compatible** with the implementation, or you get "This overload signature is not compatible with its implementation signature."
- Order matters: TS picks the **first** matching overload — put the most specific ones first.
- The GfG `combine` example types the implementation as `any` — it works, but you lose checking inside the body. Use unions instead.
- Don't overload when a union or optional param is enough:
  ```ts
  // overloads not needed here:
  function len(x: string | unknown[]): number { return x.length; }
  ```
  Rule of thumb: overload only when the **return type changes** with the input.
- Arrow functions can't be overloaded with this syntax — use a type with multiple call signatures instead.

## My doubts / to revisit
- [ ] Overloads vs generics vs conditional return types — when to pick which
- [ ] Overloading class methods
