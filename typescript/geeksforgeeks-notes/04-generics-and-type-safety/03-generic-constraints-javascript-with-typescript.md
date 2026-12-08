# Generic Constraints — JavaScript vs TypeScript

> Companion to [03-generic-constraints.md](03-generic-constraints.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

A constraint says "`T` can be anything, **as long as** it has these members". JavaScript has no such thing — a JS function just uses the property and finds out at runtime whether it was there, or checks by hand first.

| Constraint (TypeScript) | JavaScript stand-in (runtime) |
|---|---|
| `T extends { name: string }` | `typeof who.name === "string"` |
| `K extends keyof T` | `key in obj` |
| `T extends HasGear` (interface) | `typeof x.gearCount === "function"` (duck typing) |
| `T extends string \| number` | `typeof x === "string" \|\| typeof x === "number"` |
| `T extends A & B` | check both |
| JSDoc `@template {Named} T` | editor-only version of the constraint |

| | JavaScript | TypeScript |
|---|---|---|
| When a missing property is found | at runtime (`undefined` or a crash) | at compile time |
| Cost | the check runs every call | zero — erased after compiling |
| Data from outside (JSON, API) | the runtime check protects you | constraint can't help — still need a runtime check |

## 1. Constraint on a shape

**JavaScript**
```js
function greet(who) {
  return `Hello, ${who.name}`;
}
console.log(greet({ name: "Asha" }));            // Hello, Asha
console.log(greet({ name: "Ravi", age: 30 }));   // Hello, Ravi
console.log(greet({ age: 30 }));                 // Hello, undefined — no error

function greetChecked(who) {
  if (typeof who !== "object" || who === null || typeof who.name !== "string") {
    throw new TypeError("who.name must be a string");
  }
  return `Hello, ${who.name}`;
}
try {
  greetChecked({ age: 30 });
} catch (e) {
  console.log(e.message);                        // who.name must be a string
}
```

**TypeScript**
```ts
interface Named {
  name: string;
}
function greet<T extends Named>(who: T): string {
  return `Hello, ${who.name}`;      // ✅ allowed because T has name
}
console.log(greet({ name: "Asha" }));            // Hello, Asha
console.log(greet({ name: "Ravi", age: 30 }));   // Hello, Ravi — extra props are fine (structural)
// greet({ age: 30 });                           // ❌ Object literal may only specify known properties, and 'age' does not exist in type 'Named'

function noConstraint<T>(x: T) {
  // return x.name;                 // ❌ Property 'name' does not exist on type 'T'
  return x;
}
```

**What changed:** the hand-written `typeof who.name` check becomes `T extends Named` — checked before running, and no code left behind.

## 2. Why a constraint and not just `(who: Named)`? — keeping the full type

**JavaScript** — no types, so nothing can be "lost"; the object is returned as-is
```js
function withName(who) {
  return who;
}
const r = withName({ name: "Ravi", city: "Pune" });
console.log(r.city);               // Pune
```

**TypeScript**
```ts
interface Named {
  name: string;
}
function withName<T extends Named>(who: T): T {
  return who;                       // returns the FULL type, not just Named
}
const r = withName({ name: "Ravi", city: "Pune" });
console.log(r.city);                // Pune — still known

function plainNamed(who: Named): Named {
  return who;
}
const r2 = plainNamed({ name: "Ravi" });
// r2.city;                         // ❌ Property 'city' does not exist on type 'Named'
```

**What changed:** at runtime both versions return the same object. In TS a plain `Named` parameter narrows the *type* to `Named`; `T extends Named` keeps the caller's full type.

## 3. `keyof` constraint — safe property lookup

**JavaScript**
```js
function getProp(obj, key) {
  return obj[key];
}
const team = { name: "Cricket", players: 11 };
console.log(getProp(team, "players"));   // 11
console.log(getProp(team, "coach"));     // undefined — typo-like keys pass silently

function getPropChecked(obj, key) {
  if (!(key in obj)) throw new RangeError(`no property "${key}"`);
  return obj[key];
}
try {
  getPropChecked(team, "coach");
} catch (e) {
  console.log(e.message);                // no property "coach"
}
```

**TypeScript**
```ts
interface Team {
  name: string;
  players: number;
}
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const team: Team = { name: "Cricket", players: 11 };
const count = getProp(team, "players");   // number
const label = getProp(team, "name");      // string
// getProp(team, "coach");                // ❌ Argument of type '"coach"' is not assignable to parameter of type 'keyof Team'
console.log(count, label);                // 11 Cricket
```

**What changed:** `K extends keyof T` replaces the `key in obj` check, and `T[K]` gives the exact type of that property instead of "whatever".

## 4. Interface + class as a constraint

**JavaScript** — `instanceof` only accepts the class; a duck-typing check accepts any object with the method
```js
class Cricket {
  constructor(players) {
    this.players = players;
  }
  gearCount() {
    return this.players * 2;
  }
}
function describeGear(sport) {
  if (typeof sport?.gearCount !== "function") throw new TypeError("needs gearCount()");
  return `Gear needed: ${sport.gearCount()}`;
}
const plain = { gearCount: () => 4 };
console.log(describeGear(new Cricket(11)));   // Gear needed: 22
console.log(describeGear(plain));             // Gear needed: 4
console.log(plain instanceof Cricket);        // false
```

**TypeScript**
```ts
interface HasGear {
  gearCount(): number;
}
class Cricket implements HasGear {
  constructor(private players: number) {}
  gearCount(): number {
    return this.players * 2;
  }
}
function describeGear<T extends HasGear>(sport: T): string {
  return `Gear needed: ${sport.gearCount()}`;
}
console.log(describeGear(new Cricket(11)));   // Gear needed: 22
console.log(describeGear({ gearCount: () => 4 }));  // Gear needed: 4 — same shape is enough
// describeGear({});                          // ❌ Argument of type '{}' is not assignable to parameter of type 'HasGear'
```

**What changed:** TS constraints are **structural**, like the JS duck-typing check — not like `instanceof`. The class and the plain object both pass.

## 5. Union constraints and multiple constraints

**JavaScript**
```js
function toId(raw) {
  return `id-${raw}`;
}
console.log(toId(7), toId("x9"), toId(true));   // id-7 id-x9 id-true

function latest(items) {
  return [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
}
console.log(latest([
  { name: "Asha", createdAt: new Date("2026-01-01") },
  { name: "Ravi", createdAt: new Date("2026-06-01") },
]).name);                                       // Ravi
try {
  latest([{ name: "Asha" }, { name: "Ravi" }]); // no createdAt
} catch (e) {
  console.log(e.message);  // Cannot read properties of undefined (reading 'getTime')
}
```

**TypeScript**
```ts
function toId<T extends string | number>(raw: T): string {
  return `id-${raw}`;
}
console.log(toId(7), toId("x9"));               // id-7 id-x9
// toId(true);                                  // ❌ Argument of type 'boolean' is not assignable to parameter of type 'string | number'

interface Named {
  name: string;
}
interface Timestamped {
  createdAt: Date;
}
function latest<T extends Named & Timestamped>(items: T[]): T | undefined {
  return [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
}
const newest = latest([
  { name: "Asha", createdAt: new Date("2026-01-01") },
  { name: "Ravi", createdAt: new Date("2026-06-01") },
]);
console.log(newest?.name);                      // Ravi
// latest([{ name: "Asha" }]);                  // ❌ Type '{ name: string; }' is not assignable to type 'Named & Timestamped'
```

**What changed:** `string | number` and `Named & Timestamped` replace `typeof` checks and "hope it has `createdAt`".

## 6. One type parameter constrained by another

**JavaScript**
```js
function assignDefaults(obj, defaults) {
  return { ...defaults, ...obj };
}
console.log(assignDefaults({ theme: "dark" }, { theme: "light" }));  // { theme: 'dark' }
console.log(assignDefaults({ theme: "dark" }, { them: "light" }));   // { them: 'light', theme: 'dark' } — typo kept
```

**TypeScript**
```ts
function assignDefaults<T extends object, D extends Partial<T>>(obj: T, defaults: D): T & D {
  return { ...defaults, ...obj };
}
const settings = assignDefaults({ theme: "dark" }, { theme: "light" });
console.log(settings.theme);                    // dark
// assignDefaults({ theme: "dark" }, { theme: 1 });  // ❌ Type 'number' is not assignable to type 'string'
```

**What changed:** `D extends Partial<T>` ties the defaults to the object's own keys and types — a check JS would need a loop over the keys to do.

## 7. Constraints are compile-time only — JSDoc is the closest JS equivalent

**JavaScript** — `@template {Named} T` gives the editor (or `tsc --checkJs`) a constraint; at runtime nothing is checked
```js
// @ts-check
/** @typedef {{ name: string }} Named */
/**
 * @template {Named} T
 * @param {T} who
 * @returns {T}
 */
function withName(who) {
  return who;
}
console.log(withName({ name: "Asha", city: "Pune" }).city);   // Pune
```

**TypeScript** — the constraint is erased, so data from outside still needs a real check
```ts
interface Named {
  name: string;
}
function greet<T extends Named>(who: T): string {
  return `Hello, ${who.name}`;
}
const fromApi: unknown = JSON.parse('{"age":30}');
// greet(fromApi);                  // ❌ Argument of type 'unknown' is not assignable to parameter of type 'Named'
if (typeof fromApi === "object" && fromApi !== null && "name" in fromApi && typeof fromApi.name === "string") {
  console.log(greet({ name: fromApi.name }));
} else {
  console.log("no name");          // no name
}
```

**What changed:** the constraint protects your own calls at compile time; for values from JSON or an API you write the same runtime check as in JS (a **type guard** — see [04-type-assertions-javascript-with-typescript.md](04-type-assertions-javascript-with-typescript.md)).

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| "must have `name`" | `typeof who.name === "string"` check | `T extends Named` |
| return the caller's full object | just return it | `<T extends Named>(who: T): T` |
| only valid keys | `key in obj` check | `K extends keyof T`, returns `T[K]` |
| "has this method" | duck typing (`typeof x.m === "function"`) | `T extends HasGear` (structural) |
| string or number only | `typeof` checks | `T extends string \| number` |
| two requirements | check both | `T extends A & B` |
| defaults matching the object | loop over keys | `D extends Partial<T>` |
| constraints without a compiler | JSDoc `@template {Named} T` | — |
| data from outside | runtime check | runtime check (type guard) — constraints are erased |
