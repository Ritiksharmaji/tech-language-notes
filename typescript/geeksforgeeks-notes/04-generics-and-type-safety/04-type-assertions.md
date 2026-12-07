# Type Assertions (and Type Guards) in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/type-assertions-and-guards/
**Date studied:** 2026-12-07

## Key points

### Type assertions — "trust me, compiler"
- An assertion tells TS to **treat a value as a certain type**. It changes only the compile-time type — **no runtime check, no conversion**.
- Two syntaxes, same meaning:
  - `value as string` ← preferred
  - `<string>value` ← old style, **not allowed in `.tsx`** (clashes with JSX)
- Reasonable uses: DOM elements you know the type of (`getElementById(...) as HTMLInputElement`), data whose shape you know better than TS, refining `unknown` when you've already checked it elsewhere.
- TS only allows an assertion if the two types **overlap** (one is assignable to the other). `"hi" as number` ❌. Forcing it with `as unknown as number` (double assertion) compiles but is almost always a bug (my addition).
- **Non-null assertion `x!`** — removes `null | undefined` from the type. Same "trust me" rule: if it's actually null you crash at runtime (my addition).
- **`as const`** — not really an assertion about the type; it makes a literal **as narrow and readonly as possible**: `["a", "b"] as const` → `readonly ["a", "b"]` (my addition).
- **`satisfies`** (TS 4.9+) — checks a value matches a type **without** changing its inferred type. Safer than `as` for config objects (my addition).

### Type guards — check at runtime, TS narrows for you
| Guard | Works for | Example |
|---|---|---|
| `typeof x === "string"` | primitives (`string`, `number`, `boolean`, `bigint`, `symbol`, `undefined`, `function`, `object`) | `if (typeof id === "number")` |
| `x instanceof Class` | class instances | `if (pet instanceof Dog)` |
| `"prop" in x` | object shapes / interfaces | `if ("sail" in v)` |
| `x.kind === "circle"` | discriminated unions (my addition) | `switch (shape.kind)` |
| `x !== null`, `if (x)` | removing `null`/`undefined` (my addition) | `if (user) user.name` |
| `Array.isArray(x)` | arrays (my addition) | `if (Array.isArray(v))` |
| `function isCat(x): x is Cat` | your own custom check (type predicate) | `if (isCat(pet))` |
| `function assertIsString(x): asserts x is string` | throw-if-wrong helpers (my addition) | `assertIsString(v); v.trim()` |

### Assertion vs guard
| | Assertion (`as`, `!`) | Guard (`typeof`, `in`, predicate…) |
|---|---|---|
| Runtime check | ❌ none | ✅ real check |
| Who guarantees correctness | you | the code |
| If wrong | crash later, far from the cause | the other branch runs |
| Use when | TS truly can't know, and you're sure | value comes from outside / is a union |

