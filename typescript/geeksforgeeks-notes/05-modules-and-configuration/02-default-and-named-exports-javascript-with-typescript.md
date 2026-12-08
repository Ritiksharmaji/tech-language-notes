# Default & Named Exports — JavaScript vs TypeScript

> Companion to [02-default-and-named-exports.md](02-default-and-named-exports.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

The export and import syntax is **exactly the same**. TypeScript adds type annotations, lets you export types, and turns import mistakes into compile errors.

| | JavaScript | TypeScript |
|---|---|---|
| Named export | `export function square() {}` | same, plus types |
| Default export | `export default class Circle {}` | same, plus types |
| Export a type | — | `export type Shape = ...` / `export interface ...` |
| Import a type | — | `import { type Shape }` / `import type { Shape }` |
| Wrong name / braces mix-up | `SyntaxError` when the module loads | compile error with a "Did you mean…" hint |
| Default-import a CommonJS `module.exports = fn` | works in Node ESM | needs `esModuleInterop` (on by default with `nodenext`) |

## 1. Named exports

**JavaScript**
```js
// file: shapes.js
export const PI_ROUNDED = 3.14;

export function square(side) {
  return side * side;
}

// file: main.js
import { square, PI_ROUNDED as PI } from "./shapes.js";
console.log(square(4), PI);      // 16 3.14
```

**TypeScript**
```ts
// file: shapes.ts
export const PI_ROUNDED = 3.14;

export function square(side: number): number {
  return side * side;
}

// file: main.ts
import { square, PI_ROUNDED as PI } from "./shapes.js";
console.log(square(4), PI);      // 16 3.14
```

**What changed:** only the annotations. The braces, exact names and `as` renaming work the same way.

## 2. Default export

**JavaScript**
```js
// file: shapes.js (continued)
export default class Circle {
  constructor(radius) {
    this.radius = radius;
  }
  area() {
    return PI_ROUNDED * this.radius * this.radius;
  }
}

// file: main.js
import Round from "./shapes.js";   // any name works
console.log(new Round(2).area());  // 12.56
```

**TypeScript**
```ts
// file: shapes.ts (continued)
export default class Circle {
  constructor(public radius: number) {}
  area(): number {
    return PI_ROUNDED * this.radius * this.radius;
  }
}

// file: main.ts
import Round from "./shapes.js";   // any name works
console.log(new Round(2).area());  // 12.56
```

**What changed:** the default export itself is unchanged; TS adds field/return types (and the `public radius` shorthand).

## 3. Default and named together, and exporting after the declaration

**JavaScript**
```js
// file: greet.js
const greet = (name) => `Hello, ${name}!`;
export default greet;            // default export added after the declaration
export { greet as sayHello };    // the same function, also as a named export

// file: main.js
import Round, { square, PI_ROUNDED as PI } from "./shapes.js"; // default comes first
import hello from "./greet.js";
import { sayHello } from "./greet.js";

console.log(new Round(2).area()); // 12.56
console.log(hello("Ravi"));       // Hello, Ravi!
console.log(sayHello("Asha"));    // Hello, Asha!
```

**TypeScript**
```ts
// file: greet.ts
const greet = (name: string): string => `Hello, ${name}!`;
export default greet;            // default export added after the declaration
export { greet as sayHello };    // the same function, also as a named export

// file: main.ts
import Round, { square, PI_ROUNDED as PI } from "./shapes.js"; // default comes first
import hello from "./greet.js";
import { sayHello } from "./greet.js";

console.log(new Round(2).area()); // 12.56
console.log(hello("Ravi"));       // Hello, Ravi!
console.log(sayHello("Asha"));    // Hello, Asha!
```

**What changed:** nothing but the parameter/return types on `greet`.

## 4. Exporting types (TS only)

**JavaScript** — there is nothing to export; the "shape" lives only in a comment or JSDoc
```js
// a shape is "circle" or "square"
const kind = "circle";
console.log(kind);               // circle
```

**TypeScript**
```ts
// file: shapes.ts
export type Shape = "circle" | "square";   // types can be named exports too

// file: main.ts
import Round, { square, type Shape } from "./shapes.js";

const kind: Shape = "circle";
console.log(kind, new Round(2).area());    // circle 12.56
// const bad: Shape = "triangle";          // ❌ Type '"triangle"' is not assignable to type 'Shape'
```

**What changed:** types become shareable exports. They are named exports, and `type` in the import marks them for removal from the emitted JS.

## 5. Braces mix-up and typos

**JavaScript** — the error appears only when Node loads the module
```js
import { Circle } from "./shapes.js";
// ❌ SyntaxError: The requested module './shapes.js' does not provide an export named 'Circle'

import double from "./math.js";     // math.js has only named exports
// ❌ SyntaxError: The requested module './math.js' does not provide an export named 'default'
```

**TypeScript** — the error appears in the editor, with a fix suggested
```ts
// import { Circle } from "./shapes.js";
// ❌ Module '"./shapes.js"' has no exported member 'Circle'. Did you mean to use 'import Circle from "./shapes.js"' instead?

// import double from "./math.js";
// ❌ Module '".../math"' has no default export. Did you mean to use 'import { double } from ".../math"' instead?

// import { sayHelo } from "./greet.js";
// ❌ '"./greet.js"' has no exported member named 'sayHelo'. Did you mean 'sayHello'?
```

**What changed:** the same mistakes, caught before running instead of at load time.

## 6. `export default const` is not allowed

**JavaScript**
```js
// export default const x = 1;   // ❌ SyntaxError: Unexpected token 'const'
const config = { port: 3000 };
export default config;           // ✅ declare first, then export
// export default { port: 3000 }; // ✅ an expression also works
```

**TypeScript**
```ts
// export default const x = 1;   // ❌ Expression expected.
const config: { port: number } = { port: 3000 };
export default config;           // ✅
```

**What changed:** nothing — it's a JavaScript grammar rule, so both reject it.

## 7. CommonJS interop (`module.exports = fn`)

A CommonJS package that exports a single function:
```js
// file: node_modules/shout/index.js
module.exports = function shout(text) {
  return text.toUpperCase() + "!";
};
```

**JavaScript** — native Node ESM (`"type": "module"`)
```js
import shout from "shout";        // module.exports becomes the default export
console.log(shout("hi Asha"));    // HI ASHA!
```

**TypeScript** — the package's types say `export = shout;`
```ts
import shout from "shout";
console.log(shout("hi Asha"));    // HI ASHA!
// with "module": "commonjs" and esModuleInterop off:
// ❌ Module '"shout"' can only be default-imported using the 'esModuleInterop' flag

import shoutReq = require("shout");  // TS-only form, works without the flag (CommonJS output only)
```
With `"esModuleInterop": true`, tsc wraps the `require` in a helper:
```js
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var shout_1 = __importDefault(require("shout"));
console.log((0, shout_1.default)("hi Asha")); // HI ASHA!
```

**What changed:** Node ESM handles this automatically. TS compiled to CommonJS needs `esModuleInterop` (it is on by default with `"module": "nodenext"`), or the TS-only `import x = require()` syntax.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Named export / import | `export function f` / `import { f }` | same + types |
| Default export / import | `export default` / `import x` | same + types |
| Both in one line | `import D, { a, b }` | same, plus `{ type T }` |
| Export a type | — | `export type` / `export interface` |
| Wrong import | `SyntaxError` at load time | compile error with a hint |
| `export default const` | ❌ | ❌ |
| Default-import CommonJS | works in Node ESM | `esModuleInterop` or `import x = require()` |
