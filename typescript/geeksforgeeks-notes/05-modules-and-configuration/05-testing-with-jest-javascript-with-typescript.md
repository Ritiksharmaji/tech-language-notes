# Testing with Jest — JavaScript vs TypeScript

> Companion to [05-testing-with-jest.md](05-testing-with-jest.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

The **test code is almost identical** — `describe`, `test`, `expect`, `jest.fn()` work the same. What TypeScript adds is setup: a transform so Jest can read `.ts`, and type definitions for the Jest globals.

| | JavaScript | TypeScript |
|---|---|---|
| Install | `npm i -D jest` | `npm i -D jest ts-jest @types/jest typescript` |
| Config needed | none for CommonJS | `jest.config.js` with a transform (`preset: "ts-jest"`) + `tsconfig.json` |
| Test file names | `*.test.js`, `*.spec.js`, `__tests__/` | `*.test.ts`, `*.spec.ts`, `__tests__/` |
| Globals (`describe`, `expect`) | just work | need `@types/jest` (or import from `@jest/globals`) |
| Mock function | `jest.fn()` | `jest.fn<void, [string]>()` — typed |
| Wrong argument in a test | test fails at runtime | ts-jest: suite fails to compile |
| `import`/`export` syntax | needs native ESM mode or a Babel transform | compiled to CommonJS by the transform |

## 1. Installing

**JavaScript**
```bash
npm i -D jest
npx jest                 # or add "test": "jest" to package.json and run npm test
```

**TypeScript**
```bash
npm i -D jest ts-jest @types/jest typescript
npx ts-jest config:init  # writes jest.config.js wired to ts-jest
npx jest
```

**What changed:** three extra dev dependencies — the transform (`ts-jest`), the compiler it uses (`typescript`), and the global types (`@types/jest`).

## 2. Configuration

**JavaScript** — `package.json` only, no Jest config file
```jsonc
{
  "name": "grades-js",
  "private": true,
  "scripts": {
    "test": "jest"
  }
}
```

**TypeScript** — `jest.config.js` + `tsconfig.json`
```js
// file: jest.config.js
/** @type {import("jest").Config} */
module.exports = {
  preset: "ts-jest",          // transform .ts files with ts-jest
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
};
```
```jsonc
// file: tsconfig.json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "commonjs",        // Jest runs CommonJS by default
    "esModuleInterop": true,
    "strict": true,
    "types": ["jest", "node"]   // global Jest + Node typings
  },
  "include": ["src/**/*"]
}
```

**What changed:** JS files are already JavaScript, so Jest runs them as-is. TS files must be transformed first, and ts-jest reads your `tsconfig.json` to do it.

## 3. The code under test

**JavaScript** — `src/grades.js` (CommonJS)
```js
function average(marks) {
  if (marks.length === 0) throw new Error("No marks given");
  return marks.reduce((a, b) => a + b, 0) / marks.length;
}

function fetchMarks(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === "Asha") resolve([80, 90]);
      else reject(new Error(`Student ${name} not found`));
    }, 100);
  });
}

function notify(name, send) {
  send(`Report ready for ${name}`);
}

module.exports = { average, fetchMarks, notify };
```

**TypeScript** — `src/grades.ts`
```ts
export function average(marks: number[]): number {
  if (marks.length === 0) throw new Error("No marks given");
  return marks.reduce((a, b) => a + b, 0) / marks.length;
}

export function fetchMarks(name: string): Promise<number[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === "Asha") resolve([80, 90]);
      else reject(new Error(`Student ${name} not found`));
    }, 100);
  });
}

export function notify(name: string, send: (msg: string) => void): void {
  send(`Report ready for ${name}`);
}
```

**What changed:** types on every parameter and return, and ESM `export` instead of `module.exports` (ts-jest turns it back into CommonJS).

## 4. Assertions and async tests

**JavaScript** — `src/grades.test.js`
```js
const { average, fetchMarks } = require("./grades");

describe("average", () => {
  test("returns the mean of the marks", () => {
    expect(average([70, 80, 90])).toBe(80);
  });

  test("throws on an empty list", () => {
    expect(() => average([])).toThrow("No marks given");
  });
});

describe("fetchMarks", () => {
  test("resolves for a known student", async () => {
    await expect(fetchMarks("Asha")).resolves.toEqual([80, 90]);
  });

  test("rejects for an unknown student", async () => {
    await expect(fetchMarks("Ravi")).rejects.toThrow("Student Ravi not found");
  });
});
```

**TypeScript** — `src/grades.test.ts`
```ts
import { average, fetchMarks } from "./grades";

describe("average", () => {
  test("returns the mean of the marks", () => {
    expect(average([70, 80, 90])).toBe(80);
  });

  test("throws on an empty list", () => {
    expect(() => average([])).toThrow("No marks given");
  });
});

describe("fetchMarks", () => {
  test("resolves for a known student", async () => {
    await expect(fetchMarks("Asha")).resolves.toEqual([80, 90]);
  });

  test("rejects for an unknown student", async () => {
    await expect(fetchMarks("Ravi")).rejects.toThrow("Student Ravi not found");
  });
});
```

**What changed:** only the first line (`import` instead of `require`). The matchers, `async`/`await`, `resolves`/`rejects` are the same in both.

## 5. Mock functions

**JavaScript**
```js
const { notify } = require("./grades");

test("calls the sender with the message", () => {
  const send = jest.fn();
  notify("Asha", send);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith("Report ready for Asha");
});
```

**TypeScript** — with `@types/jest` globals
```ts
import { notify } from "./grades";

test("calls the sender with the message", () => {
  const send = jest.fn<void, [string]>();   // typed mock: takes a string, returns void
  notify("Asha", send);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith("Report ready for Asha");
});
```
…or with explicit imports from `@jest/globals` (no `@types/jest` needed; note the different generic):
```ts
import { describe, test, expect, jest } from "@jest/globals";
import { notify } from "./grades";

describe("notify (explicit imports)", () => {
  test("calls the sender", () => {
    const send = jest.fn<(msg: string) => void>();   // one function-type argument
    notify("Ravi", send);
    expect(send).toHaveBeenCalledWith("Report ready for Ravi");
  });
});
```

**What changed:** the mock can carry the function's type, so TS checks that it fits where it's passed (`send: (msg: string) => void`).

## 6. Types for the Jest globals

**JavaScript** — nothing to install; Jest injects `describe`, `test`, `expect`, `jest` at runtime.

**TypeScript** — without `@types/jest` (or with `"types"` leaving out `"jest"`):
```text
src/grades.test.ts(3,1): error TS2593: Cannot find name 'describe'. Do you need to install type
definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha`
and then add 'jest' or 'mocha' to the types field in your tsconfig.
```

**What changed:** the globals exist at runtime in both, but the TS compiler has to be told about them through type definitions.

## 7. A wrong argument inside a test

**JavaScript**
```js
const { average } = require("./grades");

test("average of text marks", () => {
  expect(average("80")).toBe(80);
});
// ❌ test fails while running: TypeError: marks.reduce is not a function
```

**TypeScript** — with ts-jest
```ts
import { average } from "./grades";

test("average of text marks", () => {
  expect(average("80")).toBe(80);
});
// ❌ the suite doesn't even run:
// src/typo.test.ts:4:18 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number[]'.
```

**What changed:** ts-jest type-checks each test file, so the mistake is a compile error rather than a confusing runtime failure.

## 8. ES modules in tests

**JavaScript** — `"type": "module"`; Jest needs Node's VM-modules flag, and `jest` is no longer a global
```jsonc
// package.json
{
  "type": "module",
  "scripts": {
    "test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"
  }
}
```
```js
// file: src/grades.test.js
import { jest } from "@jest/globals";   // `jest` is not a global in ESM mode
import { average, fetchMarks, notify } from "./grades.js";
// …same tests as above
```
Without the flag (and no Babel transform), Jest 30 refuses the file:
```text
Must use import to load ES Module: .../src/grades.test.js
The file contains ESM syntax (import/export) that could not be executed as CommonJS.
```

**TypeScript** — you write `import`/`export`, and ts-jest compiles to CommonJS (`"module": "commonjs"`), so no flag is needed.

**What changed:** in JS, ESM tests are an opt-in experimental mode; in TS the transform hides the problem by emitting CommonJS.

## 9. Faster transforms (no type-checking)

**JavaScript** — no transform at all; already the fastest.

**TypeScript** — swap ts-jest for SWC (`npm i -D @swc/core @swc/jest`):
```js
// file: jest.config.js
/** @type {import("jest").Config} */
module.exports = {
  testEnvironment: "node",
  transform: {
    "^.+\\.(t|j)sx?$": "@swc/jest",   // strips types only, no type-checking
  },
};
```
```bash
npx jest              # runs — even a test with a type error
npx tsc --noEmit      # so run the type check separately (e.g. in CI)
```

**What changed:** SWC (or `babel-jest` + `@babel/preset-typescript`) makes TS tests behave like JS tests: fast, but type errors are no longer caught by Jest.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Packages | `jest` | `jest ts-jest @types/jest typescript` |
| Config | none (CommonJS) | `preset: "ts-jest"` + tsconfig `"types": ["jest", "node"]` |
| Test code | `require` + `describe`/`test`/`expect` | `import` + the same API |
| Mocks | `jest.fn()` | `jest.fn<void, [string]>()` / `jest.fn<(msg: string) => void>()` |
| Type mistake in a test | runtime `TypeError` | ts-jest compile error |
| ESM | `--experimental-vm-modules` + `@jest/globals` | compiled to CommonJS by the transform |
| Fast transform | — | `@swc/jest` / `babel-jest` + `tsc --noEmit` |
