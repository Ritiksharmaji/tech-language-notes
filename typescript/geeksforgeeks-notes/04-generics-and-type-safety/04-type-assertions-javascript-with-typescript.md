# Type Assertions (and Type Guards) — JavaScript vs TypeScript

> Companion to [04-type-assertions.md](04-type-assertions.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

The key difference: **assertions are TypeScript-only and vanish when compiled**; **type guards are ordinary JavaScript** that TS also understands.

| TypeScript | What it compiles to (JavaScript) | Runtime check? |
|---|---|---|
| `value as string` / `<string>value` | `value` | ❌ none |
| `value as unknown as number` | `value` | ❌ none — still the original value |
| `map.get(k)!` | `map.get(k)` | ❌ none |
| `[...] as const` | `[...]` (not frozen!) | ❌ none |
| `obj satisfies Theme` | `obj` | ❌ none (compile-time check only) |
| `typeof x === "string"` | the same | ✅ real check |
| `x instanceof Dog` / `"drive" in x` / `Array.isArray(x)` | the same | ✅ real check |
| `function isCat(p): p is Cat { ... }` | `function isCat(p) { ... }` | ✅ the body runs |
| `function assert(v): asserts v is string { ... }` | `function assert(v) { ... }` | ✅ the body runs |

## 1. `as` and `<Type>` — only the type changes

**JavaScript** — what `tsc` emits for the TS version: the assertions are simply removed
```js
const raw = "TypeScript is fun";
const len1 = raw.length;
const len2 = raw.length;
console.log(len1, len2);           // 17 17
```

**TypeScript**
```ts
const raw: unknown = "TypeScript is fun";
// raw.length;                      // ❌ 'raw' is of type 'unknown'
const len1 = (raw as string).length;      // "as" syntax (preferred)
const len2 = (<string>raw).length;        // angle-bracket syntax (not allowed in .tsx)
console.log(len1, len2);                  // 17 17
```

**What changed:** `as string` tells the compiler what to believe. There is no conversion and no check — the JS output is the same as if you had written no types at all.

## 2. Assertions need overlap — and they never convert

**JavaScript**
```js
const forced = "hi";               // `"hi" as unknown as number` compiles to just "hi"
console.log(typeof forced);        // string
try {
  forced.toFixed(1);
} catch (e) {
  console.log(e.message);          // forced.toFixed is not a function
}
console.log(Number("42") + 1);     // 43 — a real conversion
```

**TypeScript**
```ts
// const bad = "hi" as number;      // ❌ Conversion of type 'string' to type 'number' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first
const forced = "hi" as unknown as number;  // compiles (double assertion)...
console.log(typeof forced);                // string — ...but it is still a string
// forced.toFixed(1) would compile and then crash exactly like the JS version
const real = Number("42");                 // use a function to really convert
console.log(real + 1);                     // 43
```

**What changed:** TS blocks obviously-wrong assertions, but `as unknown as X` forces anything through. To change a value's type at runtime you need JS conversion functions (`Number`, `String`).

## 3. A reasonable use — DOM elements (assertion vs guard)

**JavaScript** — `getElementById` returns whatever element has that id; nothing checks it's an `<input>`
```js
function readEmail(doc) {
  const input = doc.getElementById("email");
  return input ? input.value : "(no #email element)";
}
// fake documents so this runs in Node
const pageA = { getElementById: () => ({ tagName: "INPUT", value: "asha@example.com" }) };
const pageB = { getElementById: () => ({ tagName: "DIV" }) };   // id is on a <div> by mistake
console.log(readEmail(pageA));     // asha@example.com
console.log(readEmail(pageB));     // undefined
```

**TypeScript**
```ts
function readEmailAsserted(doc: Document): string | undefined {
  const input = doc.getElementById("email") as HTMLInputElement | null;  // trust me — no check
  return input?.value;             // a <div id="email"> gives undefined at runtime
}

function readEmailGuarded(doc: Document): string {
  const el = doc.getElementById("email");              // HTMLElement | null
  // el?.value;                                        // ❌ Property 'value' does not exist on type 'HTMLElement'
  if (el instanceof HTMLInputElement) return el.value; // real check → narrowed
  return "(no email input)";
}
```

**What changed:** the `as` version behaves exactly like the JS one (same bug with a `<div>`). The `instanceof` version is real JavaScript that runs in the browser, and TS narrows the type after it.

## 4. Non-null assertion `!`

**JavaScript**
```js
const scores = new Map([["Asha", 90]]);
console.log(scores.get("Asha").toFixed(1));   // 90.0
try {
  scores.get("Ravi").toFixed(1);
} catch (e) {
  console.log(e.message);  // Cannot read properties of undefined (reading 'toFixed')
}
```

**TypeScript**
```ts
const scores = new Map<string, number>([["Asha", 90]]);
// scores.get("Asha").toFixed(1);             // ❌ Object is possibly 'undefined'
console.log(scores.get("Asha")!.toFixed(1));  // 90.0 — "!" removes undefined from the type
// scores.get("Ravi")!.toFixed(1);            // compiles, then crashes exactly like the JS version

const ravi = scores.get("Ravi");              // the safe way: a real check
console.log(ravi !== undefined ? ravi.toFixed(1) : "no score");  // no score
```

**What changed:** `!` compiles to nothing — it only silences the "possibly undefined" error. A `!== undefined` check is real JS and is what actually prevents the crash.

## 5. `as const`

**JavaScript** — `Object.freeze` is the runtime way to make an array read-only
```js
const roles = Object.freeze(["admin", "student"]);
try {
  roles.push("guest");
} catch (e) {
  console.log(e.message);          // Cannot add property 2, object is not extensible
}
const loose = ["admin", "student"]; // this is what `as const` compiles to — nothing stops push
loose.push("guest");
console.log(loose);                // [ 'admin', 'student', 'guest' ]
```

**TypeScript**
```ts
const roles = ["admin", "student"] as const;  // readonly ["admin", "student"]
type Role = (typeof roles)[number];           // "admin" | "student"
// roles.push("guest");                       // ❌ Property 'push' does not exist on type 'readonly ["admin", "student"]'
const r: Role = "admin";
// const guest: Role = "guest";               // ❌ Type '"guest"' is not assignable to type '"admin" | "student"'
console.log(roles, r);                        // [ 'admin', 'student' ] admin
```

**What changed:** `as const` makes the type literal and readonly at compile time, and lets you derive a union type from the values. At runtime the array is a normal, mutable array — use `Object.freeze` if you need runtime protection.

## 6. `satisfies` vs `as` for object literals

**JavaScript** — nothing describes what a theme needs
```js
const theme = { color: "teal", size: 12 };
console.log(theme.size.toFixed(1));   // 12.0
const empty = {};                     // a "theme" with nothing in it
try {
  empty.size.toFixed(1);
} catch (e) {
  console.log(e.message);  // Cannot read properties of undefined (reading 'toFixed')
}
```

**TypeScript**
```ts
type Theme = { color: string; size: number | "auto" };
const theme = { color: "teal", size: 12 } satisfies Theme;
console.log(theme.size.toFixed(1));   // 12.0 — still number
// const missing = { color: "teal" } satisfies Theme;  // ❌ Type '{ color: string; }' does not satisfy the expected type 'Theme'

const viaAs = { color: "teal", size: 12 } as Theme;
// viaAs.size.toFixed(1);             // ❌ Property 'toFixed' does not exist on type 'number | "auto"'
const empty = {} as Theme;            // compiles — "as" skips the missing-property check
// const annotated: Theme = {};       // ❌ Type '{}' is missing the following properties from type 'Theme': color, size
```

**What changed:** `satisfies` checks the shape and keeps the precise inferred type; `as` widens the type and can hide missing properties (the `empty` bug from the JS version).

## 7. `typeof` guard

**JavaScript** — the same code; it's a normal runtime check
```js
function describe(v) {
  if (typeof v === "string") return `text of length ${v.length}`;
  return `number ${v.toFixed(2)}`;
}
console.log(describe("Asha"));     // text of length 4
console.log(describe(3.14159));    // number 3.14
console.log(typeof null);          // object — so add `x !== null` for objects
```

**TypeScript**
```ts
function describe(v: number | string): string {
  // v.toFixed(2);                               // ❌ Property 'toFixed' does not exist on type 'string | number'
  if (typeof v === "string") return `text of length ${v.length}`;
  return `number ${v.toFixed(2)}`;               // narrowed to number
}
console.log(describe("Asha"));     // text of length 4
console.log(describe(3.14159));    // number 3.14
```

**What changed:** identical runtime code. TS reads the `typeof` check and narrows the type in each branch.

## 8. `instanceof` and `in` guards

**JavaScript**
```js
class Animal {
  move() { return "moving"; }
}
class Dog extends Animal {
  bark() { return "woof"; }
}
function act(a) {
  return a instanceof Dog ? a.bark() : a.move();
}
function go(v) {
  return "drive" in v ? v.drive() : v.sail();
}
console.log(act(new Dog()), act(new Animal()));                          // woof moving
console.log(go({ drive: () => "driving" }), go({ sail: () => "sailing" })); // driving sailing
```

**TypeScript**
```ts
class Animal {
  move(): string { return "moving"; }
}
class Dog extends Animal {
  bark(): string { return "woof"; }
}
function act(a: Animal): string {
  // a.bark();                                   // ❌ Property 'bark' does not exist on type 'Animal'
  return a instanceof Dog ? a.bark() : a.move();
}

interface Car { drive(): string }
interface Boat { sail(): string }
function go(v: Car | Boat): string {
  // const isCar = v instanceof Car;             // ❌ 'Car' only refers to a type, but is being used as a value here
  return "drive" in v ? v.drive() : v.sail();
}
console.log(act(new Dog()), act(new Animal()));                          // woof moving
console.log(go({ drive: () => "driving" }), go({ sail: () => "sailing" })); // driving sailing
```

**What changed:** same runtime code. `instanceof` needs a class (a runtime value) — interfaces don't exist in JS, so use `in` or a discriminant field for them.

## 9. Discriminated unions

**JavaScript**
```js
function area(s) {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.side ** 2;
  }
}
console.log(area({ kind: "square", side: 3 }));    // 9
console.log(area({ kind: "triangle", base: 2 }));  // undefined — unknown kind falls through
```

**TypeScript**
```ts
type Shape =
  | { kind: "circle"; r: number }
  | { kind: "square"; side: number };
function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;    // s is the circle shape here
    case "square": return s.side ** 2;
  }
}
console.log(area({ kind: "square", side: 3 }));  // 9
// area({ kind: "triangle", base: 2 });          // ❌ Type '"triangle"' is not assignable to type '"square" | "circle"'
```

**What changed:** the `switch` is plain JS; TS uses the `kind` field to know which properties exist in each `case`, and rejects kinds that aren't in the union.

## 10. Custom type predicates and assertion functions

**JavaScript** — the same functions, just without the return-type annotation
```js
function isCat(p) {
  return p.type === "cat";
}
function speak(p) {
  return isCat(p) ? p.meow() : p.yip();
}
console.log(speak({ type: "cat", meow: () => "meow" }));   // meow
console.log(speak({ type: "puppy", yip: () => "yip" }));   // yip

function assertIsString(v) {
  if (typeof v !== "string") throw new Error("not a string");
}
const fromApi = "  Ravi ";
assertIsString(fromApi);
console.log(fromApi.trim());       // Ravi
try {
  assertIsString(42);
} catch (e) {
  console.log(e.message);          // not a string
}
```

**TypeScript**
```ts
interface Cat { type: "cat"; meow(): string }
interface Puppy { type: "puppy"; yip(): string }
function isCat(p: Cat | Puppy): p is Cat {        // type predicate
  return p.type === "cat";
}
function speak(p: Cat | Puppy): string {
  // p.meow();                                    // ❌ Property 'meow' does not exist on type 'Cat | Puppy'
  return isCat(p) ? p.meow() : p.yip();
}
console.log(speak({ type: "cat", meow: () => "meow" }));   // meow

function assertIsString(v: unknown): asserts v is string { // assertion function
  if (typeof v !== "string") throw new Error("not a string");
}
const fromApi: unknown = "  Ravi ";
// fromApi.trim();                                // ❌ 'fromApi' is of type 'unknown'
assertIsString(fromApi);
console.log(fromApi.trim());                      // Ravi — narrowed to string after the call
```

**What changed:** the bodies are identical JS that really run. `p is Cat` / `asserts v is string` only tell TS what the check means — and TS trusts them, so a wrong body is as dangerous as a wrong `as`.

## 11. Guard instead of assertion for outside data

**JavaScript**
```js
function isStudent(x) {
  return (
    typeof x === "object" && x !== null &&
    typeof x.name === "string" && typeof x.age === "number"
  );
}
const good = JSON.parse('{"name":"Asha","age":20}');
const bad = JSON.parse('{"name":"Ravi"}');
console.log(isStudent(good), isStudent(bad));   // true false
```

**TypeScript**
```ts
interface Student { name: string; age: number }
function isStudent(x: unknown): x is Student {
  return (
    typeof x === "object" && x !== null &&
    "name" in x && typeof x.name === "string" &&
    "age" in x && typeof x.age === "number"
  );
}
const parsed: unknown = JSON.parse('{"name":"Ravi"}');
// parsed.name;                                 // ❌ 'parsed' is of type 'unknown'
const trusted = parsed as Student;              // compiles — nothing was checked (age is missing!)
if (isStudent(parsed)) {
  console.log(parsed.age);
} else {
  console.log("not a student");                 // not a student
}
```

**What changed:** `as Student` produces no code, so it can't catch bad JSON. A guard is a real JS function — it runs on the actual data, and TS narrows `unknown` to `Student` only inside the `if`.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| "treat this as a string" | — (values are whatever they are) | `x as string` — compile-time only |
| convert a value | `Number(x)`, `String(x)` | same — `as` never converts |
| "this isn't null" | `x !== undefined` check | `x!` (no check) or the same real check |
| read-only list of literals | `Object.freeze([...])` | `[...] as const` (compile-time only) |
| check an object's shape | — | `satisfies Type` (keeps the inferred type) |
| primitive check | `typeof x === "string"` | same + narrowing |
| class / property check | `instanceof`, `"prop" in x` | same + narrowing |
| union of object kinds | `switch (x.kind)` | same + discriminated union type |
| reusable check | `function isCat(p) { ... }` | `function isCat(p): p is Cat { ... }` |
| throw-if-wrong helper | `function assertIsString(v) { ... }` | `asserts v is string` |
| data from JSON / API | runtime check function | type guard — not `as` |
