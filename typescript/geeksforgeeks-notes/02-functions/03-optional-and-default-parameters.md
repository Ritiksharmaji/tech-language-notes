# Optional & Default Parameters in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-optional-parameters/
**Date studied:** 2026-12-07

## Key points
- By default TS requires **every** parameter to be passed. Optional and default parameters relax that.

### Optional parameters — `param?: Type`
- Add `?` after the name: the caller may leave it out.
- Inside the function its type is `Type | undefined` — check before using it.
- Optional params must come **after** the required ones.

### Default parameters — `param: Type = value` (my addition — the GfG article covers only optional)
- If the caller leaves it out (or passes `undefined`), the default is used.
- The type is usually inferred from the default: `count = 1` → `number`.
- A default param is automatically optional for the caller, but inside the function it's **never** `undefined`.
- Can appear anywhere, but if it's before a required param the caller must pass `undefined` explicitly to use it — so keep defaults at the end.

| | Optional `x?: T` | Default `x: T = v` |
|---|---|---|
| Caller can skip it | ✅ | ✅ |
| Type inside function | `T \| undefined` | `T` |
| Need an `undefined` check | ✅ | ❌ |

## Example
```ts
// optional
function greet(name: string, greeting?: string): string {
  if (greeting !== undefined) {
    return `${greeting}, ${name}!`;
  }
  return `Hello, ${name}!`;
}
greet("Asha");                  // "Hello, Asha!"
greet("Asha", "Good morning");  // "Good morning, Asha!"

// several optional params
function createUser(username: string, age?: number, email?: string): string {
  let info = `User: ${username}`;
  if (age !== undefined) info += `, age ${age}`;
  if (email !== undefined) info += `, email ${email}`;
  return info;
}
createUser("ravi");                        // "User: ravi"
createUser("ravi", 25);                    // "User: ravi, age 25"
createUser("ravi", undefined, "r@x.com");  // skip age, pass email

// default
function makeTitle(text: string, level: number = 1, upper = false): string {
  const t = upper ? text.toUpperCase() : text;
  return `${"#".repeat(level)} ${t}`;
}
makeTitle("Intro");             // "# Intro"
makeTitle("Intro", 2, true);    // "## INTRO"
```

## Common mistakes / gotchas
- **Don't check with truthiness** — `if (age)` treats `0` and `""` as "not passed". Use `!== undefined`, or use `??`:
  ```ts
  const finalAge = age ?? 18;
  ```
- `function f(a?: string, b: string)` ❌ — "A required parameter cannot follow an optional parameter."
- You can't have both: `x?: number = 5` ❌ — a default already makes it optional.
- Passing `null` does **not** trigger the default — only `undefined` (or leaving it out) does.
- When there are many optional params, use a single **options object** instead: `createUser({ username, email })` — much easier to read than `createUser("ravi", undefined, "r@x.com")`.

## My doubts / to revisit
- [ ] Options-object pattern with destructuring and defaults: `function f({ a = 1, b }: Opts) {}`
- [ ] `??` vs `||` — practice with 0, "", false
