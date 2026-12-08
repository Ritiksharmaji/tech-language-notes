# Optional & Default Parameters — JavaScript vs TypeScript

> Companion to [03-optional-and-default-parameters.md](03-optional-and-default-parameters.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

In JavaScript **every** parameter is optional — a missing argument is simply `undefined`. TypeScript flips that: every parameter is **required** unless you mark it.

| | JavaScript | TypeScript |
|---|---|---|
| Missing argument | becomes `undefined`, no error | `Expected 2 arguments, but got 1.` |
| Extra argument | silently ignored | `Expected 1 arguments, but got 2.` |
| Optional parameter | every param, implicitly | `x?: T` → type `T \| undefined` inside |
| Default parameter | `x = 1` (ES2015) | same syntax, type inferred from the default |
| Forgot the `undefined` check | runtime `TypeError` | `'x' is possibly 'undefined'.` |
| `null` passed to a default param | default **not** used | `null` rejected unless the type allows it |

## 1. Required by default

**JavaScript**
```js
function greet(name) {
  return `Hello, ${name}!`;
}
console.log(greet());                // Hello, undefined!
console.log(greet("Asha", "extra")); // Hello, Asha! — extra argument ignored
```

**TypeScript**
```ts
function greet(name: string): string {
  return `Hello, ${name}!`;
}
console.log(greet("Asha"));          // Hello, Asha!
// greet();                          // ❌ Expected 1 arguments, but got 0.
// greet("Asha", "extra");           // ❌ Expected 1 arguments, but got 2.
```

**What changed:** TS checks the argument count, so you must say explicitly which parameters may be left out.

## 2. Optional parameters — `param?: Type`

**JavaScript**
```js
function greet(name, greeting) {
  if (greeting !== undefined) {
    return `${greeting}, ${name}!`;
  }
  return `Hello, ${name}!`;
}
console.log(greet("Asha"));                 // Hello, Asha!
console.log(greet("Asha", "Good morning")); // Good morning, Asha!

function shout(name, greeting) {
  return `${greeting.toUpperCase()}, ${name}`; // forgot the check
}
try {
  shout("Asha");
} catch (e) {
  console.log(e.message);  // Cannot read properties of undefined (reading 'toUpperCase')
}
```

**TypeScript**
```ts
function greet(name: string, greeting?: string): string {
  if (greeting !== undefined) {
    return `${greeting}, ${name}!`;        // greeting: string here
  }
  return `Hello, ${name}!`;
}
console.log(greet("Asha"));                 // Hello, Asha!
console.log(greet("Asha", "Good morning")); // Good morning, Asha!

function shout(name: string, greeting?: string): string {
  // return `${greeting.toUpperCase()}, ${name}`; // ❌ 'greeting' is possibly 'undefined'.
  return `${(greeting ?? "hey").toUpperCase()}, ${name}`;
}
console.log(shout("Asha"));                 // HEY, Asha
```

**What changed:** `?` lets callers skip it, and its type becomes `string | undefined`, so TS forces the check JS lets you forget.

## 3. Several optional parameters

**JavaScript**
```js
function createUser(username, age, email) {
  let info = `User: ${username}`;
  if (age !== undefined) info += `, age ${age}`;
  if (email !== undefined) info += `, email ${email}`;
  return info;
}
console.log(createUser("ravi"));                       // User: ravi
console.log(createUser("ravi", 25));                   // User: ravi, age 25
console.log(createUser("ravi", undefined, "r@x.com")); // User: ravi, email r@x.com
console.log(createUser("ravi", "r@x.com"));            // User: ravi, age r@x.com — email landed in age
```

**TypeScript**
```ts
function createUser(username: string, age?: number, email?: string): string {
  let info = `User: ${username}`;
  if (age !== undefined) info += `, age ${age}`;
  if (email !== undefined) info += `, email ${email}`;
  return info;
}
console.log(createUser("ravi"));                       // User: ravi
console.log(createUser("ravi", 25));                   // User: ravi, age 25
console.log(createUser("ravi", undefined, "r@x.com")); // User: ravi, email r@x.com
// createUser("ravi", "r@x.com");                      // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** skipping a middle parameter still needs `undefined` in both, but TS catches an argument that lands in the wrong slot.

## 4. Default parameters — `param: Type = value`

**JavaScript** — default parameters are plain JS (ES2015)
```js
function makeTitle(text, level = 1, upper = false) {
  const t = upper ? text.toUpperCase() : text;
  return `${"#".repeat(level)} ${t}`;
}
console.log(makeTitle("Intro"));            // # Intro
console.log(makeTitle("Intro", 2, true));   // ## INTRO
console.log(makeTitle("Intro", undefined)); // # Intro — undefined triggers the default
console.log(makeTitle("Intro", null));      //  Intro — null does NOT; "#".repeat(null) is ""
```

**TypeScript**
```ts
function makeTitle(text: string, level: number = 1, upper = false): string {  // upper inferred as boolean
  const t = upper ? text.toUpperCase() : text;   // level and upper are never undefined in here
  return `${"#".repeat(level)} ${t}`;
}
console.log(makeTitle("Intro"));            // # Intro
console.log(makeTitle("Intro", 2, true));   // ## INTRO
console.log(makeTitle("Intro", undefined)); // # Intro
// makeTitle("Intro", null);                // ❌ Argument of type 'null' is not assignable to parameter of type 'number | undefined'.
// makeTitle("Intro", 2, "yes");            // ❌ Argument of type '"yes"' is not assignable to parameter of type 'boolean | undefined'.
```

**What changed:** same syntax and runtime behaviour; TS infers the type from the default and rejects `null` and wrong types.

## 5. Parameter order rules

**JavaScript** — any order is allowed; a default before a required param forces callers to pass `undefined`
```js
function tag(level = 1, text) {
  return `h${level}: ${text}`;
}
console.log(tag(undefined, "Intro")); // h1: Intro
console.log(tag("Intro"));            // hIntro: undefined — wrong slot
```

**TypeScript**
```ts
// function bad(a?: string, b: string) {}     // ❌ A required parameter cannot follow an optional parameter.
// function both(x?: number = 5) {}           // ❌ Parameter cannot have question mark and initializer.
function tag(text: string, level = 1): string { // keep defaults at the end
  return `h${level}: ${text}`;
}
console.log(tag("Intro"));                    // h1: Intro
```

**What changed:** TS forbids optional-before-required and `?` together with a default.

## 6. Truthiness check gotcha — `if (age)` vs `!== undefined` / `??`

**JavaScript**
```js
function describe(name, age) {
  const shown = age || 18;          // 0 is falsy → replaced
  const correct = age ?? 18;        // only null/undefined are replaced
  return `${name}: ${shown} vs ${correct}`;
}
console.log(describe("Asha", 0));   // Asha: 18 vs 0
console.log(describe("Asha"));      // Asha: 18 vs 18
```

**TypeScript**
```ts
function describe(name: string, age?: number): string {
  const shown = age || 18;          // compiles — TS does NOT catch this bug
  const correct = age ?? 18;        // number
  return `${name}: ${shown} vs ${correct}`;
}
console.log(describe("Asha", 0));   // Asha: 18 vs 0
console.log(describe("Asha"));      // Asha: 18 vs 18
```

**What changed:** nothing — `||` treating `0`/`""` as "missing" is a logic bug TS can't see. Use `!== undefined` or `??` in both.

## 7. Options object instead of many optional parameters

**JavaScript**
```js
function createUser({ username, age = 18, email = "none" }) {
  return `${username}, ${age}, ${email}`;
}
console.log(createUser({ username: "ravi", email: "r@x.com" })); // ravi, 18, r@x.com
console.log(createUser({ usrname: "ravi" }));                    // undefined, 18, none — typo not noticed
```

**TypeScript**
```ts
interface UserOptions {
  username: string;
  age?: number;
  email?: string;
}
function createUser({ username, age = 18, email = "none" }: UserOptions): string {
  return `${username}, ${age}, ${email}`;
}
console.log(createUser({ username: "ravi", email: "r@x.com" })); // ravi, 18, r@x.com
// createUser({ usrname: "ravi" });                              // ❌ Object literal may only specify known properties, but 'usrname' does not exist in type 'UserOptions'. Did you mean to write 'username'?
```

**What changed:** the options object reads well in both; TS adds a checked list of allowed keys (and spots typos).

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Missing / extra argument | `undefined` / ignored | compile error |
| Optional param | implicit | `x?: T` → `T \| undefined` inside |
| Using it without a check | runtime `TypeError` | `'x' is possibly 'undefined'.` |
| Default param | `x = 1` | `x: number = 1` or just `x = 1` (inferred) |
| `null` for a default param | default skipped | type error |
| Required after optional | allowed | compile error |
| `age \|\| 18` with `0` | bug | same bug — use `??` |
| Many options | options object | options object + `interface` |
