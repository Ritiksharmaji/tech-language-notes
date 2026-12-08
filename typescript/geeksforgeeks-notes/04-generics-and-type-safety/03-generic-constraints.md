# Generic Constraints in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-generic-constraints/
**Date studied:** 2026-12-07

## Key points
- A plain `<T>` can be **anything**, so inside the function you can't touch any property of `T`. A **constraint** narrows what `T` may be, so you can safely use what the constraint promises.
- Syntax: `<T extends Constraint>` — `T` must be **assignable to** `Constraint`.
- Because TS is **structural**, "assignable" means "has at least these members" — extra properties are fine (my addition — the article says "has a `name` property", which is the simplified version).
- Common kinds of constraint:

| Constraint | Meaning | Example use |
|---|---|---|
| `T extends { length: number }` | anything with `.length` | strings, arrays |
| `T extends SomeInterface` | must match the interface's shape | objects, class instances |
| `K extends keyof T` | `K` must be a key of `T` | safe property lookup |
| `T extends string \| number` | union of allowed types | IDs, keys |
| `T extends (...args: any[]) => any` | must be a function | wrappers, decorators (my addition) |
| `T extends A & B` | must satisfy both | "multiple constraints" (my addition) |

- **`keyof` + indexed access**: `function get<T, K extends keyof T>(obj: T, key: K): T[K]` — the key is checked and the return type is the **exact** property type.
- A **class** that `implements` an interface satisfies a constraint on that interface — but so does any plain object with the same shape (my addition).
- Constraints can be combined with **defaults**: `<T extends object = {}>` — the default must itself satisfy the constraint (my addition).
- Constraints are **compile-time only**; nothing is checked at runtime (my addition).

## Example
```ts
// 1. constraint on a shape
interface Named {
  name: string;
}
function greet<T extends Named>(who: T): string {
  return `Hello, ${who.name}`;      // ✅ allowed because T has name
}
greet({ name: "Asha" });
greet({ name: "Ravi", age: 30 });   // ✅ extra props are fine (structural)
// greet({ age: 30 });              // ❌ Object literal may only specify known properties, and 'age' does not exist in type 'Named'

function noConstraint<T>(x: T) {
  // return x.name;                 // ❌ Property 'name' does not exist on type 'T'
  return x;
}

// 2. why not just use the interface as the param type?
function withName<T extends Named>(who: T): T {
  return who;                       // returns the FULL type, not just Named
}
const r = withName({ name: "Ravi", city: "Pune" });
r.city;                             // ✅ still known — would be lost with (who: Named): Named

// 3. keyof constraint
interface Team {
  name: string;
  players: number;
}
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const team: Team = { name: "Cricket", players: 11 };
const count = getProp(team, "players");   // number
const label = getProp(team, "name");      // string
// getProp(team, "coach");                // ❌ '"coach"' is not assignable to '"name" | "players"'

// 4. interface + class
interface HasGear {
  gearCount(): number;
}
class Cricket implements HasGear {
  constructor(private players: number) {}
  gearCount(): number {
    return this.players * 2;
  }
}
function describeGear<T extends HasGear>(sport: T): string {
  return `Gear needed: ${sport.gearCount()}`;
}
describeGear(new Cricket(11));            // "Gear needed: 22"
describeGear({ gearCount: () => 4 });     // ✅ plain object with the same shape also works

// 5. union and multiple constraints (my addition)
function toId<T extends string | number>(raw: T): string {
  return `id-${raw}`;
}
toId(7);
toId("x9");
// toId(true);                            // ❌ 'boolean' is not assignable to 'string | number'

interface Timestamped {
  createdAt: Date;
}
function latest<T extends Named & Timestamped>(items: T[]): T | undefined {
  return [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
}
const newest = latest([
  { name: "Asha", createdAt: new Date("2026-01-01") },
  { name: "Ravi", createdAt: new Date("2026-06-01") },
]);
console.log(newest?.name);                // "Ravi"

// 6. one type parameter constrained by another (my addition)
function assignDefaults<T extends object, D extends Partial<T>>(obj: T, defaults: D): T & D {
  return { ...defaults, ...obj };
}
const settings = assignDefaults({ theme: "dark" }, { theme: "light" });
console.log(settings.theme, count, label);
```

## Common mistakes / gotchas
- **Constraint vs plain param type** — if you only read the value and return nothing typed, `(x: Named)` is simpler. Use `<T extends Named>` when you need to **return or pass on** the caller's full type (example 2) (my addition).
- `K extends keyof T` with `T` being a union only allows keys **common to all** members (my addition).
- `keyof T` can include `number | symbol` keys, not only strings — use `K extends keyof T & string` if you need a string (e.g. for template literals) (my addition).
- Constraints don't exist at runtime: you can't check `if (x extends Named)` — use a type guard instead. See [04-type-assertions.md](./04-type-assertions.md).
- `T extends {}` means "anything except `null`/`undefined`", **not** "an object" — use `T extends object` for objects (my addition).
- Object literals passed **directly** to a non-generic `Named` param get excess-property errors, but `T extends Named` does not complain about extras — that's expected, since `T` captures the extras.
- GfG labels the code blocks "JavaScript" but interfaces and `extends` constraints are TS-only.

## My doubts / to revisit
- [ ] `extends` in **conditional types** (`T extends string ? A : B`) — same keyword, different meaning; how it relates to constraints
- [ ] Built-in generic helpers that rely on constraints: `Pick<T, K extends keyof T>`, `Record<K extends keyof any, V>` — link back to [01-generic-functions.md](./01-generic-functions.md)
