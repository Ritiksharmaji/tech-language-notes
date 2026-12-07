# Generic Classes in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-generic-classes/
**Date studied:** 2026-12-07

## Key points
- A **generic class** declares type parameters after the class name: `class Box<T> { ... }`. Every property and method inside can use `T`.
- Each **instance** fixes its own `T`: a `Box<number>` and a `Box<string>` are separate, fully checked types.
- `T` can be **inferred from the constructor** (`new Box(5)` → `Box<number>`) or passed explicitly (`new Box<number>(5)`).
- Same features as generic functions:
  - **Constraints**: `class Calc<T extends number>` — only `number` (and number literal types) allowed. More in [03-generic-constraints.md](./03-generic-constraints.md).
  - **Multiple parameters**: `class Pair<K, V>`.
  - **Defaults**: `class Store<T = string>` — used when no type is given and none can be inferred.
- **Static members can't use `T`** — statics belong to the class itself, which is shared by every `Box<...>`, so there's no single `T` for them.
- Generic **interfaces** work the same way, and a class can implement one: `class MemoryRepo<T> implements Repo<T>` (my addition).
- Generic classes are what built-ins like `Map<K, V>`, `Set<T>`, `Promise<T>` are (my addition).

| Feature | Syntax | Note |
|---|---|---|
| Basic | `class Box<T>` | one type per instance |
| Constraint | `class Box<T extends Shape>` | `T` must be assignable to `Shape` |
| Several params | `class Pair<K, V>` | each inferred separately |
| Default | `class Box<T = string>` | fallback when not inferred |
| Static | `static count = 0` | can't mention `T` |

## Example
```ts
// 1. basic container
class Box<T> {
  constructor(private value: T) {}
  get(): T {
    return this.value;
  }
  set(next: T): void {
    this.value = next;
  }
}
const numBox = new Box(10);          // Box<number> (inferred)
const strBox = new Box<string>("Asha");
numBox.set(20);
// numBox.set("twenty");             // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
strBox.get().toUpperCase();          // "ASHA"

// 2. constraint
class Doubler<T extends number> {
  constructor(private n: T) {}
  double(): number {
    return this.n * 2;
  }
}
new Doubler(21).double();            // 42
// new Doubler("21");                // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
// new Doubler<string>("21");        // ❌ Type 'string' does not satisfy the constraint 'number'

// 3. two type parameters
class Pair<K, V> {
  constructor(public key: K, public value: V) {}
  toString(): string {
    return `${String(this.key)} = ${String(this.value)}`;
  }
}
const score = new Pair("Ravi", 88);  // Pair<string, number>

// 4. default type parameter
class Store<T = string> {
  private items: T[] = [];
  add(item: T): this {
    this.items.push(item);
    return this;
  }
  all(): readonly T[] {
    return this.items;
  }
}
const tags = new Store();            // Store<string> (default)
tags.add("ts").add("notes");
const ids = new Store<number>().add(1).add(2);

// 5. static members are shared and can't use T
class Tracked<T> {
  static created = 0;
  // static last: T;                 // ❌ Static members cannot reference class type parameters
  constructor(public data: T) {
    Tracked.created++;
  }
}
new Tracked("a");
new Tracked(1);
console.log(Tracked.created);        // 2 — one counter for every Tracked<...>

// 6. generic interface + implementing class (my addition)
interface Repo<T extends { id: number }> {
  save(item: T): void;
  find(id: number): T | undefined;
}
class MemoryRepo<T extends { id: number }> implements Repo<T> {
  private rows = new Map<number, T>();
  save(item: T): void {
    this.rows.set(item.id, item);
  }
  find(id: number): T | undefined {
    return this.rows.get(id);
  }
}
const students = new MemoryRepo<{ id: number; name: string }>();
students.save({ id: 1, name: "Asha" });
console.log(students.find(1)?.name); // "Asha"

console.log(score.toString(), tags.all(), ids.all());
```

## Common mistakes / gotchas
- **Empty constructor → `unknown`**: `new Box()` with no argument and no default can't infer `T`; give the type explicitly (`new Box<number>()`) or add a default `<T = ...>` (my addition).
- **Statics and `T`** — `static x: T` ❌. If a static needs a type, make the static **method** itself generic: `static of<U>(v: U) { return new Box(v); }` (my addition).
- `T` is **erased at runtime** — you can't do `new T()` or `x instanceof T` inside the class. Pass a constructor or a check function in if you need runtime type info (my addition).
- `T extends number` allows `number` **and** literal types like `21` — not "only `number`" as the article says; the field type will be the literal when inferred from a literal (my addition).
- A method that returns `this` (like `Store.add`) keeps the exact instance type, so chaining stays typed: `new Store<number>().add(1).add(2)` is still a `Store<number>` (my addition).
- The GfG code blocks are labelled "JavaScript" but use TS-only syntax (type parameters, `private`).

## My doubts / to revisit
- [ ] Generic class **inheritance**: `class NumberBox extends Box<number>` vs `class LoggedBox<T> extends Box<T>`
- [ ] Variance — is a `Box<"a">` assignable to `Box<string>`? (relates to the `in`/`out` annotations) — see also [03-generic-constraints.md](./03-generic-constraints.md)