## Example
```ts
// ---------- 1. assertions ----------
const raw: unknown = "TypeScript is fun";
const len1 = (raw as string).length;      // 17 — "as" syntax
const len2 = (<string>raw).length;        // 17 — angle-bracket syntax (not in .tsx)

// const bad = "hi" as number;            // ❌ Conversion of type 'string' to type 'number' may be a mistake
const forced = "hi" as unknown as number; // compiles, but forced is really a string! (don't do this)

// DOM: TS only knows it's HTMLElement | null
const input = document.getElementById("email") as HTMLInputElement | null;
if (input) console.log(input.value);

// ---------- 2. non-null assertion ! (my addition) ----------
const scores = new Map<string, number>([["Asha", 90]]);
const ashaScore = scores.get("Asha")!;    // number (we just put it there)
// const ravi = scores.get("Ravi")!;      // compiles, but undefined at runtime → bugs later

// ---------- 3. as const and satisfies (my addition) ----------
const roles = ["admin", "student"] as const;   // readonly ["admin", "student"]
type Role = (typeof roles)[number];            // "admin" | "student"
// roles.push("guest");                        // ❌ Property 'push' does not exist on readonly tuple

type Theme = { color: string; size: number | "auto" };
const theme = { color: "teal", size: 12 } satisfies Theme;
theme.size.toFixed(1);                         // ✅ still number (with "as Theme" it'd be number | "auto")

// ---------- 4. type guards ----------
function describe(v: number | string): string {
  if (typeof v === "string") return `text of length ${v.length}`;
  return `number ${v.toFixed(2)}`;             // narrowed to number
}

class Animal {
  move(): string { return "moving"; }
}
class Dog extends Animal {
  bark(): string { return "woof"; }
}
function act(a: Animal): string {
  return a instanceof Dog ? a.bark() : a.move();
}

interface Car { drive(): string }
interface Boat { sail(): string }
function go(v: Car | Boat): string {
  return "drive" in v ? v.drive() : v.sail();
}

// discriminated union (my addition)
type Shape =
  | { kind: "circle"; r: number }
  | { kind: "square"; side: number };
function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.side ** 2;
  }
}

// user-defined type guard (type predicate)
interface Cat { type: "cat"; meow(): string }
interface Puppy { type: "puppy"; yip(): string }
function isCat(p: Cat | Puppy): p is Cat {
  return p.type === "cat";
}
const pet: Cat | Puppy = { type: "cat", meow: () => "meow" };
if (isCat(pet)) console.log(pet.meow());

// assertion function (my addition)
function assertIsString(v: unknown): asserts v is string {
  if (typeof v !== "string") throw new Error("not a string");
}
const fromApi: unknown = "  Ravi ";
assertIsString(fromApi);
console.log(fromApi.trim());                   // narrowed to string after the call

// ---------- 5. guard instead of assertion for outside data ----------
interface Student { name: string; age: number }
function isStudent(x: unknown): x is Student {
  return (
    typeof x === "object" && x !== null &&
    "name" in x && typeof x.name === "string" &&
    "age" in x && typeof x.age === "number"
  );
}
const parsed: unknown = JSON.parse('{"name":"Asha","age":20}');
// const s = parsed as Student;                // compiles, but nothing was checked
if (isStudent(parsed)) console.log(parsed.name);

console.log(len1, len2, forced, ashaScore, roles, describe(3.14159), act(new Dog()),
  go({ drive: () => "driving" }), area({ kind: "square", side: 3 }));
const someRole: Role = "admin";
console.log(someRole);
```

## Common mistakes / gotchas
- **Assertions are not casts/conversions** — `"42" as unknown as number` is still the string `"42"` at runtime. To convert use `Number("42")`, `String(x)` etc.
- **Using `as` to silence an error** usually hides a real bug. Prefer a guard (example 5) or fixing the type.
- `as SomeType` on an object literal **skips missing-property checks**: `const u = {} as Student` compiles even though it's empty. Use a type annotation (`const u: Student = ...`) or `satisfies` instead (my addition).
- `x!` everywhere is a smell — every `!` is a place you can crash with "Cannot read properties of undefined" (my addition).
- A type predicate (`x is Cat`) is **only as good as its body** — TS trusts it; if `isCat` returns `true` wrongly, you get the same problems as a bad assertion (my addition).
- `typeof null === "object"` — so `typeof x === "object"` alone doesn't rule out `null`; add `x !== null` (my addition).
- `instanceof` doesn't work for interfaces/type aliases (they don't exist at runtime) — use `in` or a discriminant field.
- `<Type>value` syntax breaks in `.tsx` files — just always use `as`.
- GfG labels the code blocks "JavaScript", but `as`, type predicates and interfaces are TS-only.

## My doubts / to revisit
- [ ] Exhaustiveness checks with `never` in the `switch` of a discriminated union (`const _x: never = s`)
- [ ] Runtime validation libraries (e.g. zod) vs hand-written guards like `isStudent` — and how `parseJson<T>` in [01-generic-functions.md](./01-generic-functions.md) is really an unchecked assertion
