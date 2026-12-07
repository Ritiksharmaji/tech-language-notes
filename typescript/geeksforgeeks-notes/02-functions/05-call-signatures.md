# Call Signatures in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-call-signatures/
**Date studied:** 2026-12-07

## Key points
- In JS, functions are objects — they can have **properties** as well as being callable.
- A normal function type `(a: number) => string` can't describe extra properties.
- A **call signature** solves it: write an object type with an unnamed member `(params): ReturnType` plus normal properties.

```ts
type Name = {
  (param: Type): ReturnType;   // call signature — note ":" not "=>"
  someProp: Type;              // extra property
};
```

- Why use it: type-safe functions that also carry data (a label, a version, a cache, config) — common in libraries and APIs.
- An `interface` can hold a call signature too.

| Function type expression | Call signature |
|---|---|
| `type F = (x: number) => string` | `type F = { (x: number): string }` |
| Uses `=>` | Uses `:` |
| Only describes the call | Can add properties too |

## Example
```ts
type Greeter = {
  (name: string): string;
  description: string;
};

// option 1: declare the function, then add the property
function greetFn(name: string): string {
  return `Hello, ${name}!`;
}
greetFn.description = "Simple greeter";   // TS allows adding props to a declared function
const greeter: Greeter = greetFn;

console.log(greeter("Asha"));        // Hello, Asha!
console.log(greeter.description);    // Simple greeter

// option 2: Object.assign builds both at once (my addition)
type Calculator = {
  (a: number, b: number): number;
  operation: string;
};

const add: Calculator = Object.assign(
  (a: number, b: number) => a + b,
  { operation: "Addition" }
);
const multiply: Calculator = Object.assign(
  (a: number, b: number) => a * b,
  { operation: "Multiplication" }
);

console.log(`${add.operation}: ${add(5, 3)}`);           // Addition: 8
console.log(`${multiply.operation}: ${multiply(5, 3)}`); // Multiplication: 15

// same thing with an interface
interface Logger {
  (msg: string): void;
  level: "info" | "error";
}
```

## Common mistakes / gotchas
- Using `=>` inside the object type ❌ — inside `{ }` the call signature uses `:` → `(a: number): number;`
- Annotating an arrow function directly as `Calculator` fails under `strict`, because the `operation` property is missing at that moment:
  ```ts
  // const sub: Calculator = (a, b) => a - b; // ❌ Property 'operation' is missing
  ```
  Use a **function declaration** + property assignment, or `Object.assign` (as above). The GfG example uses `as Greeter` — that works but hides mistakes, so avoid `as` when you can.
- **Construct signatures** are the cousin of call signatures for things used with `new`: `{ new (s: string): Date }`.
- A type can have several call signatures — that's how overloads are typed (see [06](06-function-overloading.md)).

## My doubts / to revisit
- [ ] Construct signatures `new (...)` in practice
- [ ] Where libraries use this (e.g. jQuery `$` is callable and has `$.ajax`)
