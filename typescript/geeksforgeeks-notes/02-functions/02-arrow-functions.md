# Arrow Functions in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-are-arrow-lambda-functions-in-typescript/
**Date studied:** 2026-12-07

## Key points
- Arrow (lambda) functions are a short way to write function expressions using `=>`.
- Typed the same way as normal functions: `(param: Type): ReturnType => expression`.
- Syntax forms:

| Form | Example |
|------|---------|
| No params | `const now = (): number => Date.now();` |
| One param | `const double = (n: number): number => n * 2;` |
| Multiple params | `const add = (a: number, b: number): number => a + b;` |
| Block body (needs `return`) | `(n: number): number => { const x = n * 2; return x; }` |
| Returning an object | `(): { ok: boolean } => ({ ok: true })` — wrap in `( )` |

- **Lexical `this`:** an arrow function has no `this` of its own — it uses the `this` of the code around it. That makes it ideal for callbacks and class properties.
- Great fit for array methods: `map`, `filter`, `reduce`, `forEach`, `find`, `some`.
- When **not** to use one: when you need a dynamic `this` (object methods called as `obj.method()`, event handlers that rely on `this` being the element), or when you need `arguments`.

## Example
```ts
const greet = (name: string): string => `Hello, ${name}!`;

const nums = [1, 2, 3, 4, 5];
const squares = nums.map((n) => n * n);              // [1, 4, 9, 16, 25]
const evens = nums.filter((n) => n % 2 === 0);       // [2, 4]
const total = nums.reduce((sum, n) => sum + n, 0);   // 15

// returning an object literal — note the parentheses
const makeUser = (name: string) => ({ name, createdAt: Date.now() });

// arrow as class property keeps `this` bound to the instance
class Counter {
  count = 0;
  increment = (): void => {
    this.count++;
  };
}
const c = new Counter();
const inc = c.increment;   // detached from the object
inc();                     // still works — `this` is still c
console.log(c.count);      // 1

setTimeout(() => console.log(greet("TS")), 1000);
```

## Common mistakes / gotchas
- `() => { name: "x" }` returns **`undefined`** — the `{ }` is read as a function body. Write `() => ({ name: "x" })`.
- If a regular method is passed as a callback (`setTimeout(obj.method)`), it loses `this`. An arrow property or `obj.method.bind(obj)` fixes it.
- Arrow properties in a class are created **per instance** (not shared on the prototype) — a little more memory if you create thousands of objects.
- Arrow functions can't be used with `new` and have no `arguments` object — use rest params instead.
- Callback params are usually inferred (`nums.map((n) => ...)` → `n: number`), so you rarely need to annotate them.

## My doubts / to revisit
- [ ] How `this` works in normal functions vs arrows — try both in a class
- [ ] Generic arrow functions in `.tsx` files (`<T,>(x: T) => x`)
