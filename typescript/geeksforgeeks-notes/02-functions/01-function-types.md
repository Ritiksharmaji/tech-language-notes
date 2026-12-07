# Function Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-functions-type/
**Date studied:** 2026-12-07

## Key points
- Typing a function = typing its **parameters** and its **return value**. TS then checks every call and every return.
- Ways to write a function — all can be typed the same way:

| Style | Syntax |
|-------|--------|
| Named function | `function add(a: number, b: number): number { ... }` |
| Anonymous (function expression) | `const sub = function (a: number, b: number): number { ... }` |
| Arrow function | `const mul = (a: number, b: number): number => a * b;` |

- **Parameter features** (each has its own note in this section):
  - Optional `x?: T` → [03](03-optional-and-default-parameters.md)
  - Default `x: T = value` → [03](03-optional-and-default-parameters.md)
  - Rest `...xs: T[]` → [04](04-rest-parameters.md)
- **Return types:**
  - Write it after the `)`: `(): number`.
  - `void` = the function does something but returns nothing useful.
  - If you leave it out, TS infers it from the `return` statements.
- **Function type expression** — the type of a function *value*:
  ```ts
  type MathOp = (a: number, b: number) => number;
  ```
  Use it for variables, callbacks and parameters that accept functions.
- **Callbacks:** a parameter can itself be a function type, e.g. `cb: (result: number) => void`.
- **Overloading** — several signatures, one body → [06](06-function-overloading.md)

## Example
```ts
// named
function add(a: number, b: number): number {
  return a + b;
}

// anonymous
const subtract = function (a: number, b: number): number {
  return a - b;
};

// arrow
const multiply = (a: number, b: number): number => a * b;

// void return
function logResult(value: number): void {
  console.log(`Result: ${value}`);
}

// function type alias
type MathOp = (a: number, b: number) => number;
const divide: MathOp = (a, b) => a / b;   // a, b inferred as number

// callback parameter
function calculate(a: number, b: number, op: MathOp, done: (r: number) => void): void {
  done(op(a, b));
}
calculate(10, 2, divide, logResult);      // Result: 5
calculate(3, 4, add, (r) => console.log(r * 2)); // 14
```

## Common mistakes / gotchas
- Parameter names in a function type are just labels — `(x: number) => void` and `(n: number) => void` are the same type.
- In a **type**, the return type goes after `=>`; in a **function declaration**, after `:`. Easy to mix up:
  ```ts
  type F = (a: number) => string;          // type
  function f(a: number): string { return ""; } // declaration
  ```
- A function with **fewer** parameters can be passed where more are expected — that's why `[1, 2].forEach((n) => ...)` works without the index param.
- A callback typed as returning `void` can still be given a function that returns something; the value is just ignored.
- `Function` (capital F) is a type too, but it accepts any function and loses all checking — avoid it.

## My doubts / to revisit
- [ ] `void` vs `undefined` vs `never` as return types
- [ ] Generic function types `<T>(x: T) => T` → Generics section
