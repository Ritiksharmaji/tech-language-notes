# Testing TypeScript with Jest

**Source:** https://www.geeksforgeeks.org/typescript/how-to-test-typescript-with-jest/
**Date studied:** 2026-12-07

## Key points
- **Jest** is a popular JS test runner. It has assertions (`expect`), test grouping (`describe` / `test` / `it`), mocks, timers, and coverage built in.
- Jest can't read TS by itself. Something has to **transform** `.ts` → JS before the tests run.
- Install (dev dependencies):
  ```bash
  npm i -D jest ts-jest @types/jest typescript
  npx ts-jest config:init      # writes a jest.config.js using the ts-jest preset
  ```
- `@types/jest` provides the types for the global `describe`, `test`, `expect`, `jest.fn()`. Without it the editor shows errors on every test file. You can instead import them: `import { describe, test, expect, jest } from "@jest/globals"` (my addition).
- Run with `npx jest`, or add `"test": "jest"` to package.json scripts and run `npm test`.
- Test files are found by name: `*.test.ts`, `*.spec.ts`, or anything inside `__tests__/`.

### Transform options (my addition, the article only uses ts-jest)
| Option | Type-checks during tests? | Speed | Notes |
|---|---|---|---|
| **ts-jest** | ✅ (uses the real TS compiler) | slowest | type errors fail the test run. Uses your tsconfig. Set `isolatedModules: true` to skip type-checking and go faster |
| **babel-jest** + `@babel/preset-typescript` | ❌ strips types only | fast | the default if you already use Babel. `const enum` and namespaces have limits |
| **@swc/jest** | ❌ strips types only | fastest | drop-in transform, popular in big repos |

With babel or SWC, run `tsc --noEmit` separately (e.g. in CI) so type errors are still caught.

### What the article covers
| Topic | How |
|---|---|
| basic assertion | `expect(sum(1, 2)).toBe(3)` |
| mock function | `const cb = jest.fn()` → `expect(cb).toHaveBeenCalledWith(...)` |
| callback async code | `test("...", (done) => { ...; done(); })` |
| promise / async code | `async` test + `await`, or `return` the promise |
| rejected promise | `await expect(fn()).rejects.toThrow("message")` |
| fake time (my addition) | `jest.useFakeTimers()` + `jest.advanceTimersByTime(ms)` instead of really waiting |

### Common matchers (my addition)
| Matcher | Checks |
|---|---|
| `toBe(x)` | `Object.is` equality (primitives, same reference) |
| `toEqual(obj)` | deep equality of values |
| `toStrictEqual(obj)` | deep equality + `undefined` props and class types must match |
| `toThrow("msg")` | function throws (wrap the call: `expect(() => f()).toThrow()`) |
| `toHaveBeenCalledTimes(n)` | how many times a mock was called |
| `resolves` / `rejects` | unwrap a promise before matching |

## Example
```ts
// file: src/grades.ts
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

// file: src/grades.test.ts
import { average, fetchMarks, notify } from "./grades";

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

describe("notify", () => {
  test("calls the sender with the message", () => {
    const send = jest.fn<void, [string]>();
    notify("Asha", send);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith("Report ready for Asha");
  });
});

// file: jest.config.ts  (needs ts-node installed for a .ts config, or use jest.config.js)
import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",          // transform .ts files with ts-jest
  testEnvironment: "node",    // use "jsdom" for browser/React code
  roots: ["<rootDir>/src"],
  collectCoverageFrom: ["src/**/*.ts", "!src/**/*.test.ts"],
};

export default config;
```

`tsconfig.json` used by the tests (only the parts that matter here):
```jsonc
{
  "compilerOptions": {
    "target": "es2022",
    "module": "commonjs",        // Jest runs CommonJS by default
    "esModuleInterop": true,
    "strict": true,
    "types": ["jest", "node"]   // load the global Jest + Node typings
  },
  "include": ["src/**/*"]
}
```

## Common mistakes / gotchas
- **"Cannot find name 'describe'"**: `@types/jest` isn't installed, or `"types"` in tsconfig leaves out `"jest"`, or the test file isn't in the tsconfig's `include`.
- **"Cannot use import statement outside a module"**: no transform is set up (missing `preset: "ts-jest"`), or a dependency in `node_modules` ships ESM only. Jest doesn't transform `node_modules` by default, so adjust `transformIgnorePatterns` (my addition).
- **Forgetting `await` / `return`** on async assertions: the test finishes before the promise settles and passes even when it shouldn't. Always `await expect(...).rejects...`.
- Using `done` **and** `async` in the same test is an error in recent Jest versions. Pick one.
- `toBe` on objects/arrays compares references, so `expect([1]).toBe([1])` fails. Use `toEqual`.
- `paths` aliases from tsconfig (`@/utils`) aren't known to Jest. Mirror them in `moduleNameMapper` (my addition).
- ts-jest pins a range of supported TypeScript versions. After a major TS upgrade, check ts-jest supports it before bumping (the article mentions version compatibility too).
- Real timers make tests slow and flaky. Use `jest.useFakeTimers()` for `setTimeout`-based code.

## My doubts / to revisit
- [ ] Try `@swc/jest` on the same tests and compare run times with ts-jest
- [ ] Vitest vs Jest for a new TS project (Vitest handles TS and ESM without extra setup)
