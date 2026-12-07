# Getters & Setters in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/how-to-use-getters-setters-in-typescript/
**Date studied:** 2026-12-07

## Key points
- **Accessors** look like properties to the caller but run code behind the scenes.
  - `get prop()` — runs when you **read** `obj.prop` (no parentheses).
  - `set prop(value)` — runs when you **assign** `obj.prop = value`.
- Common uses:

| Use | Example |
|---|---|
| Guard a private field | `get name()` returns `this._name` |
| Validate input | setter rejects an empty name or an age outside a range |
| Computed value | `get area()` returns `width * height` — nothing stored |
| Combine / split fields | `set fullName("Asha Rao")` fills `first` and `last` |
| Transform input | setter trims / lowercases before storing (my addition) |

- Usual pattern: store data in a `private _field` (or `#field`) and expose it via `get field()` / `set field()`.
- **Getter only** → the property is read-only for callers; assigning is a compile error (my addition: TS infers it as `readonly`).
- Rules (my addition):
  - A getter takes **no** parameters; a setter takes **exactly one** and has **no return type annotation**.
  - The getter must be **at least as visible** as the setter: `public get` + `private set` ✅ (read-only from outside), `private get` + `public set` ❌.
  - Since TS 5.1 the getter and setter may have **unrelated types** (e.g. setter accepts `string | number`, getter returns `number`); before 4.3 they had to match exactly.
  - Accessors need target ES5+ (fine with es2022).
- For invalid input, **throwing** an error is usually better than just logging — the caller then knows the assignment failed (my addition; the GfG examples only `console.log`).

## Example
```ts
class Person {
  private _name = "";
  private _age = 0;

  constructor(name: string, age: number) {
    this.name = name;   // goes through the setter → validated
    this.age = age;
  }

  get name(): string {
    return this._name;
  }
  set name(value: string) {
    const trimmed = value.trim();           // transform
    if (trimmed === "") throw new Error("Name cannot be empty");
    this._name = trimmed;
  }

  get age(): number {
    return this._age;
  }
  set age(value: number) {
    if (!Number.isInteger(value) || value < 0 || value > 150) {
      throw new RangeError(`Invalid age: ${value}`);
    }
    this._age = value;
  }
}

const asha = new Person("  Asha ", 21);
asha.name;          // "Asha" (trimmed) — no () needed
asha.age = 22;      // setter runs
// asha.age = -5;   // compiles, but throws RangeError at runtime
// asha._age;       // ❌ Property '_age' is private

// computed getter, no setter → read-only from outside
class Rectangle {
  constructor(public width: number, public height: number) {}

  get area(): number {
    return this.width * this.height;
  }
}
const r = new Rectangle(10, 5);
r.area;             // 50
r.width = 4;
r.area;             // 20 — always up to date
// r.area = 100;    // ❌ Cannot assign to 'area' because it is a read-only property

// one accessor backed by two fields
class Contact {
  constructor(private first: string, private last: string) {}

  get fullName(): string {
    return `${this.first} ${this.last}`;
  }
  set fullName(value: string) {
    const parts = value.trim().split(/\s+/);
    if (parts.length < 2) throw new Error("Need first and last name");
    this.first = parts[0]!;
    this.last = parts.slice(1).join(" ");   // keeps middle names
  }
}
const c = new Contact("Ravi", "Kumar");
c.fullName = "Ravi Shankar Kumar";
c.fullName;         // "Ravi Shankar Kumar"

// TS 5.1+: setter can accept a wider type than the getter returns
class Thermostat {
  #celsius = 20;
  get celsius(): number {
    return this.#celsius;
  }
  set celsius(value: number | string) {
    this.#celsius = typeof value === "string" ? parseFloat(value) : value;
  }
}
const th = new Thermostat();
th.celsius = "22.5";
th.celsius;         // 22.5 (number)

// accessors also work in object literals
const counter = {
  _count: 0,
  get doubled(): number {
    return this._count * 2;
  },
};
counter.doubled;    // 0
```

## Common mistakes / gotchas
- Calling it like a method: `r.area()` ❌ — "This expression is not callable". Accessors are used **without** `()`.
- Infinite recursion: inside `set name(v)` writing `this.name = v` calls the setter again forever. Store into a different field (`_name` / `#name`).
- Naming clash: the backing field can't have the same name as the accessor — that's why `_name` / `#name` is the convention.
- Getter-only properties are blocked at compile time, and in strict-mode JS (all class code) the assignment **throws a TypeError** at runtime (my addition).
- Setters that only `console.log` on bad input silently keep the old value — the caller never finds out. Prefer throwing.
- Splitting a full name on a single space (`split(" ")`, as GfG does) breaks on middle names or double spaces — use `/\s+/` and join the rest.
- Don't wrap every field in a getter/setter pair that does nothing — a public field is fine until you actually need logic (my addition).
- `private get` + `public set` ❌ — "A get accessor must be at least as accessible as the setter". The reverse (`public get` + `private set`) is fine.

## My doubts / to revisit
- [ ] Getter vs `readonly` field — see [Readonly Properties](03-readonly-properties.md); when is a computed getter worth it?
- [ ] Accessors declared in interfaces (`get x(): number` in an `interface`) — see [Implementing Interfaces](05-implementing-interfaces.md)
