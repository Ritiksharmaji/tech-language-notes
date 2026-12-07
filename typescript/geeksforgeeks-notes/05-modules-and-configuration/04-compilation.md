# TypeScript Compilation

**Source:** https://www.geeksforgeeks.org/typescript/how-typescript-compilation-works/
**Date studied:** 2026-12-07

## Key points
- Browsers and Node run **JavaScript**, so TS code is first turned into JS by the compiler `tsc`. TS calls this compiling, though "transpiling" is more accurate since the output is still source code (my addition).
- The compiler does **two separate jobs**:
  1. **type-check**: report type errors
  2. **emit**: write `.js` (plus optional `.map` / `.d.ts` files)
- By default it emits JS **even if there are type errors**. Use `noEmitOnError` to block that (my addition).

### Stages
| Stage | What happens |
|---|---|
| 1. Parse | source text → tokens → syntax tree (AST) |
| 2. Bind + type-check | symbols get connected, types are checked, errors are reported |
| 3. Emit JS | types are **erased**, syntax is down-levelled to `target`, imports/exports are rewritten to the `module` format |
| 4. Source maps (optional) | `.js.map` links the output back to the `.ts` lines for debugging |
| 5. Bundling (optional, **not tsc**) | tools like Vite, esbuild, webpack, Rollup combine and minify files |

### Type erasure
- Annotations, interfaces, `type` aliases, and generics **disappear** from the output. There are no types at runtime.
- A few TS features do produce JS code: `enum`, `namespace`, parameter properties (`constructor(public x)`), and legacy decorators (my addition).

### `target` and `module` shape the output
- `target`: which JS version to write. With `es2022` an arrow function stays an arrow. With an old target like `es5` it becomes a `function`, template strings turn into `+` concatenation, and `let`/`const` become `var`.
- `module`: how `import`/`export` are written: `require()` for `commonjs`, kept as `import` for `esnext`/`nodenext`.
  - Node projects → `"module": "nodenext"`
  - bundler projects → `"module": "esnext"` + `"moduleResolution": "bundler"`

### `tsc` commands
| Command | Does |
|---|---|
| `tsc app.ts` | compile one file, **ignoring** tsconfig.json |
| `tsc` | compile the whole project using the nearest tsconfig.json |
| `tsc -p tsconfig.build.json` | use a specific config |
| `tsc --init` | create a tsconfig.json |
| `tsc --watch` / `-w` | recompile on every save |
| `tsc --noEmit` | type-check only (common in CI) (my addition) |
| `tsc --build` / `-b` | build project references in order, incrementally (my addition) |

### Other ways to run TS (my addition)
| Tool | Type-checks? | Use |
|---|---|---|
| `tsc` | ✅ | official compiler, emits JS |
| esbuild / SWC / Babel | ❌ strips types only | very fast builds, used inside Vite, Next.js, Jest transforms |
| `tsx` | ❌ | run a `.ts` file directly: `npx tsx app.ts` |
| Node.js type stripping | ❌ | recent Node versions (22.18+, 23.6+) run simple `.ts` files directly by erasing types. No enums/namespaces unless extra flags are used |

The usual setup: a fast tool produces the JS, and `tsc --noEmit` runs separately (in the editor and in CI) to catch type errors.

### Limits
- **No runtime type safety.** Data from an API, `JSON.parse`, or user input isn't checked. Validate it yourself (or with a library like Zod).
- Output depends on config, so the same code gives different JS with different `target`/`module` settings.
- Bundling and minifying need extra tools.
- Passing the type check doesn't prove the logic is right, so you still need tests.

## Example
```ts
// ---------- input: student.ts ----------
interface Student {
  id: number;
  name: string;
  branch: string;
}

const describe = (s: Student, prefix: string = "#"): string =>
  `${prefix}${s.id} - ${s.name} - ${s.branch}`;

const asha: Student = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha)); // "#1 - Asha - IT"

// describe({ id: "2", name: "Ravi", branch: "ECE" });
// ❌ compile-time error: Type 'string' is not assignable to type 'number'

/* ---------- output with target: es2022 ----------
const describe = (s, prefix = "#") => `${prefix}${s.id} - ${s.name} - ${s.branch}`;
const asha = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha));
   (the interface and every annotation are gone)

   ---------- output with target: es5 ----------
var describe = function (s, prefix) {
    if (prefix === void 0) { prefix = "#"; }
    return "".concat(prefix).concat(s.id, " - ").concat(s.name, " - ").concat(s.branch);
};
var asha = { id: 1, name: "Asha", branch: "IT" };
console.log(describe(asha));
*/
```

## Common mistakes / gotchas
- `tsc file.ts` **ignores tsconfig.json**: you get default settings (no `strict`, old target), so results differ from `tsc`. Pass flags explicitly or use the project config.
- Code with type errors still gets emitted by default. Add `"noEmitOnError": true` if broken builds must not be written.
- Thinking types exist at runtime: `if (x instanceof Student)` doesn't work for an **interface**. Use a type guard or a class.
- esbuild/SWC/`tsx` **never report type errors**. If your dev server runs fine, that doesn't mean the code type-checks. Run `tsc --noEmit` in CI.
- `target` down-levels **syntax** only. It doesn't add missing **APIs** like `Array.prototype.at`, which need polyfills.
- The Node.js `.ts` support only strips types. `enum`, `namespace`, and parameter properties fail without `--experimental-transform-types`, which is why `erasableSyntaxOnly` exists in tsconfig (TS 5.8+) (my addition).

## My doubts / to revisit
- [ ] Look at the AST of a small file in the TypeScript AST Viewer
- [ ] Compare build times: `tsc` vs esbuild on the same project
