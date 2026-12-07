# Type Annotations in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-is-type-annotations-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A type annotation is **`: Type`** written after a name — it tells TS exactly what type you expect.
- Benefits: errors are caught while coding, code documents itself, and the editor gives better autocomplete.
- Where annotations go:

| Place | Syntax |
|-------|--------|
| Variable | `let city: string = "Pune";` |
| Function parameter | `function f(x: number)` |
| Function return | `function f(x: number): string` |
| Object | `let p: { name: string; age: number }` |
| Array | `let ids: number[]` or `Array<number>` |
| Mixed array (union) | `let vals: (string \| number)[]` |
| Class property / constructor / method | see example |

## Example
```ts
// variables
let city: string = "Pune";
let pin: number = 411001;
let isMetro: boolean = true;

// function: params + return type
function greet(name: string): string {
  return `Hello, ${name}`;
}

// arrow function
const square = (n: number): number => n * n;

// object
let student: { name: string; age: number; email?: string } = {
  name: "Asha",
  age: 21,            // email is optional (?)
};

// arrays
let marks: number[] = [80, 92];
// marks.push("A");   // ❌ Argument of type 'string' is not assignable to 'number'
let mixed: (string | number)[] = ["a", 1];

// class
class Rectangle {
  constructor(public width: number, public height: number) {}
  area(): number {
    return this.width * this.height;
  }
}
console.log(new Rectangle(5, 10).area()); // 50
```

## Common mistakes / gotchas
- `string | number[]` ≠ `(string | number)[]` — brackets matter. The first means "a string **or** an array of numbers".
- Inline object types get long; move them into a `type` or `interface` and reuse it.
- Annotating a function return type is optional but useful on public / exported functions — it stops you returning the wrong thing by accident.
- Don't over-annotate: `let count: number = 0` is redundant because TS already infers `number` (see `05-type-inference.md`).
- `?` marks an optional property or parameter; its type becomes `T | undefined`.

## My doubts / to revisit
- [ ] `public width` in the constructor (parameter properties) → Classes & OOP section
- [ ] `type` alias vs `interface` for object annotations
