# tsconfig.json

**Source:** https://www.geeksforgeeks.org/javascript/what-is-the-purpose-of-using-tsconfig-json-file/
**Date studied:** 2026-12-07

## Key points
- `tsconfig.json` marks the **root of a TypeScript project**. It tells `tsc` (and your editor) which files belong to the project and how to check and compile them.
- `tsc --init` creates a starter file with the common options listed and commented.
- Running plain `tsc` (no file names) looks for the nearest `tsconfig.json`. `tsc -p path/to/tsconfig.json` points it at a specific one.
- The file allows comments and trailing commas (JSON with comments).

### Top-level properties
| Property | What it does |
|---|---|
| `compilerOptions` | the actual compiler settings (most of the file) |
| `include` | glob patterns of files to add, e.g. `["src/**/*"]` |
| `exclude` | patterns to skip during `include`, e.g. `["dist", "**/*.spec.ts"]` |
| `files` | exact list of files. Fine for tiny projects, `include` is easier for anything bigger |
| `extends` | inherit from another config, e.g. `@tsconfig/node22` or a shared base (my addition) |
| `references` | link to other sub-projects (project references, `tsc --build`) (my addition) |
| `compileOnSave` | asks supported editors to emit on save. Editor support is limited, `tsc --watch` is more reliable |

### Important `compilerOptions`
| Option | Meaning | Usual choice |
|---|---|---|
| `strict` | turns on the whole family of strict checks (`noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`, …) | `true`, always for new code |
| `target` | which JS version to **emit**. Newer syntax gets down-levelled for older targets | `es2022` (modern Node/browsers) |
| `lib` | which built-in types exist (`DOM`, `ES2023`, …). Defaults depend on `target` | add `"dom"` only for browser code |
| `module` | which module format to **emit** (`commonjs`, `esnext`, `nodenext`, `preserve`) | `nodenext` for Node, `esnext`/`preserve` with a bundler |
| `moduleResolution` | how import paths get resolved to files | `nodenext` for Node, `bundler` for Vite/webpack/esbuild |
| `rootDir` | top folder of the source files | `src` |
| `outDir` | where compiled `.js` goes | `dist` |
| `noEmit` | type-check only, write nothing. Used when another tool (Vite, esbuild, tsx) does the transpiling | `true` in bundler apps |
| `esModuleInterop` | lets you `import x from "cjs-pkg"` for CommonJS packages and adds the needed helpers | `true` |
| `skipLibCheck` | skips type-checking `.d.ts` files in `node_modules`. Faster, avoids errors in other people's types | `true` |
| `paths` | import aliases, e.g. `@/*` → `./src/*`. Only TS knows about them, your bundler/runtime also needs to be told | as needed |
| `sourceMap` | emits `.js.map` so debuggers show the TS source | `true` |
| `declaration` | emits `.d.ts` files (needed when publishing a library) | libraries only |
| `noUncheckedIndexedAccess` | `arr[i]` gets type `T \| undefined` (not in `strict`, my addition) | recommended |
| `verbatimModuleSyntax` | forces `import type` for type-only imports. Safe for single-file transpilers (my addition) | recommended |
| `isolatedModules` | errors on code that single-file transpilers (esbuild/SWC/Babel) can't handle | `true` when one of them is used |
| `allowJs` / `checkJs` | include `.js` files / also type-check them | when migrating from JS |
| `removeComments` | strip comments from the output | optional |

### Bundler apps (my addition)
For a **Vite / bundler front-end**, change these options from the starter config below:
```jsonc
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["es2023", "dom", "dom.iterable"],
    "noEmit": true             // Vite/esbuild produce the JS, tsc only checks types
  }
}
```

## Example
A recommended starter config for a **Node.js app compiled with `tsc`** (my own, in the spirit of the article's sample):

```jsonc
{
  "compilerOptions": {
    /* language & output */
    "target": "es2022",
    "lib": ["es2023"],                 // add "dom" for browser code
    "module": "nodenext",             // Node ESM/CJS chosen by package.json "type"
    "moduleResolution": "nodenext",
    "rootDir": "./src",
    "outDir": "./dist",
    "sourceMap": true,

    /* type checking */
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,

    /* interop & speed */
    "esModuleInterop": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,

    /* path alias (the runtime must also understand it) */
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

## Common mistakes / gotchas
- **`exclude` doesn't fully exclude.** It only filters what `include` finds. A file listed in `files`, or imported by an included file, is still compiled.
- **`paths` doesn't rewrite imports.** The emitted JS still says `@/utils`, so Node fails at runtime unless the bundler, `tsx`, or package.json `"imports"` (`#utils/*`) also handles the alias (my addition).
- `module` and `moduleResolution` must match: `nodenext` goes with `nodenext`, and `bundler` needs `module` set to `esnext` or `preserve`. The old `"moduleResolution": "node"` (node10) is legacy, so avoid it in new projects (my addition).
- `outDir` without `rootDir` makes TS work out the common root itself. Adding a file outside `src` (like `scripts/seed.ts`) suddenly changes the output layout to `dist/src/...`. Set `rootDir` explicitly.
- `target` doesn't polyfill anything. `es5` output still breaks on `Promise` or `Array.prototype.includes` in an old browser unless you add polyfills. Also, `lib` only describes which types exist, it doesn't provide them at runtime.
- Turning on `skipLibCheck` hides real type conflicts between dependencies. It's a speed trade-off, not a fix.
- Editors read the **nearest** tsconfig. Test files excluded from the main config get no strict checking in VS Code unless a second config (e.g. `tsconfig.test.json` that `extends` the base) includes them.

## My doubts / to revisit
- [ ] Project references (`composite`, `tsc --build`) for monorepos
- [ ] Try the `@tsconfig/bases` packages with `extends` instead of writing everything by hand
