# tsconfig.json — JavaScript vs TypeScript

> Companion to [03-tsconfig-json.md](03-tsconfig-json.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

A JavaScript project can have a **`jsconfig.json`**. It uses the same format as `tsconfig.json` — in fact it *is* a tsconfig with `allowJs: true` already set — but it only configures the editor (and an optional `tsc` type-check). Nothing builds from it, because Node and browsers run the `.js` files directly.

| | JavaScript (`jsconfig.json`) | TypeScript (`tsconfig.json`) |
|---|---|---|
| Required? | no — optional, for the editor | yes, in practice — `tsc` and the editor read it |
| Who uses it | VS Code / TS language service, `tsc -p jsconfig.json` | `tsc`, editors, ts-jest, tsx, bundlers |
| Built-in defaults | `allowJs`, `skipLibCheck`, `noEmit`, `allowSyntheticDefaultImports`, `maxNodeModuleJsDepth: 2` | none of these |
| Type checking | off unless `checkJs: true` (types come from inference + JSDoc) | always on; `strict` makes it stricter |
| `target` / `module` / `outDir` | describe the code for the editor; nothing is emitted | control what `tsc` emits |
| Created with | written by hand | `tsc --init` |

## 1. The project file

**JavaScript** — `jsconfig.json` (optional)
```jsonc
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "checkJs": true,            // type-check .js files using inference + JSDoc
    "strict": true,
    "noEmit": true              // nothing to build: Node runs the .js as-is
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```
`tsc -p jsconfig.json --showConfig` shows what it adds on its own:
```jsonc
"allowJs": true,
"maxNodeModuleJsDepth": 2,
"allowSyntheticDefaultImports": true,
"skipLibCheck": true,
"noEmit": true,
```

**TypeScript** — `tsconfig.json`
```jsonc
{
  "compilerOptions": {
    "target": "es2022",
    "lib": ["es2023"],
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "rootDir": "./src",
    "outDir": "./dist",
    "sourceMap": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

**What changed:** same file format and option names. In JS the file is a hint for the editor; in TS it is the build configuration.

## 2. Creating and using the file

**JavaScript**
```bash
# write jsconfig.json by hand (there is no --init for it)
node src/main.js                 # run — the config is not involved
npx tsc -p jsconfig.json         # optional: type-check the JS (needs typescript installed)
```

**TypeScript**
```bash
npx tsc --init                   # writes a commented tsconfig.json
npx tsc                          # compile using the nearest tsconfig.json
npx tsc -p tsconfig.build.json   # use a specific config
node dist/main.js                # run the output
```

**What changed:** TS needs the config to build; JS runs without it.

## 3. `include`, `exclude`, `files`, `extends`

**JavaScript**
```jsonc
// tsconfig.base.json is shared; jsconfig.json extends it
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": { "checkJs": true },
  "include": ["src/**/*"]
}
```

**TypeScript**
```jsonc
{
  "extends": "./tsconfig.base.json",   // or a package such as "@tsconfig/node22/tsconfig.json"
  "compilerOptions": { "outDir": "./dist" },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

**What changed:** nothing — these top-level properties work the same in both files, including the `exclude` gotcha (it only filters what `include` found).

## 4. Type checking: `checkJs` + JSDoc vs `strict`

**JavaScript** — `checkJs: true`; types come from JSDoc comments
```js
// file: src/utils/format.js
/**
 * @param {string} name
 * @param {number[]} marks
 * @returns {string}
 */
export function formatReport(name, marks) {
  const total = marks.reduce((a, b) => a + b, 0);
  return `${name}: ${total}`;
}

// file: src/bad.js
import { formatReport } from "./utils/format.js";
formatReport("Ravi", "90");
// editor / tsc -p jsconfig.json: ❌ Argument of type 'string' is not assignable to parameter of type 'number[]'
// node src/bad.js still runs it: TypeError: marks.reduce is not a function
```

**TypeScript** — checking is always on
```ts
// file: src/utils/format.ts
export function formatReport(name: string, marks: number[]): string {
  const total = marks.reduce((a, b) => a + b, 0);
  return `${name}: ${total}`;
}

// file: src/main.ts
import { formatReport } from "./utils/format.js";
console.log(formatReport("Asha", [80, 90]));   // Asha: 170
// formatReport("Ravi", "90");                 // ❌ Argument of type 'string' is not assignable to parameter of type 'number[]'
```

**What changed:** JS gets the same checker only if you opt in with `checkJs`, and the errors are advice — Node runs the file anyway. In TS the types are part of the code.

## 5. `target`, `module`, `outDir` — emit or not

**JavaScript** — the runtime decides
```jsonc
// package.json — this, not jsconfig, decides ESM vs CommonJS
{ "type": "module" }
```
```bash
node src/main.js     # runs src/main.js exactly as written; no dist/ folder
```

**TypeScript** — the compiler decides
```bash
npx tsc              # src/main.ts → dist/main.js (+ dist/main.js.map, because "sourceMap": true)
node dist/main.js    # Asha: 170
```

**What changed:** in a jsconfig, `target`/`module` only tell the editor what syntax and module rules to expect. In a tsconfig they shape the JS that `tsc` writes into `outDir`.

## 6. Path aliases: `paths` vs package.json `"imports"`

**JavaScript**
```jsonc
// jsconfig.json
{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }
```
```js
import { hi } from "@/utils/hi.js";   // the editor resolves it…
// node src/main.js → ❌ Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@/utils' imported from .../src/main.js
```

**TypeScript** — `paths` has the same problem (the emitted JS still says `@/utils`). Node's own `"imports"` field works in both languages:
```jsonc
// package.json
{
  "type": "module",
  "imports": {
    "#utils/*": "./dist/utils/*"     // JS projects point this at ./src/utils/* instead
  }
}
```
```ts
import { formatReport } from "#utils/format.js";   // tsc maps dist/utils/format.js back to src/utils/format.ts
console.log(formatReport("Asha", [80, 90]));       // Asha: 170
```

**What changed:** `paths` is editor/compiler-only in both files — it never rewrites imports. For a runtime alias, use package.json `"imports"` (`#name`) or a bundler alias.

## 7. Mixing JS into a TS project: `allowJs` + `checkJs`

**JavaScript** — an existing file you don't want to convert yet
```js
// file: src/legacy.js — still plain JavaScript, typed with JSDoc
/**
 * @param {number} score
 * @param {number} total
 */
export function percent(score, total) {
  return Math.round((score / total) * 100);
}
```
Without the JSDoc, `strict` + `checkJs` reports `Parameter 'score' implicitly has an 'any' type.`

**TypeScript** — the tsconfig opts in to JS files
```jsonc
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "strict": true,
    "allowJs": true,      // .js files are part of the project and copied to outDir
    "checkJs": true,      // ...and type-checked too
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```
```ts
// file: src/main.ts
import { percent } from "./legacy.js";

const result: number = percent(45, 50);   // typed from the JSDoc
console.log(`Ravi scored ${result}%`);    // Ravi scored 90%
```

**What changed:** a jsconfig has `allowJs` built in; a tsconfig needs it turned on so `.js` and `.ts` files can live in one project while you migrate.

## 8. Bundler apps (Vite, webpack, esbuild)

**JavaScript**
```jsonc
// jsconfig.json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",       // lets you write "./math" without .js
    "lib": ["es2023", "dom", "dom.iterable"],
    "checkJs": true
  },
  "include": ["src"]
}
```

**TypeScript**
```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["es2023", "dom", "dom.iterable"],
    "strict": true,
    "noEmit": true,             // Vite/esbuild produce the JS, tsc only checks types
    "isolatedModules": true
  },
  "include": ["src"]
}
```

**What changed:** almost the same file. The TS one sets `noEmit` explicitly (a jsconfig has it by default) and `isolatedModules` because the bundler compiles each `.ts` file on its own.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Config file | `jsconfig.json` (optional) | `tsconfig.json` |
| Create | by hand | `tsc --init` |
| Checking | `checkJs: true` + JSDoc | always; `strict: true` |
| Emits JS? | no (`noEmit` by default) | yes, to `outDir` (unless `noEmit`) |
| ESM vs CJS decided by | package.json `"type"` | `module` option (+ package.json `"type"` with `nodenext`) |
| Runtime alias | package.json `"imports"` | package.json `"imports"` (`paths` is type-level only) |
| Mixed JS + TS | — | `allowJs` + `checkJs` |
