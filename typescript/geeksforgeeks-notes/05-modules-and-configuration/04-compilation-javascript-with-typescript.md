# TypeScript Compilation — JavaScript vs TypeScript

> Companion to [04-compilation.md](04-compilation.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has **no build step** — Node or the browser runs the file you wrote. TypeScript adds one: check the types, then erase them to get JavaScript.

| | JavaScript | TypeScript |
|---|---|---|
| Run a file | `node app.js` | `tsc` → `node dist/app.js`, or `npx tsx app.ts`, or `node app.ts` (Node 22.18+) |
| Type errors found | at runtime | by `tsc` / the editor, before running |
| Pre-run check available | `node --check` (syntax only) | `tsc --noEmit` (syntax + types) |
| Output | the source itself | new `.js` (+ `.map`, `.d.ts`) files |
| Newer syntax for old engines | needs Babel | `tsc` down-levels to `target` |
| Watch mode | `node --watch app.js` | `tsc --watch`, `tsx watch app.ts` |
| Runtime type safety | none | none — types are erased |

## 1. Running a file

**JavaScript**
```js
// file: student.js
const describe = (s, prefix = "#") =>
  `${prefix}${s.id} - ${s.name} - ${s.branch}`;

const asha = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha)); // #1 - Asha - IT
```
```bash
node student.js
```

**TypeScript**
```ts
// file: student.ts
interface Student {
  id: number;
  name: string;
  branch: string;
}

const describe = (s: Student, prefix: string = "#"): string =>
  `${prefix}${s.id} - ${s.name} - ${s.branch}`;

const asha: Student = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha)); // #1 - Asha - IT
```
```bash
npx tsc --strict --target es2022 --outDir dist student.ts   # 1. compile
node dist/student.js                                         # 2. run
# or, without a separate output folder (no type-checking!):
npx tsx student.ts
node student.ts          # Node 22.18+ strips the types and runs it
```

**What changed:** TS adds a compile step (or a runner like `tsx` / Node's type stripping that erases the types on the fly).

## 2. Checking before running

**JavaScript** — `node --check` only parses
```js
// file: check.js
let count = 5;
count = "five";              // passes node --check: it only looks at syntax
console.log(count * 2);      // NaN
```
```bash
node --check check.js        # no output = syntax OK
node check.js                # NaN
```

**TypeScript** — `tsc` checks types too, but still emits by default
```ts
// file: bad.ts
const count: number = "five";
console.log(count);
```
```bash
npx tsc --strict --outDir out bad.ts
# bad.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.
# exit code 2 — but out/bad.js was STILL written
npx tsc --strict --noEmitOnError --outDir out bad.ts
# same error, and nothing is written
npx tsc --noEmit             # check only (typical CI step)
```

**What changed:** JS can only find this bug by running it. TS reports it before running — and `noEmitOnError` stops broken output from being written.

## 3. Type erasure

**JavaScript** — what you write is what runs
```js
const describe = (s, prefix = "#") =>
  `${prefix}${s.id} - ${s.name} - ${s.branch}`;
console.log(describe({ id: "2", name: "Ravi" })); // #2 - Ravi - undefined — nobody objects
```

**TypeScript** — `student.ts` from point 1 compiled with `--target es2022`:
```js
"use strict";
const describe = (s, prefix = "#") => `${prefix}${s.id} - ${s.name} - ${s.branch}`;
const asha = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha)); // #1 - Asha - IT
```

**What changed:** the `interface` and every annotation are gone — the output is the JavaScript you would have written by hand (plus `"use strict"`, which `--strict` adds via `alwaysStrict`).

## 4. TS features that *do* emit code

**JavaScript**
```js
const Grade = Object.freeze({
  Pass: "PASS",
  Fail: "FAIL",
});

class Topper {
  constructor(name, grade) {
    this.name = name;
    this.grade = grade;
  }
}

const t = new Topper("Asha", Grade.Pass);
console.log(t.name, t.grade); // Asha PASS
```

**TypeScript**
```ts
enum Grade {
  Pass = "PASS",
  Fail = "FAIL",
}

class Topper {
  constructor(public name: string, public grade: Grade) {}
}

const t = new Topper("Asha", Grade.Pass);
console.log(t.name, t.grade); // Asha PASS
```
`tsc --target es2022` output — real code was generated for both:
```js
var Grade;
(function (Grade) {
    Grade["Pass"] = "PASS";
    Grade["Fail"] = "FAIL";
})(Grade || (Grade = {}));
class Topper {
    name;
    grade;
    constructor(name, grade) {
        this.name = name;
        this.grade = grade;
    }
}
```

**What changed:** `enum`, `namespace` and parameter properties aren't just erased — they become JS. That's why type-stripping tools can't handle them (see point 7).

## 5. `target`: down-levelling syntax

**JavaScript** — to run modern syntax on an old engine you add Babel (`@babel/preset-env`); Node itself never rewrites your code.

**TypeScript** — the same `student.ts` with `--target es5`:
```js
"use strict";
var describe = function (s, prefix) {
    if (prefix === void 0) { prefix = "#"; }
    return "".concat(prefix).concat(s.id, " - ").concat(s.name, " - ").concat(s.branch);
};
var asha = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha)); // #1 - Asha - IT
```

**What changed:** `tsc` does Babel's syntax job for you: arrow → `function`, default parameter → `void 0` check, template string → `.concat`, `const` → `var`. Like Babel without polyfills, it does **not** add missing APIs (`Array.prototype.at`, `Promise`).

## 6. `module`: how imports are written

**JavaScript** — you pick the format by writing it
```js
// CommonJS
const { sum } = require("./math");
// ESM
import { sum } from "./math.js";
```

**TypeScript** — you write ESM; `module` picks the output
```ts
import { sum } from "./math";
```
With `"module": "commonjs"`:
```js
const math_1 = require("./math");
console.log((0, math_1.sum)([1, 2, 3]));
```
With `"module": "nodenext"` (and `"type": "module"`) or `"esnext"`, the `import` line is kept as is.

**What changed:** the module format becomes a compiler setting instead of something you type.

## 7. Running TS without `tsc`: tsx and Node type stripping

**JavaScript**
```bash
node student.js
node --watch student.js       # rerun on every save
```

**TypeScript**
```bash
npx tsx student.ts            # #1 - Asha - IT   (esbuild under the hood)
node student.ts               # #1 - Asha - IT   (Node 22.18+, types stripped)
node bad.ts                   # five — neither tool type-checks!

node enum.ts
# ❌ SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode
node --experimental-transform-types enum.ts   # Asha PASS (with an ExperimentalWarning)
```
Keep code strip-friendly by letting tsc flag those features (TS 5.8+):
```jsonc
{ "compilerOptions": { "erasableSyntaxOnly": true } }
// enum Grade { ... }  → ❌ This syntax is not allowed when 'erasableSyntaxOnly' is enabled.
```

**What changed:** these runners make TS feel like JS (`node file`), but they only delete types — run `tsc --noEmit` separately to get the type errors.

## 8. No runtime types

**JavaScript**
```js
const text = '{ "id": 3 }';                     // e.g. from an API
const s = JSON.parse(text);
console.log(s.name.toUpperCase());               // TypeError at runtime
```

**TypeScript**
```ts
interface Student {
  id: number;
  name: string;
}

const text = '{ "id": 3 }';                     // e.g. from an API
const s = JSON.parse(text) as Student;           // `as` is a promise to the compiler, not a check
console.log(s.name.toUpperCase());               // compiles, but TypeError at runtime
```
Both fail with `TypeError: Cannot read properties of undefined (reading 'toUpperCase')`.

**What changed:** nothing at runtime — after erasure both programs are identical. Validate outside data yourself (or with a library like Zod) in both languages.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Build step | none | `tsc` (check + emit) |
| Run | `node app.js` | `node dist/app.js`, `npx tsx app.ts`, `node app.ts` |
| Pre-run check | `node --check` (syntax) | `tsc --noEmit` (types) |
| Broken code emitted? | — | yes, unless `noEmitOnError` |
| Old-engine syntax | Babel | `target` |
| Module format | what you write | `module` option |
| `enum` / parameter properties | plain object / constructor assignments | generate JS; not strip-friendly (`erasableSyntaxOnly`) |
| Runtime validation | manual | manual — types are erased |
