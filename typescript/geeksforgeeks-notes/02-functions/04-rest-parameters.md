# Rest Parameters in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/rest-parameters-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A rest parameter `...name: Type[]` collects **any number** of arguments into one array.
- The annotation is always an **array type** (`number[]`, `string[]`, or a tuple) — it types each element.
- Rules:
  - It must be the **last** parameter.
  - Only **one** rest parameter per function.
  - Called with no extra args → it's an empty array `[]`, never `undefined`.
- Opposite operation = **spread** (`...arr`) when *calling* a function — it unpacks an array into separate arguments.

| | Where | Does |
|---|---|---|
| Rest `...xs` | in the **parameter list** | packs args → array |
| Spread `...xs` | in the **call** / array / object | unpacks array → args |

## Example
```ts
function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}
sum(1, 2, 3);        // 6
sum(5, 10, 15);      // 30
sum();               // 0

function average(...numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return sum(...numbers) / numbers.length;   // spread back into sum
}
average(10, 20, 30, 40, 50); // 30
average(1, 10);              // 5.5

// normal params first, rest last
function describe(role: string, ...names: string[]): string {
  return `${names.join(", ")} ${names.length > 1 ? "are" : "is"} ${role}`;
}
describe("coders", "Asha", "Ravi");  // "Asha, Ravi are coders"

// spreading an existing array into the call
const scores = [4, 8, 15];
sum(...scores);       // 27

// tuple type for a fixed shape (my addition)
function point(...coords: [number, number]): string {
  return `(${coords[0]}, ${coords[1]})`;
}
point(3, 4);          // "(3, 4)"
```

## Common mistakes / gotchas
- Rest param not last → error **TS1014: "A rest parameter must be last in a parameter list."**
  ```ts
  // function job(...people: string[], title: string) {} // ❌
  function job(title: string, ...people: string[]) {}   // ✅
  ```
- `...nums: number` ❌ — it must be an array type: `...nums: number[]`.
- Spreading a plain `number[]` into a function that expects exactly 2 params fails, because TS doesn't know the length. Use a tuple (`[number, number]`) or `as const`.
- Prefer rest params over the old `arguments` object — `arguments` isn't a real array and doesn't exist in arrow functions.

## My doubts / to revisit
- [ ] Rest in destructuring: `const [first, ...others] = arr;` and `const { id, ...rest } = obj;`
- [ ] Labelled tuple rest params: `...args: [name: string, age: number]`
