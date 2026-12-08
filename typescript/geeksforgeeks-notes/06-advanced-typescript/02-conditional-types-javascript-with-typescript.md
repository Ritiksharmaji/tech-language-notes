# Conditional Types — JavaScript vs TypeScript

> Companion to [02-conditional-types.md](02-conditional-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Conditional types are an `if/else` that runs **in the compiler**, on types. JavaScript only has the runtime version: a ternary or `if` on actual values.

| | JavaScript | TypeScript |
|---|---|---|
| Syntax | `cond ? a : b` on **values** | `T extends U ? X : Y` on **types** |
| When it runs | every time the code runs | once, while compiling |
| "Is it a string?" | `typeof x === "string"` | `T extends string` |
| Get the item inside an array / promise | `arr[0]`, `await p` | `infer E`, `infer V` |
| Result for a mixed list | decided per value at runtime | distributes over each union member |
| Exists in the output `.js` | ✅ | ❌ erased |

## 1. `if/else` on types

**JavaScript** — the check runs on a value, at runtime
```js
function isString(value) {
  return typeof value === "string" ? "yes" : "no";
}
console.log(isString("Asha"), isString(42));   // yes no
```

**TypeScript** — the check runs on a type, at compile time
```ts
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<"Asha">;   // "yes"
type B = IsString<42>;       // "no"

const a: A = "yes";
// const b: B = "yes";       // ❌ Type '"yes"' is not assignable to type '"no"'.
console.log(a);              // yes
```

**What changed:** same ternary idea, but `extends` means "is assignable to" and the answer is a **type**, known before the code runs.

## 2. Nested branches

**JavaScript**
```js
function typeName(value) {
  return typeof value === "string" ? "string"
    : typeof value === "number" ? "number"
    : typeof value === "boolean" ? "boolean"
    : typeof value === "function" ? "function"
    : "object";
}
const t = typeName("hi");
console.log(t === "strnig");   // false — typo compared at runtime, nobody warns you
```

**TypeScript**
```ts
type TypeName<T> =
  T extends string ? "string" :
  T extends number ? "number" :
  T extends boolean ? "boolean" :
  T extends (...args: never[]) => unknown ? "function" :
  "object";

function typeName<T>(value: T): TypeName<T> {
  return (typeof value === "function" ? "function" : typeof value) as TypeName<T>;
}
const t = typeName("hi");      // type: "string"
// t === "strnig";             // ❌ This comparison appears to be unintentional because the types '"string"' and '"strnig"' have no overlap.
console.log(t);                // string
```

**What changed:** the caller gets an exact literal type back (`"string"`), so comparing against a typo is a compile error. The runtime body is the same JS.

## 3. `infer` — pull a type out of another type

**JavaScript** — you can only "unwrap" by actually reading the value
```js
const scores = [99, 87];
const first = scores[0];                    // element of an array
async function main() {
  const data = await Promise.resolve(Promise.resolve("ok"));   // nested promise unwraps
  const made = (() => ({ ok: true }))();    // call it to see what it returns
  console.log(typeof first, data, made);    // number ok { ok: true }
}
main();
```

**TypeScript** — `infer` captures the inner type without any value
```ts
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type UnwrapPromise<T> = T extends Promise<infer V> ? UnwrapPromise<V> : T;
type MyReturnType<F> = F extends (...args: never[]) => infer R ? R : never;
type FirstArg<F> = F extends (first: infer P, ...rest: never[]) => unknown ? P : never;

type Score = ElementOf<number[]>;                            // number
type Data = UnwrapPromise<Promise<Promise<string>>>;         // string
type Made = MyReturnType<() => { ok: boolean }>;             // { ok: boolean }
type Name = FirstArg<(name: string, age: number) => void>;   // string

const score: Score = 99;
// const wrong: Score = "99";   // ❌ Type 'string' is not assignable to type 'number'.
const data: Data = "ok";
const made: Made = { ok: true };
const name: Name = "Ravi";
console.log(score, data, made, name);   // 99 ok { ok: true } Ravi
```

**What changed:** JS needs a real array / promise / call to find out what's inside; TS reads it straight from the type.

## 4. `infer` on tuples

**JavaScript** — destructure the first item; nothing checks what it is
```js
const pair = ["Ravi", 30];
const [head] = pair;
console.log(head.toUpperCase());     // RAVI
const swapped = [30, "Ravi"];
const [head2] = swapped;
try {
  head2.toUpperCase();
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
```

**TypeScript**
```ts
type Head<T extends readonly unknown[]> = T extends readonly [infer H, ...unknown[]] ? H : never;
type FirstNum<T> = T extends [infer N extends number, ...unknown[]] ? N : never;

type H = Head<["Ravi", 30]>;       // "Ravi"
type N1 = FirstNum<[7, "x"]>;      // 7
type N2 = FirstNum<["x", 7]>;      // never

const h: H = "Ravi";
const n1: N1 = 7;
// const n2: N2 = 7;               // ❌ Type '7' is not assignable to type 'never'.
console.log(h.toUpperCase(), n1);  // RAVI 7
```

**What changed:** TS knows the exact type at each tuple position and can constrain what `infer` accepts (`infer N extends number`).

## 5. Distribution over unions

**JavaScript** — "one array per kind" vs "one mixed array" is just two different runtime operations
```js
const values = ["a", 1, "b"];
const perKind = {
  string: values.filter((v) => typeof v === "string"),
  number: values.filter((v) => typeof v === "number"),
};
const mixed = [...values];
console.log(perKind);   // { string: [ 'a', 'b' ], number: [ 1 ] }
console.log(mixed);     // [ 'a', 1, 'b' ]
```

**TypeScript**
```ts
type ToArray<T> = T extends unknown ? T[] : never;             // distributes
type ToArrayNoDist<T> = [T] extends [unknown] ? T[] : never;   // [] turns it off

type Dist = ToArray<string | number>;          // string[] | number[]
type NoDist = ToArrayNoDist<string | number>;  // (string | number)[]

const d1: Dist = ["a", "b"];
// const d2: Dist = ["a", 1];                  // ❌ Type '(string | number)[]' is not assignable to type 'Dist'.
const d3: NoDist = ["a", 1];
console.log(d1, d3);                           // [ 'a', 'b' ] [ 'a', 1 ]
```

**What changed:** a conditional on a bare type parameter runs once **per union member** — the type-level equivalent of the per-kind split above.

## 6. Writing `Exclude` / `Extract` yourself

**JavaScript** — filter values
```js
const shapes = ["circle", "square", "triangle"];
const round = shapes.filter((s) => s === "circle");
const angular = shapes.filter((s) => s !== "circle");
console.log(round, angular);   // [ 'circle' ] [ 'square', 'triangle' ]
```

**TypeScript** — filter union members (`never` drops a member)
```ts
type MyExclude<T, U> = T extends U ? never : T;
type MyExtract<T, U> = T extends U ? T : never;

type Shape = "circle" | "square" | "triangle";
type Round = MyExtract<Shape, "circle">;     // "circle"
type Angular = MyExclude<Shape, "circle">;   // "square" | "triangle"

const r: Round = "circle";
const ang: Angular = "square";
// const bad: Angular = "circle";            // ❌ Type '"circle"' is not assignable to type 'Angular'.
console.log(r, ang);                         // circle square
```

**What changed:** the same "keep / drop" logic, applied to the set of allowed values instead of an array.

## 7. Return type that depends on an argument

**JavaScript** — the caller must remember which kind returns what
```js
function parse(kind, raw) {
  return kind === "text" ? raw : JSON.parse(raw);
}
const txt = parse("text", "hello");
const obj = parse("json", '{"a":1}');
console.log(txt.toUpperCase());      // HELLO
try {
  obj.toUpperCase();                 // it's an object, not a string
} catch (e) {
  console.log(e.message);            // obj.toUpperCase is not a function
}
```

**TypeScript**
```ts
type Payload<T extends "text" | "json"> = T extends "text" ? string : Record<string, unknown>;

function parse<T extends "text" | "json">(kind: T, raw: string): Payload<T> {
  // TS can't pick a branch inside the body, so a cast is needed here
  return (kind === "text" ? raw : JSON.parse(raw)) as Payload<T>;
}
const txt = parse("text", "hello");     // string
const obj = parse("json", '{"a":1}');   // Record<string, unknown>
console.log(txt.toUpperCase());         // HELLO
// obj.toUpperCase();                   // ❌ 'obj.toUpperCase' is of type 'unknown'.
// parse("xml", "<a/>");                // ❌ Argument of type '"xml"' is not assignable to parameter of type '"text" | "json"'.
console.log(obj.a);                     // 1
```

**What changed:** the return type follows the argument, so the caller can't treat the JSON result as a string. (`obj.toUpperCase` is `unknown`, so calling it is rejected.)

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| branch on kind | `typeof x === "string" ? … : …` | `T extends string ? X : Y` |
| several branches | nested ternary / `switch` | nested conditional type |
| what's inside an array / promise / function | `arr[0]`, `await`, call it | `infer E` / `infer V` / `infer R` |
| first tuple item | `const [head] = tuple` | `T extends [infer H, ...unknown[]] ? H : never` |
| split a mixed list per kind | `filter` per kind | distributive conditional |
| drop / keep options | `array.filter` | `Exclude` / `Extract` (or your own) |
| result depends on argument | remember it | `Payload<T>` return type |
