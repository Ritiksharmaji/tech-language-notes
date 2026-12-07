# Conditional Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-conditional-types/
**Date studied:** 2026-12-07

## Key points
- A conditional type is an **if/else at the type level**: pick one type or another depending on whether a type fits a constraint.
- Syntax — looks like the JS ternary:

```ts
type Result = T extends U ? X : Y;
//            ^ checked   ^ if T is assignable to U → X, otherwise → Y
```

- `extends` here means **"is assignable to"**, not class inheritance. `"hi" extends string` is true; `string extends "hi"` is false.
- Almost always used with **generics**, so the answer is computed per use: `IsString<number>` → `false`.
- Can be nested for several branches (`T extends string ? … : T extends number ? … : …`), but keep it readable.

### `infer` — capture a type inside the check
- Inside the `extends` part you can write `infer X` to **declare a type variable and let TS fill it in** from the matched type.
- `X` can only be used in the **true** branch.

| Goal | Conditional type |
|---|---|
| element of an array | `T extends (infer E)[] ? E : never` |
| value inside a promise | `T extends Promise<infer V> ? V : T` |
| return type of a function | `T extends (...args: any[]) => infer R ? R : never` |
| first tuple item (my addition) | `T extends [infer H, ...unknown[]] ? H : never` |
| constrained infer, TS 4.7+ (my addition) | `T extends [infer N extends number, ...unknown[]] ? N : never` |

- Built-ins like `ReturnType`, `Parameters`, `Awaited`, `Exclude`, `Extract`, `NonNullable` are all conditional types (my addition).

### Distribution over unions
- When the checked type is a **bare type parameter** (`T extends …`, not `[T] extends …`) and you pass a union, the condition runs **once per member** and the results are joined back into a union.
- `ToArray<string | number>` → `string[] | number[]` (not `(string | number)[]`).
- This is exactly how `Exclude` works: members that match become `never`, and `never` disappears from a union.
- To **turn distribution off**, wrap both sides in a tuple: `[T] extends [U] ? X : Y` (my addition).
- `never` is an empty union, so a distributive conditional on `never` gives `never` — surprising at first (my addition).

## Example
```ts
// 1. basic if/else on types
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<"Asha">;  // "yes"
type B = IsString<42>;      // "no"

// 2. nested branches → a readable type name
type TypeName<T> =
  T extends string ? "string" :
  T extends number ? "number" :
  T extends boolean ? "boolean" :
  T extends (...args: never[]) => unknown ? "function" :
  "object";

function typeName<T>(value: T): TypeName<T> {
  return (typeof value === "function" ? "function" : typeof value) as TypeName<T>;
}
const t1 = typeName("hi");    // type: "string"
const t2 = typeName(10);      // type: "number"

// 3. infer — pull types out of other types
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type UnwrapPromise<T> = T extends Promise<infer V> ? UnwrapPromise<V> : T;
type MyReturnType<F> = F extends (...args: never[]) => infer R ? R : never;
type FirstArg<F> = F extends (first: infer P, ...rest: never[]) => unknown ? P : never;

type Scores = ElementOf<number[]>;                          // number
type Data = UnwrapPromise<Promise<Promise<string>>>;        // string
type Made = MyReturnType<() => { ok: boolean }>;            // { ok: boolean }
type Name = FirstArg<(name: string, age: number) => void>;  // string

const score: Scores = 99;
// const wrong: Scores = "99";  // ❌ Type 'string' is not assignable to type 'number'

// 4. infer from tuples (with an `extends` constraint on infer)
type Head<T extends readonly unknown[]> = T extends readonly [infer H, ...unknown[]] ? H : never;
type FirstNum<T> = T extends [infer N extends number, ...unknown[]] ? N : never;
type H = Head<["Ravi", 30]>;       // "Ravi"
type N1 = FirstNum<[7, "x"]>;      // 7
type N2 = FirstNum<["x", 7]>;      // never

// 5. distribution over unions
type ToArray<T> = T extends unknown ? T[] : never;
type Dist = ToArray<string | number>;           // string[] | number[]

type ToArrayNoDist<T> = [T] extends [unknown] ? T[] : never;
type NoDist = ToArrayNoDist<string | number>;   // (string | number)[]

const d1: Dist = ["a", "b"];         // ok — all strings
// const d2: Dist = ["a", 1];        // ❌ mixed array not allowed
const d3: NoDist = ["a", 1];         // ok

// 6. writing Exclude / Extract yourself
type MyExclude<T, U> = T extends U ? never : T;
type MyExtract<T, U> = T extends U ? T : never;
type Shape = "circle" | "square" | "triangle";
type Round = MyExtract<Shape, "circle">;      // "circle"
type Angular = MyExclude<Shape, "circle">;    // "square" | "triangle"

// 7. conditional type for a function's return value
type Payload<T extends "text" | "json"> = T extends "text" ? string : Record<string, unknown>;

function parse<T extends "text" | "json">(kind: T, raw: string): Payload<T> {
  // TS can't narrow T inside the body, so a cast is needed here
  return (kind === "text" ? raw : JSON.parse(raw)) as Payload<T>;
}
const txt = parse("text", "hello");          // string
const obj = parse("json", '{"a":1}');        // Record<string, unknown>

const angular: Angular = "square";
console.log(t1, t2, score, d1, d3, angular, txt, obj);
```

## Common mistakes / gotchas
- `extends` is **assignability**, not equality — `"a" extends string` is true, so `IsString<"a">` is `"yes"`.
- Unexpected union results usually mean **distribution** kicked in. Wrap in `[T] extends [U]` if you want to test the union as a whole.
- `IsString<never>` gives `never`, not `"no"` — distribution over an empty union. Use `[T] extends [never]` to detect `never`. (my addition)
- `infer` only works **inside the `extends` clause** of a conditional type, and the inferred name is only visible in the true branch.
- Inside a generic function body TS **can't pick a branch** of `Payload<T>` for you (T is unknown there), so returning a value usually needs an `as` cast or overloads. (my addition)
- `any` as the checked type returns **both branches as a union** (`IsString<any>` → `"yes" | "no"`). (my addition)
- Deeply nested conditional types are hard to read and slow to check — split them into named helper types.

## My doubts / to revisit
- [ ] Why `Payload<T>` can't be narrowed inside the function body (TS 5.x still requires a cast) — check the newer TS release notes
- [ ] More `infer` practice: template literal inference like `` T extends `${infer A}-${infer B}` ? … ``
