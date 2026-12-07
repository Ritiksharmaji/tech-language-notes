# Generic Functions in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-are-generics-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A **generic** is a function (or class/interface) that takes a **type parameter**, a placeholder like `T`, that gets filled in when the function is called.
- Why: write the logic **once** and use it with many types, while **keeping** the exact type (unlike `any`, which throws the type away).
- Syntax: put the type parameter in angle brackets before the parameter list, then use it in params and/or return type:
  ```ts
  function identity<T>(value: T): T { return value; }
  ```
- Calling:
  - **Inferred** (usual way): `identity("hi")` → `T` is the literal `"hi"` (a `let` variable then widens it to `string`).
  - **Explicit**: `identity<number>(5)` — needed when TS can't infer `T` from the arguments (e.g. `T` only appears in the return type) (my addition).
- Arrays: `T[]` (or `Array<T>`) keeps the element type — a `string[]` in gives a `string[]` out.
- **Multiple type parameters**: `<T, U>` when inputs have different, unrelated types. Return type can combine them, e.g. `(T | U)[]` or `[T, U]`.
- **Constraints** (`T extends { length: number }`) limit what `T` can be — full details in [03-generic-constraints.md](./03-generic-constraints.md).
- Generic arrow functions: `const first = <T,>(arr: T[]): T | undefined => arr[0];` (the trailing comma `<T,>` is only needed in `.tsx` files) (my addition).
- Default type parameter: `<T = string>` is used when nothing is passed and nothing can be inferred (my addition).

| Approach | Accepts any type? | Keeps the type? |
|---|---|---|
| `function f(x: any): any` | ✅ | ❌ result is `any` |
| `function f(x: unknown): unknown` | ✅ | ❌ must narrow before use |
| `function f<T>(x: T): T` | ✅ | ✅ |
| Overloads per type | only listed types | ✅ but repetitive |

## Example
```ts
// 1. identity: output type follows input type
function echo<T>(value: T): T {
  return value;
}
const a = echo("Asha");      // a: "Asha" (literal type, because of const)
let a2 = echo("Asha");       // a2: string (let widens it)
a2 = "Ravi";                 // ✅ fine because a2 is string
const b = echo(42);          // b: 42
const c = echo<number>(42);  // explicit type argument → number

// 2. arrays keep their element type
function copyList<T>(items: T[]): T[] {
  return [...items];
}
const nums = copyList([1, 2, 3]);       // number[]
const names = copyList(["Asha", "Ravi"]); // string[]
nums.push(4);
// nums.push("five");                   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'

// 3. two type parameters
function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}
const p = pair("age", 21);              // [string, number]

function joinLists<T, U>(left: T[], right: U[]): (T | U)[] {
  return [...left, ...right];
}
const mixed = joinLists([1, 2], ["x", "y"]); // (string | number)[]

// 4. T only in the return type → must pass it explicitly (my addition)
function parseJson<T>(text: string): T {
  return JSON.parse(text) as T; // trust me: no runtime check here!
}
interface User { name: string; age: number }
const user = parseJson<User>('{"name":"Ravi","age":30}');
console.log(user.name.toUpperCase()); // RAVI

// 5. generic arrow function + default type parameter (my addition)
const firstItem = <T,>(arr: T[]): T | undefined => arr[0];
const f1 = firstItem(["a", "b"]);       // string | undefined

function makeBox<T = string>(value?: T): { value: T | undefined } {
  return { value };
}
const box = makeBox();                  // { value: string | undefined }

// 6. a preview of constraints
function lengthOf<T extends { length: number }>(x: T): number {
  return x.length;
}
lengthOf("hello");    // 5
lengthOf([1, 2, 3]);  // 3
// lengthOf(10);      // ❌ Argument of type 'number' is not assignable to parameter of type '{ length: number; }'

console.log(a, a2, b, c, names, p, mixed, f1, box);
```

## Common mistakes / gotchas
- **Using `any` instead of a generic** — `function f(x: any): any` compiles but every caller gets `any` back, so no checking afterwards.
- **A type parameter used only once is pointless**: `function log<T>(x: T): void` is no better than `x: unknown`. A generic is useful when `T` **links** two places (param ↔ return, or param ↔ param) (my addition).
- `parseJson<T>` style functions are really **assertions in disguise** — `T` is never checked at runtime. See [04-type-assertions.md](./04-type-assertions.md).
- Inside the function you **can't** use `T`'s properties unless you constrain it: `function f<T>(x: T) { x.length }` ❌ "Property 'length' does not exist on type 'T'".
- Inference picks from **all** arguments: `pair<string, number>("a", "b")` ❌ if you pass explicit types that don't match.
- In `.tsx` files `<T>(x: T) => x` is read as JSX — write `<T,>` or `<T extends unknown>`.
- The GfG code blocks are labelled "JavaScript" but they're TypeScript — generics don't exist in JS; they're erased when compiled.

## My doubts / to revisit
- [ ] How inference picks `T` when arguments disagree (e.g. `joinLists` vs a single `T[]` for both) — widening vs error
- [ ] Generics in interfaces and type aliases (`interface Box<T>`, `type Result<T, E>`) — continue in [02-generic-classes.md](./02-generic-classes.md) and built-in types like `Array<T>`, `Promise<T>`, `Record<K, V>`
