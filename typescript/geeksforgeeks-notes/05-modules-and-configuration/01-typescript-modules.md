# TypeScript Modules

**Source:** https://www.geeksforgeeks.org/typescript/what-are-the-modules-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A **module** is a file with its own scope. Whatever it declares stays private unless it is `export`ed, and other files get it with `import`.
- Why use modules:
  - code split into small files, each with one job
  - no global variables leaking between files
  - every file says exactly what it depends on (its `import` lines)
- A file becomes a module as soon as it has a top-level `import` or `export`. A file without either is a **script**: its declarations go into the global scope (my addition).
- TypeScript uses the standard **ES Module** syntax (`import` / `export`), the same as modern JavaScript.

### Two ways to export
| | Named export | Default export |
|---|---|---|
| Syntax | `export function add() {}` | `export default function greet() {}` |
| How many per file | as many as you like | one at most |
| Import syntax | `import { add } from "./math"` | `import greet from "./greet"` |
| Name on import | must match (or rename with `as`) | any name you pick |

(the next note covers this in more depth)

### Other import forms (my addition)
| Form | Meaning |
|---|---|
| `import { add as plus } from "./math"` | rename on import |
| `import * as math from "./math"` | everything as one namespace object |
| `import type { User } from "./types"` | types only, removed from the JS output |
| `import "./setup"` | run the file for its side effects, import nothing |
| `export { add } from "./math"` | re-export (used in barrel files) |
| `const m = await import("./math")` | dynamic import, loaded at runtime |

### Namespaces (older approach)
- `namespace MathUtils { export function add() {} }` groups code under one global name.
- They come from TypeScript's early days, before ES Modules existed. For new code, **use modules instead**. Namespaces show up mostly in old code and in `.d.ts` files.

### Best practices
- Prefer ES Modules over namespaces.
- One file = one area of related code.
- Named exports when a file offers several things; a default export only when the file has one main thing.
- A **barrel file** (`index.ts` that re-exports from sibling files) gives callers a single import path.

## Example
```ts
// file: types.ts
export interface Student {
  name: string;
  marks: number[];
}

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

// file: report.ts
import type { Student } from "./types";
import { average, round } from "./math";

export default function reportCard(student: Student): string {
  return `${student.name}: average ${round(average(student.marks))}`;
}

// file: index.ts  (barrel file)
export * from "./math";
export type { Student } from "./types";
export { default as reportCard } from "./report";

// file: main.ts
import { reportCard, sum, type Student } from "./index";
import * as math from "./math";

const asha: Student = { name: "Asha", marks: [78, 91, 85] };
console.log(reportCard(asha));        // "Asha: average 84.67"
console.log(sum(asha.marks));         // 254
console.log(math.average([10, 20]));  // 15
// console.log(math.ROUNDING);        // ❌ Property 'ROUNDING' does not exist
```

## Common mistakes / gotchas
- **No `import`/`export` means global scope.** Two script files that both declare `const total` clash with "Cannot redeclare block-scoped variable". Adding `export {};` makes a file a module, and so does `"moduleDetection": "force"` in tsconfig (my addition).
- **File extensions in import paths** depend on the setup (my addition):
  - with a bundler (`moduleResolution: "bundler"`) you write `"./math"`
  - with native Node ESM (`module: "nodenext"`) you must write `"./math.js"`, the name of the **output** file, even though the source is `math.ts`
- `import type` / `export type` should be used for things that only exist as types, otherwise tools that compile one file at a time (esbuild, SWC, Babel) can't tell whether the import is still needed at runtime. `"verbatimModuleSyntax": true` enforces this (my addition).
- Big barrel files can slow builds and break tree-shaking, and they make circular imports easier to create. Keep them small (my addition).
- Circular imports (`a.ts` imports `b.ts`, which imports `a.ts`) compile fine but can give `undefined` at runtime. Move the shared code into a third file.

## My doubts / to revisit
- [ ] How `module` and `moduleResolution` decide which import paths are allowed
- [ ] When are dynamic `import()` calls worth it (code splitting, lazy loading)?
