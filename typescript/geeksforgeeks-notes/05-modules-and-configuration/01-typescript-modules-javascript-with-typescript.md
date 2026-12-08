# TypeScript Modules — JavaScript vs TypeScript

> Companion to [01-typescript-modules.md](01-typescript-modules.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

TypeScript uses the **same ES Module syntax** as modern JavaScript. The differences are type-only imports/exports and the extra checks the compiler does on every import.

| | JavaScript | TypeScript |
|---|---|---|
| Module syntax | `import` / `export` (ESM) or `require` / `module.exports` (CommonJS) | the same ESM syntax; `tsc` can emit either ESM or CommonJS |
| Importing a name that isn't exported | `SyntaxError` at load time (ESM) / `undefined` (namespace object, CommonJS) | compile error |
| Type-only imports / exports | — | `import type`, `export type`, `{ type X }` |
| Import path in native Node ESM | `"./math.js"` | also `"./math.js"`, even though the file is `math.ts` |
| Same `const` in two non-module files | clash only if they share a scope at runtime (browser `<script>`) | compile error "Cannot redeclare block-scoped variable" |
| Grouping without modules | a plain object / IIFE | `namespace` (legacy) |

## 1. A module is a file with its own scope

**JavaScript** — `package.json` has `"type": "module"`
```js
// file: math.js
export function sum(values) {
  return values.reduce((total, v) => total + v, 0);
}

export function average(values) {
  return values.length === 0 ? 0 : sum(values) / values.length;
}

const ROUNDING = 2; // not exported, private to this file
export function round(value) {
  return Number(value.toFixed(ROUNDING));
}

// file: main.js
import * as math from "./math.js";

console.log(math.average([10, 20]));  // 15
console.log(math.ROUNDING);           // undefined — not exported, but no error
```

**TypeScript** — `package.json` has `"type": "module"`, tsconfig has `"module": "nodenext"`
```ts
// file: math.ts
export function sum(values: number[]): number {
  return values.reduce((total, v) => total + v, 0);
}

export function average(values: number[]): number {
  return values.length === 0 ? 0 : sum(values) / values.length;
}

const ROUNDING = 2; // not exported, private to this file
export function round(value: number): number {
  return Number(value.toFixed(ROUNDING));
}

// file: main.ts
import * as math from "./math.js";

console.log(math.average([10, 20]));  // 15
// console.log(math.ROUNDING);        // ❌ Property 'ROUNDING' does not exist on type 'typeof import(".../math")'
```

**What changed:** the scoping rules are identical; TS also knows each module's exports, so reaching for a private name is a compile error instead of a silent `undefined`.

## 2. Script vs module (no `import` / `export`)

**JavaScript** — two classic browser scripts share one global scope
```html
<script src="a.js"></script>  <!-- a.js: const total = 10; -->
<script src="b.js"></script>  <!-- b.js: const total = 20; -->
<!-- ❌ at runtime: SyntaxError: Identifier 'total' has already been declared -->
```
(In Node, CommonJS files each get their own scope, so the same two files would not clash.)

**TypeScript**
```ts
// file: a.ts
const total = 10;

// file: b.ts
const total = 20;
// ❌ a.ts / b.ts: Cannot redeclare block-scoped variable 'total'.
```
```ts
// fix: make each file a module
const total = 20;
export {};
```
…or set `"moduleDetection": "force"` in tsconfig so every file is treated as a module.

**What changed:** TS treats any file without a top-level `import`/`export` as a global script and checks all of them together, so the clash shows up in the editor instead of in the browser.

## 3. ES Modules vs CommonJS

**JavaScript** — CommonJS (no `"type": "module"`), written by hand
```js
// file: math.js
function sum(values) {
  return values.reduce((total, v) => total + v, 0);
}
module.exports = { sum };

// file: main.js
const { sum } = require("./math");
console.log(sum([1, 2, 3])); // 6
```

**TypeScript** — you write ESM syntax and let `tsc` produce CommonJS (`"module": "commonjs"`)
```ts
// file: math.ts
export function sum(values: number[]): number {
  return values.reduce((total, v) => total + v, 0);
}

// file: main.ts
import { sum } from "./math";
console.log(sum([1, 2, 3])); // 6
```
Emitted `dist/main.js`:
```js
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const math_1 = require("./math");
console.log((0, math_1.sum)([1, 2, 3])); // 6
```

**What changed:** in JS the syntax you type is the format that runs; in TS you nearly always write `import`/`export` and the `module` option decides whether the output uses `require` or stays ESM.

## 4. Named and default exports, barrel files

**JavaScript**
```js
// file: report.js
import { average, round } from "./math.js";

export default function reportCard(student) {
  return `${student.name}: average ${round(average(student.marks))}`;
}

// file: index.js  (barrel file)
export * from "./math.js";
export { default as reportCard } from "./report.js";

// file: main.js
import { reportCard, sum } from "./index.js";

const asha = { name: "Asha", marks: [78, 91, 85] };
console.log(reportCard(asha));   // Asha: average 84.67
console.log(sum(asha.marks));    // 254
```

**TypeScript**
```ts
// file: types.ts
export interface Student {
  name: string;
  marks: number[];
}

// file: report.ts
import type { Student } from "./types.js";
import { average, round } from "./math.js";

export default function reportCard(student: Student): string {
  return `${student.name}: average ${round(average(student.marks))}`;
}

// file: index.ts  (barrel file)
export * from "./math.js";
export type { Student } from "./types.js";
export { default as reportCard } from "./report.js";

// file: main.ts
import { reportCard, sum, type Student } from "./index.js";

const asha: Student = { name: "Asha", marks: [78, 91, 85] };
console.log(reportCard(asha));   // Asha: average 84.67
console.log(sum(asha.marks));    // 254
```

**What changed:** the export/import lines are the same; TS adds a `Student` type that travels through the barrel with `export type` and is pulled in with `import type` / `{ type Student }`.

## 5. Type-only imports and `verbatimModuleSyntax`

**JavaScript** — there are no types, so every import is a runtime import
```js
import { average, round } from "./math.js";
```

**TypeScript** — with `"verbatimModuleSyntax": true`
```ts
// import { Student } from "./types.js";
// ❌ 'Student' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.

import type { Student } from "./types.js";     // whole line removed from the JS
import { reportCard, type Student as S } from "./index.js";   // inline form: only `type S` is removed
```
Emitted `report.js` — the `import type` line is gone:
```js
import { average, round } from "./math.js";
export default function reportCard(student) {
    return `${student.name}: average ${round(average(student.marks))}`;
}
```

**What changed:** TS has imports that exist only for the type checker. Marking them with `type` tells every tool (tsc, esbuild, SWC, Babel) to delete them, and `verbatimModuleSyntax` makes that marking mandatory.

## 6. File extensions in import paths

**JavaScript** — native Node ESM
```js
import { a } from "./math";
// ❌ Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../math' imported from .../main.js
import { sum } from "./math.js";   // ✅ the real file name
```

**TypeScript** — `"module": "nodenext"`
```ts
import { sum } from "./math";
// ❌ Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './math.js'?
import { sum } from "./math.js";   // ✅ name of the OUTPUT file; TS maps it to math.ts
```
With a bundler (`"moduleResolution": "bundler"`) both JS and TS write `"./math"`.

**What changed:** nothing at runtime — Node needs the `.js` file in both cases. TS just enforces the same rule early and maps `./math.js` back to `math.ts` while checking.

## 7. Dynamic `import()`

**JavaScript**
```js
const math = await import("./math.js");
console.log(math.sum([4, 5]));     // 9
// math.sum("45");                 // no warning — fails only when it runs
```

**TypeScript**
```ts
const math = await import("./math.js");   // typed as typeof import("./math.js")
console.log(math.sum([4, 5]));     // 9
// math.sum("45");                 // ❌ Argument of type 'string' is not assignable to parameter of type 'number[]'
```

**What changed:** same syntax; TS gives the lazily loaded module the same types as a static import.

## 8. Namespaces (older approach)

**JavaScript** — group functions on one object
```js
const MathUtils = {
  add(a, b) {
    return a + b;
  },
};
console.log(MathUtils.add(2, 3)); // 5
```

**TypeScript** — `namespace` (TS-only syntax)
```ts
namespace MathUtils {
  export function add(a: number, b: number): number {
    return a + b;
  }
}
console.log(MathUtils.add(2, 3)); // 5
```
`tsc` turns it into an IIFE — real runtime code, not just erased types:
```js
var MathUtils;
(function (MathUtils) {
    function add(a, b) {
        return a + b;
    }
    MathUtils.add = add;
})(MathUtils || (MathUtils = {}));
```

**What changed:** `namespace` is one of the few TS features that generates JS code. Use ES modules for new code in both languages.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Module syntax | `import` / `export` or `require` | `import` / `export` (emitted as ESM or CJS) |
| Private name accessed | `undefined` | compile error |
| Type-only import | — | `import type { T }` / `{ type T }` |
| Enforce `type` marking | — | `"verbatimModuleSyntax": true` |
| Node ESM path | `"./math.js"` | `"./math.js"` (source is `math.ts`) |
| Global script clash | runtime `SyntaxError` | compile error; fix with `export {}` |
| Grouping | object / IIFE | `namespace` (legacy, emits an IIFE) |
