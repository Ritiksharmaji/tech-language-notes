# Default & Named Exports

**Source:** https://www.geeksforgeeks.org/javascript/difference-between-default-named-exports-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Exports are how a module shares functions, classes, constants, and (in TS) types with other files.
- The syntax is the same in JavaScript and TypeScript. TS adds type checking on top and lets you export types as well.

### Named exports
- Put `export` before the declaration, or list the names at the end with `export { a, b }`.
- A module can have **any number** of them.
- Import them **in curly braces with the exact name**. To use a different local name, write `{ add as plus }`.
- Good for a file that holds several related helpers.

### Default export
- `export default <something>`. A module can have **only one**.
- Import it **without braces**, under any name you like.
- Good for a file whose job is one main thing (a class, a component, a config object).
- You can default-export an expression too: `export default { port: 3000 }` (my addition).

### Both together
- One file can have a default export plus named exports.
- Import them in one line: `import greet, { square, double } from "./utils"` (the default always comes first).

| | Named | Default |
|---|---|---|
| Keyword | `export` | `export default` |
| Per module | many | one |
| Import | `import { x } from` | `import x from` |
| Import name | fixed (rename with `as`) | anything |
| Typo in the name | ❌ compile error | no error, any name is accepted |
| Editor auto-import / rename | works well | weaker (my addition) |

## Example
```ts
// file: shapes.ts
export const PI_ROUNDED = 3.14;

export function square(side: number): number {
  return side * side;
}

export type Shape = "circle" | "square";   // types can be named exports too

export default class Circle {
  constructor(public radius: number) {}
  area(): number {
    return PI_ROUNDED * this.radius * this.radius;
  }
}

// file: greet.ts
const greet = (name: string): string => `Hello, ${name}!`;
export default greet;            // default export added after the declaration
export { greet as sayHello };    // the same function, also as a named export

// file: main.ts
import Round, { square, PI_ROUNDED as PI, type Shape } from "./shapes";
import hello from "./greet";       // the default can take any name
import { sayHello } from "./greet"; // a named import must use the exact name

const kind: Shape = "circle";
const c = new Round(2);
console.log(kind, c.area());     // circle 12.56
console.log(square(4), PI);      // 16 3.14
console.log(hello("Ravi"));      // Hello, Ravi!
console.log(sayHello("Asha"));   // Hello, Asha!
// import { Circle } from "./shapes";  // ❌ Circle is the default export, not a named one
```

## Common mistakes / gotchas
- **Braces mix-up:** `import { Circle } from "./shapes"` fails when `Circle` is the default export, and `import square from "./shapes"` fails when the file has no default export ("Module has no default export").
- `export default const x = 1;` ❌ is not allowed. Declare it first, then `export default x;`. Functions and classes can be default-exported inline.
- Default exports let every file pick its own name, so the same thing ends up called `Circle`, `Round`, and `C` across the codebase. This is why many style guides (and lint rules like `import/no-default-export`) prefer named exports (my addition).
- **CommonJS interop (my addition):** a CommonJS package that does `module.exports = fn` has no real default export. `import fn from "pkg"` only works with `esModuleInterop` (or `allowSyntheticDefaultImports`). Without them, write `import fn = require("pkg")` or `import * as fn from "pkg"`.
- Some frameworks require a default export, for example Next.js `page.tsx` files and `React.lazy()` targets. So "named only" is a style choice, not a rule.

## My doubts / to revisit
- [ ] How `export =` / `import x = require()` work in `.d.ts` files for CommonJS libraries
- [ ] Is it worth turning on a lint rule against default exports?
