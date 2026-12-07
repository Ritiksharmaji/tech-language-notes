# Readonly Properties in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-object-type-readonly-properties/
**Date studied:** 2026-12-07

## Key points
- `readonly` = the property can be **read** freely but **not reassigned** after it gets its value.
- Where it can be used:

| Place | Syntax | Can be set… |
|---|---|---|
| Class property | `readonly id: number;` | in the declaration or in the constructor only |
| Constructor param property | `constructor(public readonly id: number) {}` | from the constructor argument |
| Interface / type alias | `interface P { readonly x: number }` | when the object is created |
| Array type | `readonly string[]` / `ReadonlyArray<string>` | at creation — no `push`, `pop`, `splice`, index assignment |

- `readonly` is about **writing**; visibility is a separate thing (`public readonly`, `private readonly` both work) → see [Access Modifiers](02-access-modifiers.md).
- Utility type `Readonly<T>` makes **every** property of `T` readonly at once (my addition).
- `as const` on a literal makes everything readonly **deeply** and keeps literal types (my addition).
- Compile-time only (my addition): the JS output has no `readonly`, so the value can still change at runtime. Use `Object.freeze` for runtime protection.

### `readonly` vs `const` (my addition)
| | `const` | `readonly` |
|---|---|---|
| Applies to | variables | properties |
| Blocks | rebinding the variable | reassigning the property |

## Example
```ts
// 1. class property
class Order {
  readonly id: number;
  readonly createdAt = new Date();   // set in declaration
  status = "pending";

  constructor(id: number) {
    this.id = id;                    // ✅ allowed in the constructor
  }

  ship(): void {
    this.status = "shipped";         // ✅ normal property
    // this.id = 99;                 // ❌ Cannot assign to 'id' because it is a read-only property
  }
}
const o = new Order(101);
o.id;            // 101
// o.id = 5;     // ❌ read-only

// 2. parameter property shortcut
class Product {
  constructor(public readonly name: string, private readonly price: number) {}

  label(): string {
    return `${this.name} - ₹${this.price}`;
  }
}
const pen = new Product("Pen", 20);
pen.name;        // "Pen"
// pen.name = "Pencil"; // ❌ read-only

// 3. interface
interface Point {
  readonly x: number;
  readonly y: number;
}
const p: Point = { x: 10, y: 20 };
// p.x = 5;      // ❌ read-only

// 4. Readonly<T> utility
interface User { name: string; age: number }
const asha: Readonly<User> = { name: "Asha", age: 21 };
// asha.age = 22; // ❌ read-only

// 5. readonly arrays
const scores: readonly number[] = [90, 85, 70];
const names: ReadonlyArray<string> = ["Asha", "Ravi"];
scores[0];               // ✅ reading is fine
scores.map((s) => s + 5); // ✅ non-mutating methods return a new array
// scores.push(100);     // ❌ Property 'push' does not exist on type 'readonly number[]'
// names[0] = "X";       // ❌ Index signature only permits reading

// 6. shallow! nested objects can still change
class Team {
  constructor(readonly members: string[]) {}
}
const t = new Team(["Asha"]);
t.members.push("Ravi");      // ✅ allowed — only the *reference* is readonly
// t.members = [];           // ❌ read-only

// 7. as const → deep readonly + literal types
const settings = { theme: "dark", sizes: [12, 14] } as const;
// settings.theme = "light"; // ❌ read-only
// settings.sizes.push(16);  // ❌ push does not exist on readonly [12, 14]
```

## Common mistakes / gotchas
- `readonly` is **shallow**: a readonly array/object property can still have its *contents* mutated (see `Team`). Use `readonly string[]` for the type too, or `as const`.
- A `readonly` value can be changed through a **mutable alias** — `readonly` types are assignable to non-readonly ones for objects (my addition):
  ```ts
  const pt: Point = { x: 1, y: 2 };
  const mutable: { x: number; y: number } = pt;
  mutable.x = 100;   // compiles! pt.x is now 100
  ```
- `readonly number[]` is **not** assignable to `number[]` (the other way round works) — functions that only read arrays should accept `readonly T[]`.
- No runtime protection — use `Object.freeze()` if other JS code might write to it.
- Don't confuse with a getter-only property: both block assignment, but a getter can compute a new value each time → see [Getters & Setters](04-getters-and-setters.md).

## My doubts / to revisit
- [ ] Deep readonly types (`DeepReadonly<T>` with mapped + conditional types)
- [ ] `readonly` modifier vs `Object.freeze` — when do I need both?
