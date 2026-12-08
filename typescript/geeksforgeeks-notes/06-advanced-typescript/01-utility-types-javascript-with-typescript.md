# Utility Types — JavaScript vs TypeScript

> Companion to [01-utility-types.md](01-utility-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Utility types exist **only at compile time** — they produce no JavaScript at all. So the JS side below shows the runtime code a JS developer writes for the same job, and the bug it still allows.

| Utility | JavaScript way (runtime) | TypeScript way (compile time) |
|---|---|---|
| `Partial<T>` | pass a "changes" object and spread it | `Partial<User>` — only real fields allowed |
| `Required<T>` | check for missing fields by hand | `Required<User>` — `?` removed |
| `Readonly<T>` | `Object.freeze` (shallow, silent in sloppy mode) | `Readonly<User>` — assignment is a compile error |
| `Pick` / `Omit` | destructuring / rest `{ password, ...rest }` | `Pick<User, "id">`, `Omit<User, "password">` |
| `Record<K, V>` | plain object or `Map` | `Record<Role, string[]>` — every key required |
| `Exclude` / `Extract` / `NonNullable` | `array.filter(...)` on values | filter **union members** |
| `ReturnType` / `Parameters` / `Awaited` | read the function and remember | derived from the function's type |

## 1. One source of truth

**JavaScript** — each "variant" of a user is just written again (or described in a comment)
```js
// user:        { id, name, email, password, nickname? }
// public user: { id, name, email }          <- copy of the comment above
const asha = { id: 1, name: "Asha", email: "asha@example.com", password: "x" };
const publicAsha = { id: asha.id, name: asha.name, email: asha.email };
console.log(Object.keys(publicAsha)); // [ 'id', 'name', 'email' ]
```

**TypeScript**
```ts
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  nickname?: string;
}
type PublicUser = Omit<User, "password">;   // derived — updates when User changes

const asha: User = { id: 1, name: "Asha", email: "asha@example.com", password: "x" };
const publicAsha: PublicUser = { id: asha.id, name: asha.name, email: asha.email };
console.log(Object.keys(publicAsha)); // [ 'id', 'name', 'email' ]
```

**What changed:** the variant is computed from `User`, so adding a field to `User` flows into every derived type — no copy to forget.

## 2. `Partial<T>` — update with only some fields

**JavaScript**
```js
function updateUser(user, changes) {
  return { ...user, ...changes };
}
const asha = { id: 1, name: "Asha", email: "asha@example.com" };
const renamed = updateUser(asha, { nmae: "Asha K" });   // typo — silently added as a new key
console.log(renamed.name);                              // Asha  (not updated!)
```

**TypeScript**
```ts
interface User { id: number; name: string; email: string }

function updateUser(user: User, changes: Partial<User>): User {
  return { ...user, ...changes };
}
const asha: User = { id: 1, name: "Asha", email: "asha@example.com" };
const renamed = updateUser(asha, { name: "Asha K" });
// updateUser(asha, { nmae: "Asha K" });   // ❌ Object literal may only specify known properties, and 'nmae' does not exist in type 'Partial<User>'.
// updateUser(asha, { id: "1" });          // ❌ Type 'string' is not assignable to type 'number'.
console.log(renamed.name);                 // Asha K
```

**What changed:** `Partial<User>` makes every field optional but still only allows real fields with the right types.

## 3. `Required<T>` — every field must be present

**JavaScript** — you check at runtime
```js
function saveProfile(p) {
  for (const key of ["name", "nickname"]) {
    if (p[key] === undefined) throw new Error(`missing ${key}`);
  }
  return "saved";
}
try {
  saveProfile({ name: "Ravi" });
} catch (e) {
  console.log(e.message);       // missing nickname
}
```

**TypeScript**
```ts
interface Profile { name: string; nickname?: string }

function saveProfile(p: Required<Profile>): string {
  return `saved ${p.nickname.toUpperCase()}`;   // no undefined check needed
}
// saveProfile({ name: "Ravi" });              // ❌ Argument of type '{ name: string; }' is not assignable to parameter of type 'Required<Profile>'.
console.log(saveProfile({ name: "Ravi", nickname: "rv" }));   // saved RV
```

**What changed:** the `?` is removed at the type level, so the missing field is caught before running and no runtime check is needed.

## 4. `Readonly<T>` vs `Object.freeze`

**JavaScript** — `Object.freeze` is real runtime protection, but **shallow** and **silent** outside strict mode
```js
const settings = Object.freeze({ name: "Asha", theme: { mode: "dark" } });
settings.name = "Ravi";            // ignored silently (sloppy mode)
settings.theme.mode = "light";     // allowed — freeze is shallow!
console.log(settings.name, settings.theme.mode);   // Asha light

function deepFreeze(obj) {
  for (const value of Object.values(obj)) {
    if (typeof value === "object" && value !== null) deepFreeze(value);
  }
  return Object.freeze(obj);
}
const locked = deepFreeze({ theme: { mode: "dark" } });
locked.theme.mode = "light";       // ignored silently
console.log(locked.theme.mode);    // dark
```

**TypeScript**
```ts
interface Settings { name: string; theme: { mode: string } }

const settings: Readonly<Settings> = { name: "Asha", theme: { mode: "dark" } };
// settings.name = "Ravi";        // ❌ Cannot assign to 'name' because it is a read-only property.
settings.theme.mode = "light";    // ✅ compiles — Readonly is shallow too
console.log(settings.name, settings.theme.mode);   // Asha light

// need runtime protection as well? combine both
const frozen: Readonly<Settings> = Object.freeze({ name: "Ravi", theme: { mode: "dark" } });
console.log(Object.isFrozen(frozen));   // true
```

**What changed:** TS stops the assignment at compile time but does **nothing at runtime**; `Object.freeze` does the runtime part. Both are shallow — deep needs recursion (see the recursive types note).

## 5. `Pick` / `Omit` vs destructuring

**JavaScript** — rest destructuring drops a key at runtime, but nothing reminds you to do it
```js
const asha = { id: 1, name: "Asha", email: "asha@example.com", password: "secret" };

const { password, ...publicAsha } = asha;          // Omit
const { id, name } = asha;                         // Pick
const preview = { id, name };

function sendToClient(user) { return JSON.stringify(user); }
console.log(sendToClient(publicAsha));  // {"id":1,"name":"Asha","email":"asha@example.com"}
console.log(sendToClient(asha));        // leaks "password":"secret" — nobody stops this
console.log(preview);                   // { id: 1, name: 'Asha' }
```

**TypeScript**
```ts
interface User { id: number; name: string; email: string; password: string }
type PublicUser = Omit<User, "password">;
type UserPreview = Pick<User, "id" | "name">;

const asha: User = { id: 1, name: "Asha", email: "asha@example.com", password: "secret" };
const { password, ...publicAsha } = asha;          // inferred as Omit<User, "password"> shape

function sendToClient(user: PublicUser): string { return JSON.stringify(user); }
console.log(sendToClient(publicAsha));  // {"id":1,"name":"Asha","email":"asha@example.com"}
// console.log(publicAsha.password);    // ❌ Property 'password' does not exist on type '{ id: number; name: string; email: string; }'.
// const p: UserPreview = { id: 1 };    // ❌ Property 'name' is missing in type '{ id: number; }' but required in type 'UserPreview'.
const preview: UserPreview = { id: 1, name: "Asha" };
console.log(preview);                   // { id: 1, name: 'Asha' }
```

**What changed:** the runtime code (destructuring) is the same; TS adds named shapes so a missing field or a leftover `password` read is caught. Note: `sendToClient(asha)` still compiles in TS (extra properties are allowed on a variable) — `Omit` describes a shape, it doesn't strip keys.

## 6. `Record<K, V>` vs plain object / `Map`

**JavaScript**
```js
const permissions = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  // viewer forgotten
};
const role = "viewer";
console.log(permissions[role]);          // undefined
try {
  permissions[role].includes("read");
} catch (e) {
  console.log(e.constructor.name);       // TypeError
}

const perms = new Map([["admin", ["read"]]]);   // Map: any key, checked only at runtime
console.log(perms.get("editor"));        // undefined
```

**TypeScript**
```ts
type Role = "admin" | "editor" | "viewer";

const permissions: Record<Role, string[]> = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};
// const missing: Record<Role, string[]> = { admin: [] };   // ❌ Type '{ admin: never[]; }' is missing the following properties from type 'Record<Role, string[]>': editor, viewer
// permissions.guest;                                       // ❌ Property 'guest' does not exist on type 'Record<Role, string[]>'.
const role: Role = "viewer";
console.log(permissions[role].includes("read"));   // true
```

**What changed:** `Record` with a union of keys forces **every** key to be present and rejects unknown ones.

## 7. `Exclude` / `Extract` / `NonNullable` vs `filter`

**JavaScript** — you filter actual values at runtime
```js
const statuses = ["draft", "published", "archived", null];
const live = statuses.filter((s) => s !== "archived" && s !== null);
const sure = statuses.filter((s) => s != null);
console.log(live);   // [ 'draft', 'published' ]
console.log(sure);   // [ 'draft', 'published', 'archived' ]
let current = "archived";     // nothing says "archived" isn't a live status
console.log(live.includes(current));   // false — only found when checked
```

**TypeScript** — you filter the members of a **union type**
```ts
type Status = "draft" | "published" | "archived" | null;
type LiveStatus = Exclude<Status, "archived" | null>;   // "draft" | "published"
type OnlyArchived = Extract<Status, "archived">;        // "archived"
type SureStatus = NonNullable<Status>;                  // "draft" | "published" | "archived"

let current: LiveStatus = "draft";
// current = "archived";        // ❌ Type '"archived"' is not assignable to type 'LiveStatus'.
const a: OnlyArchived = "archived";
const s: SureStatus = "published";
// const n: SureStatus = null;  // ❌ Type 'null' is not assignable to type 'SureStatus'.
console.log(current, a, s);     // draft archived published
```

**What changed:** JS filters values while running; TS filters the **set of allowed values** before running.

## 8. `Parameters` / `ReturnType` / `Awaited` / `InstanceType`

**JavaScript** — the shape of a function's input/output lives only in your head (or JSDoc)
```js
function createOrder(item, qty, express = false) {
  return { item, qty, express, createdAt: new Date() };
}
const args = ["pen", "3"];                   // qty should be a number
const order = createOrder(...args);
console.log(order.qty * 2);                  // 6 — "3" coerced, works by luck
console.log(order.qty + 1);                  // 31 — string concatenation bug

class Cart { constructor(owner) { this.owner = owner; this.items = []; } }
console.log(new Cart("Ravi").owner);         // Ravi
```

**TypeScript**
```ts
function createOrder(item: string, qty: number, express = false) {
  return { item, qty, express, createdAt: new Date() };
}
type OrderArgs = Parameters<typeof createOrder>;   // [item: string, qty: number, express?: boolean]
type Order = ReturnType<typeof createOrder>;       // { item: string; qty: number; express: boolean; createdAt: Date }

const args: OrderArgs = ["pen", 3];
// const bad: OrderArgs = ["pen", "3"];            // ❌ Type 'string' is not assignable to type 'number'.
const order: Order = createOrder(...args);
console.log(order.qty + 1);                        // 4

async function loadName(): Promise<string> { return "Asha"; }
type Loaded = Awaited<ReturnType<typeof loadName>>;   // string

class Cart { items: string[] = []; constructor(public owner: string) {} }
type CartArgs = ConstructorParameters<typeof Cart>;   // [owner: string]
type CartInstance = InstanceType<typeof Cart>;        // Cart
const cart: CartInstance = new Cart(...(["Ravi"] as CartArgs));
const loaded: Loaded = "Ravi";
console.log(cart.owner, loaded);                      // Ravi Ravi
// type Wrong = ReturnType<createOrder>;              // ❌ 'createOrder' refers to a value, but is being used as a type here. Did you mean 'typeof createOrder'?
```

**What changed:** types are **pulled out of** existing functions and classes, so they stay correct when the function changes. Remember `typeof fn` — utilities take types, not values.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| update some fields | spread a changes object (typos slip in) | `Partial<T>` |
| all fields present | runtime `if (x === undefined)` | `Required<T>` |
| can't be changed | `Object.freeze` (shallow, runtime) | `Readonly<T>` (shallow, compile time) — use both if needed |
| subset of fields | `const { a, b } = obj` / `{ x, ...rest }` | `Pick<T, K>` / `Omit<T, K>` |
| fixed keys, same value type | plain object / `Map` | `Record<K, V>` |
| remove some options | `array.filter` on values | `Exclude` / `Extract` / `NonNullable` on unions |
| a function's arg / return shape | read the code | `Parameters<typeof f>` / `ReturnType<typeof f>` |
