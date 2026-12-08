# Call Signatures — JavaScript vs TypeScript

> Companion to [05-call-signatures.md](05-call-signatures.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Functions with properties are ordinary JavaScript (functions are objects). A **call signature** is TypeScript-only syntax for *describing* such a function — it has no JS equivalent and is erased on compile.

| | JavaScript | TypeScript |
|---|---|---|
| Add a property to a function | `fn.description = "..."` | same — allowed on a declared function |
| Describe "callable + has properties" | JSDoc `@typedef` (editor only) or a runtime `typeof` check | `type T = { (x: number): string; prop: string }` |
| Typo in the property name | `undefined` | compile error |
| Forgot the property | `undefined` at use time | `Property 'x' is missing …` |
| Something used with `new` | class / constructor function | construct signature `{ new (s: string): Date }` |
| Compiled output | — | call/construct signatures disappear |

## 1. Functions are objects — they can carry properties

**JavaScript**
```js
function greetFn(name) {
  return `Hello, ${name}!`;
}
greetFn.description = "Simple greeter";
const greeter = greetFn;

console.log(greeter("Asha"));        // Hello, Asha!
console.log(greeter.description);    // Simple greeter
console.log(greeter.descripton);     // undefined — typo not noticed
```

**TypeScript**
```ts
type Greeter = {
  (name: string): string;   // call signature — ":" not "=>"
  description: string;      // extra property
};

function greetFn(name: string): string {
  return `Hello, ${name}!`;
}
greetFn.description = "Simple greeter";   // TS allows adding props to a declared function
const greeter: Greeter = greetFn;

console.log(greeter("Asha"));        // Hello, Asha!
console.log(greeter.description);    // Simple greeter
// greeter.descripton;               // ❌ Property 'descripton' does not exist on type 'Greeter'. Did you mean 'description'?
// greeter(42);                      // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
```

**What changed:** one type describes both the call (`(name: string): string`) and the property, and both are checked.

## 2. Function type expression vs call signature

**JavaScript** — no type syntax; a JSDoc typedef can describe it for the editor, and a runtime check is the only real guard
```js
/**
 * @typedef {{ (name: string): string, description: string }} Greeter
 */

function isGreeter(value) {
  return typeof value === "function" && typeof value.description === "string";
}
const plain = (name) => `Hi ${name}`;
const withProp = Object.assign((name) => `Hi ${name}`, { description: "friendly" });
console.log(isGreeter(plain), isGreeter(withProp)); // false true
```

**TypeScript**
```ts
type GreetFn = (name: string) => string;       // function type expression — call only
type Greeter = { (name: string): string; description: string }; // call signature — call + props

const plain: GreetFn = (name) => `Hi ${name}`;
const withProp: Greeter = Object.assign((name: string) => `Hi ${name}`, { description: "friendly" });
console.log(plain("Asha"), withProp.description); // Hi Asha friendly
// plain.description;                            // ❌ Property 'description' does not exist on type 'GreetFn'.
```
…and what `tsc` emits — both `type` lines are gone:
```js
const plain = (name) => `Hi ${name}`;
const withProp = Object.assign((name) => `Hi ${name}`, { description: "friendly" });
console.log(plain("Asha"), withProp.description); // Hi Asha friendly
```

**What changed:** `=>` form describes only the call; the `{ (…): T; prop }` form adds properties. Neither exists at runtime.

## 3. Building one with `Object.assign`

**JavaScript**
```js
const add = Object.assign((a, b) => a + b, { operation: "Addition" });
const multiply = Object.assign((a, b) => a * b, { operation: "Multiplication" });
console.log(`${add.operation}: ${add(5, 3)}`);           // Addition: 8
console.log(`${multiply.operation}: ${multiply(5, 3)}`); // Multiplication: 15

const sub = Object.assign((a, b) => a - b, { op: "Subtraction" }); // wrong key
console.log(`${sub.operation}: ${sub(5, 3)}`);           // undefined: 2
```

**TypeScript**
```ts
type Calculator = {
  (a: number, b: number): number;
  operation: string;
};

const add: Calculator = Object.assign((a: number, b: number) => a + b, { operation: "Addition" });
const multiply: Calculator = Object.assign((a: number, b: number) => a * b, { operation: "Multiplication" });
console.log(`${add.operation}: ${add(5, 3)}`);           // Addition: 8
console.log(`${multiply.operation}: ${multiply(5, 3)}`); // Multiplication: 15
// const sub: Calculator = Object.assign((a: number, b: number) => a - b, { op: "Subtraction" }); // ❌ Property 'operation' is missing in type '((a: number, b: number) => number) & { op: string; }' but required in type 'Calculator'.
```

**What changed:** the result of `Object.assign` is checked against the call signature *and* the required property.

## 4. Annotating a bare arrow fails — and `as` hides it

**JavaScript**
```js
const sub = (a, b) => a - b;
console.log(sub(5, 3), sub.operation);   // 2 undefined
```

**TypeScript**
```ts
type Calculator = {
  (a: number, b: number): number;
  operation: string;
};

// const sub: Calculator = (a, b) => a - b; // ❌ Property 'operation' is missing in type '(a: number, b: number) => number' but required in type 'Calculator'.
const sub = (a: number, b: number): number => a - b;
const unsafe = sub as Calculator;           // compiles — `as` skips the check
console.log(sub(5, 3), unsafe.operation);   // 2 undefined — the JS bug is back
```

**What changed:** TS refuses a function that's missing the property; a type assertion (`as`) silences that and gives you plain-JS behaviour again.

## 5. Call signature in an `interface`

**JavaScript**
```js
function log(msg) {
  console.log(`[${log.level}] ${msg}`);
}
log.level = "info";
log("server started");     // [info] server started
log.level = "verbose";     // any string accepted
log("again");              // [verbose] again
```

**TypeScript**
```ts
interface Logger {
  (msg: string): void;
  level: "info" | "error";
}

const logger: Logger = Object.assign(
  (msg: string) => console.log(`[${logger.level}] ${msg}`),
  { level: "info" as const }   // `as const` keeps the literal "info" instead of widening to string
);
logger("server started");  // [info] server started
// logger.level = "verbose"; // ❌ Type '"verbose"' is not assignable to type '"error" | "info"'.
```

**What changed:** an `interface` works the same as a `type` here, and a literal-union property limits which values are allowed.

## 6. Construct signatures — things used with `new`

**JavaScript**
```js
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}
function build(Ctor, x, y) {
  return new Ctor(x, y);
}
console.log(build(Point, 1, 2));          // Point { x: 1, y: 2 }
try {
  Point(1, 2);                            // forgot `new`
} catch (e) {
  console.log(e.message);                 // Class constructor Point cannot be invoked without 'new'
}
```

**TypeScript**
```ts
class Point {
  constructor(public x: number, public y: number) {}
}
type PointCtor = { new (x: number, y: number): Point };  // construct signature

function build(Ctor: PointCtor, x: number, y: number): Point {
  return new Ctor(x, y);
}
console.log(build(Point, 1, 2));          // Point { x: 1, y: 2 }
// Point(1, 2);                           // ❌ Value of type 'typeof Point' is not callable. Did you mean to include 'new'?
// build((x: number) => x, 1, 2);         // ❌ Argument of type '(x: number) => number' is not assignable to parameter of type 'PointCtor'.
```

**What changed:** `new (…)` describes a constructor the same way `(…)` describes a call; calling a class without `new` is caught before running.

## 7. Several call signatures in one type

**JavaScript** — one function that checks its argument at runtime
```js
const format = (value) =>
  typeof value === "number" ? value.toFixed(2) : value.split(",");
console.log(format(3.14159));   // 3.14
console.log(format("a,b"));     // [ 'a', 'b' ]
try {
  format(true);                 // not a number → treated as a string
} catch (e) {
  console.log(e.message);       // value.split is not a function
}
```

**TypeScript**
```ts
type Format = {
  (value: number): string;
  (value: string): string[];
};
function formatImpl(value: number): string;      // overloaded declaration (see 06)
function formatImpl(value: string): string[];
function formatImpl(value: number | string): string | string[] {
  return typeof value === "number" ? value.toFixed(2) : value.split(",");
}
const format: Format = formatImpl;                // fits both call signatures — no `as` needed
const s = format(3.14159);      // s: string
const parts = format("a,b");    // parts: string[]
console.log(s, parts);          // 3.14 [ 'a', 'b' ]
// format(true);                // ❌ No overload matches this call.
```

**What changed:** multiple call signatures = overloads for a function *value* (more in [06](06-function-overloading-javascript-with-typescript.md)); the return type follows the argument.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Function with properties | `fn.prop = …` | same, typed via `{ (…): T; prop: U }` |
| Describe it | JSDoc `@typedef` / runtime `typeof` checks | call signature (`:` not `=>`), erased on compile |
| Wrong / missing property | `undefined` at runtime | compile error |
| `as Calculator` | — | skips the check — avoid |
| Constructor type | class, runtime `TypeError` without `new` | `{ new (…): T }` |
| Many call shapes | runtime `typeof` branching | several call signatures (overloads) |
