# Utility Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-utility-types/
**Date studied:** 2026-12-07

## Key points
- Utility types are **generic types built into TypeScript** (no import needed) that take an existing type and produce a new one.
- Why use them: avoid copy-pasting near-identical interfaces — derive the variant (`Partial<User>`, `Omit<User, "password">`) from **one source of truth**. If `User` changes, every derived type updates automatically.
- They're all written with mapped and conditional types under the hood (my addition — see the next two notes), so you could write them yourself.
- Two families:
  - **Object-shape tools** work on properties: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`.
  - **Union tools** work on union members: `Exclude`, `Extract`, `NonNullable`.
  - **Function / class tools** pull types out of functions and classes: `ReturnType`, `Parameters`, `InstanceType`, `Awaited`, … (my addition beyond the article's `Parameters`).

### Object-shape utilities
| Utility | What it does | Example result |
|---|---|---|
| `Partial<T>` | every property optional | `{ name?: string; age?: number }` |
| `Required<T>` | every property required (removes `?`) | `{ name: string; age: number }` |
| `Readonly<T>` | every property `readonly` (top level only) | `{ readonly name: string; … }` |
| `Pick<T, K>` | keep only keys `K` | `Pick<User, "id" \| "name">` |
| `Omit<T, K>` | drop keys `K` | `Omit<User, "password">` |
| `Record<K, V>` | object with keys `K`, all values `V` | `Record<"a" \| "b", number>` → `{ a: number; b: number }` |

### Union utilities (my addition: `Extract`, `NonNullable`)
| Utility | What it does | Example |
|---|---|---|
| `Exclude<U, X>` | remove members of `U` assignable to `X` | `Exclude<"a" \| "b" \| "c", "a">` → `"b" \| "c"` |
| `Extract<U, X>` | keep only members of `U` assignable to `X` | `Extract<string \| number, number>` → `number` |
| `NonNullable<T>` | remove `null` and `undefined` | `NonNullable<string \| null>` → `string` |

### Function / class / promise utilities (my addition, except `Parameters`)
| Utility | What it does | Example |
|---|---|---|
| `Parameters<F>` | parameter types as a tuple | `(a: string, b: number) => void` → `[a: string, b: number]` |
| `ReturnType<F>` | return type of a function type | `() => boolean` → `boolean` |
| `ConstructorParameters<C>` | constructor params as a tuple | `ConstructorParameters<typeof Date>` |
| `InstanceType<C>` | type of `new C()` | `InstanceType<typeof Map>` |
| `Awaited<T>` | unwrap a `Promise` (recursively) | `Awaited<Promise<Promise<number>>>` → `number` |
| `ThisParameterType<F>` / `OmitThisParameter<F>` | read / remove a declared `this` param | rarely needed |

### String utilities (my addition — covered more in the template literal note)
| Utility | Example |
|---|---|
| `Uppercase<S>` / `Lowercase<S>` | `Uppercase<"hi">` → `"HI"` |
| `Capitalize<S>` / `Uncapitalize<S>` | `Capitalize<"name">` → `"Name"` |

- `ReturnType` / `Parameters` take a **type**, not a value — use `typeof fn` when you have a function value.

## Example
```ts
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  nickname?: string;
}

// --- object-shape utilities ---
type UserUpdate = Partial<User>;               // every field optional
type CompleteUser = Required<User>;            // nickname becomes required
type PublicUser = Omit<User, "password">;      // safe to send to the client
type UserPreview = Pick<User, "id" | "name">;  // small card view

function updateUser(user: User, changes: UserUpdate): User {
  return { ...user, ...changes };
}

const asha: User = { id: 1, name: "Asha", email: "asha@example.com", password: "x" };
const renamed = updateUser(asha, { name: "Asha K" });   // only pass what changed

const frozen: Readonly<User> = asha;
// frozen.name = "Ravi";        // ❌ Cannot assign to 'name' because it is a read-only property

const preview: UserPreview = { id: 2, name: "Ravi" };
const publicAsha: PublicUser = { id: 1, name: "Asha", email: "asha@example.com" };

// Record: same value type for a fixed set of keys
type Role = "admin" | "editor" | "viewer";
const permissions: Record<Role, string[]> = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};
// const missing: Record<Role, string[]> = { admin: [] };  // ❌ Properties 'editor', 'viewer' are missing

// --- union utilities ---
type Status = "draft" | "published" | "archived" | null;
type LiveStatus = Exclude<Status, "archived" | null>;    // "draft" | "published"
type OnlyArchived = Extract<Status, "archived">;         // "archived"
type SureStatus = NonNullable<Status>;                   // "draft" | "published" | "archived"

const s1: LiveStatus = "draft";
// const s2: LiveStatus = "archived";  // ❌ not assignable

// --- function / class / promise utilities ---
function createOrder(item: string, qty: number, express = false) {
  return { item, qty, express, createdAt: new Date() };
}

type OrderArgs = Parameters<typeof createOrder>;   // [item: string, qty: number, express?: boolean]
type Order = ReturnType<typeof createOrder>;       // { item: string; qty: number; express: boolean; createdAt: Date }

const args: OrderArgs = ["pen", 3];
const order: Order = createOrder(...args);

async function loadUser(): Promise<PublicUser> {
  return publicAsha;
}
type Loaded = Awaited<ReturnType<typeof loadUser>>;  // PublicUser

class Cart {
  constructor(public owner: string) {}
  items: string[] = [];
}
type CartArgs = ConstructorParameters<typeof Cart>;  // [owner: string]
type CartInstance = InstanceType<typeof Cart>;       // Cart

const cartArgs: CartArgs = ["Ravi"];
const cart: CartInstance = new Cart(...cartArgs);

// --- combining utilities ---
// "id is required, everything else optional"
type PatchUser = Pick<User, "id"> & Partial<Omit<User, "id">>;
const patch: PatchUser = { id: 1, email: "new@example.com" };

console.log(renamed, frozen, preview, permissions, s1, order, cart, patch);
```

## Common mistakes / gotchas
- `Readonly<T>` and `Partial<T>` are **shallow** — nested objects stay mutable / required. For deep versions you need a recursive mapped type (see `05-recursive-types.md`).
- `Readonly` is compile-time only — the object can still be changed at runtime. Use `Object.freeze` if you need runtime protection.
- `Exclude` / `Extract` work on **union members**, `Omit` / `Pick` work on **object keys** — mixing them up is the classic mistake (`Exclude<User, "password">` does nothing useful).
- `Omit<T, K>` doesn't check that `K` actually exists in `T` (typo `Omit<User, "pasword">` compiles), while `Pick<T, K>` does. (my addition)
- `ReturnType<createOrder>` ❌ — needs a type, so write `ReturnType<typeof createOrder>`.
- `Omit` on a union type is not distributive — `Omit<A | B, "x">` only keeps keys common to both. (my addition)
- Don't stack five utilities into one unreadable line — give the intermediate types names.

## My doubts / to revisit
- [ ] Write my own `MyPartial`, `MyPick`, `MyOmit` using mapped types to really understand them
- [ ] A distributive `Omit` that works on discriminated unions
