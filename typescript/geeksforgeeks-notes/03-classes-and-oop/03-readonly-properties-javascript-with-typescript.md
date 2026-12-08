# Readonly Properties — JavaScript vs TypeScript

> Companion to [03-readonly-properties.md](03-readonly-properties.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has no `readonly` keyword, but it **can** lock values at runtime (`Object.defineProperty`, getters, `Object.freeze`). TypeScript's `readonly` is the opposite: checked by the compiler, **gone** at runtime.

| | JavaScript | TypeScript |
|---|---|---|
| Read-only class property | `Object.defineProperty(this, "id", { value })` or a getter-only `#field` | `readonly id: number` |
| From a constructor parameter | ❌ assign by hand | `constructor(public readonly id: number)` |
| Read-only object | `Object.freeze(obj)` | `readonly` in an interface, `Readonly<T>` |
| Read-only array | `Object.freeze([...])` | `readonly T[]`, `ReadonlyArray<T>` |
| Deep read-only | hand-written deep freeze | `as const` |
| Enforced | at runtime — throws `TypeError` in strict mode, **silently ignored** in sloppy scripts | at compile time only |

> The JS blocks start with `"use strict";` so the failed writes throw. ES modules and class bodies are always strict; a plain `<script>` / CommonJS file is not.

## 1. Read-only class property

**JavaScript**
```js
"use strict";
class Order {
  constructor(id) {
    Object.defineProperty(this, "id", { value: id, enumerable: true });   // writable: false by default
    this.status = "pending";
  }

  ship() {
    this.status = "shipped";
  }
}

const o = new Order(101);
o.ship();
console.log(o.id, o.status);   // 101 shipped
try {
  o.id = 5;
} catch (e) {
  console.log(e.message);      // Cannot assign to read only property 'id' of object '#<Order>'
}
```

**TypeScript**
```ts
class Order {
  readonly id: number;
  readonly createdAt = new Date();   // set in the declaration
  status = "pending";

  constructor(id: number) {
    this.id = id;                    // ✅ allowed in the constructor
  }

  ship(): void {
    this.status = "shipped";
    // this.id = 99;                 // ❌ Cannot assign to 'id' because it is a read-only property.
  }
}

const o = new Order(101);
o.ship();
console.log(o.id, o.status);   // 101 shipped
// o.id = 5;                   // ❌ Cannot assign to 'id' because it is a read-only property.

(o as { id: number }).id = 5;  // compiles — and nothing stops it at runtime
console.log(o.id);             // 5
```

**What changed:** one keyword instead of `defineProperty`. But `readonly` is erased: the compiled `id` is a normal writable property, so any code that gets past the type checker can still change it.

## 2. Parameter property shortcut

**JavaScript** — a `#field` plus a getter gives a read-only public property
```js
"use strict";
class Product {
  #name;
  #price;

  constructor(name, price) {
    this.#name = name;
    this.#price = price;
  }

  get name() {
    return this.#name;
  }

  label() {
    return `${this.#name} - ₹${this.#price}`;
  }
}

const pen = new Product("Pen", 20);
console.log(pen.name, pen.label());   // Pen Pen - ₹20
try {
  pen.name = "Pencil";
} catch (e) {
  console.log(e.message);   // Cannot set property name of #<Product> which has only a getter
}
```

**TypeScript**
```ts
class Product {
  constructor(public readonly name: string, private readonly price: number) {}

  label(): string {
    return `${this.name} - ₹${this.price}`;
  }
}

const pen = new Product("Pen", 20);
console.log(pen.name, pen.label());   // Pen Pen - ₹20
// pen.name = "Pencil";               // ❌ Cannot assign to 'name' because it is a read-only property.
```

**What changed:** `public readonly name` declares, assigns and locks the property in one parameter. Visibility (`public` / `private`) and `readonly` combine freely.

## 3. Read-only objects: interface, `Readonly<T>`, `Object.freeze`

**JavaScript**
```js
"use strict";
const p = Object.freeze({ x: 10, y: 20 });
try {
  p.x = 5;
} catch (e) {
  console.log(e.message);           // Cannot assign to read only property 'x' of object '#<Object>'
}
console.log(p.x, Object.isFrozen(p));   // 10 true
```

**TypeScript**
```ts
interface Point {
  readonly x: number;
  readonly y: number;
}
const p: Point = { x: 10, y: 20 };
// p.x = 5;                          // ❌ Cannot assign to 'x' because it is a read-only property.

interface User { name: string; age: number }
const asha: Readonly<User> = { name: "Asha", age: 21 };
// asha.age = 22;                    // ❌ Cannot assign to 'age' because it is a read-only property.

const ravi = Object.freeze({ name: "Ravi", age: 25 });   // type: Readonly<{ name: string; age: number }>
// ravi.age = 26;                    // ❌ Cannot assign to 'age' because it is a read-only property.

console.log(p.x, asha.age, ravi.age);   // 10 21 25
```

**What changed:** `readonly` in a type marks fields one by one; `Readonly<T>` marks them all. TS also understands `Object.freeze` — its return type is `Readonly<...>`, so you get the runtime lock **and** the compile-time check.

## 4. Read-only arrays

**JavaScript**
```js
"use strict";
const scores = Object.freeze([90, 85, 70]);
console.log(scores.map((s) => s + 5));   // [ 95, 90, 75 ]
try {
  scores.push(100);
} catch (e) {
  console.log(e.message);                // Cannot add property 3, object is not extensible
}
```

**TypeScript**
```ts
const scores: readonly number[] = [90, 85, 70];
const names: ReadonlyArray<string> = ["Asha", "Ravi"];
console.log(scores.map((s) => s + 5));   // [ 95, 90, 75 ]
// scores.push(100);                     // ❌ Property 'push' does not exist on type 'readonly number[]'.
// names[0] = "X";                       // ❌ Index signature in type 'readonly string[]' only permits reading.
```

**What changed:** the readonly array type simply has no `push` / `pop` / `splice` and no index assignment. Non-mutating methods (`map`, `filter`, `slice`) still work.

## 5. Readonly is shallow

**JavaScript** — `Object.freeze` and `defineProperty` are shallow too
```js
"use strict";
class Team {
  constructor(members) {
    Object.defineProperty(this, "members", { value: members, enumerable: true });
  }
}

const t = new Team(["Asha"]);
t.members.push("Ravi");        // the array itself is not locked
console.log(t.members);        // [ 'Asha', 'Ravi' ]
try {
  t.members = [];
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
```

**TypeScript**
```ts
class Team {
  constructor(readonly members: string[]) {}
}
const t = new Team(["Asha"]);
t.members.push("Ravi");        // ✅ only the reference is readonly
console.log(t.members);        // [ 'Asha', 'Ravi' ]
// t.members = [];             // ❌ Cannot assign to 'members' because it is a read-only property.

class LockedTeam {
  constructor(readonly members: readonly string[]) {}   // lock the contents too
}
const lt = new LockedTeam(["Asha"]);
// lt.members.push("Ravi");    // ❌ Property 'push' does not exist on type 'readonly string[]'.
console.log(lt.members);       // [ 'Asha' ]
```

**What changed:** same rule in both — only the property is locked, not what it points to. In TS, make the **type** readonly as well (`readonly string[]`).

## 6. Deep read-only: `as const` vs deep freeze

**JavaScript**
```js
"use strict";
function deepFreeze(obj) {
  for (const value of Object.values(obj)) {
    if (typeof value === "object" && value !== null) deepFreeze(value);
  }
  return Object.freeze(obj);
}

const settings = deepFreeze({ theme: "dark", sizes: [12, 14] });
try {
  settings.sizes.push(16);
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
console.log(settings.sizes);         // [ 12, 14 ]
```

**TypeScript**
```ts
const settings = { theme: "dark", sizes: [12, 14] } as const;
// settings.theme = "light";         // ❌ Cannot assign to 'theme' because it is a read-only property.
// settings.sizes.push(16);          // ❌ Property 'push' does not exist on type 'readonly [12, 14]'.

const theme: "dark" = settings.theme;   // literal type is kept, not widened to string
console.log(theme, settings.sizes);     // dark [ 12, 14 ]
```

**What changed:** `as const` makes the whole literal deeply readonly **and** keeps literal types — but only in the type system. At runtime `settings` is an ordinary mutable object; use `Object.freeze` / a deep freeze if other JS code might write to it.

## 7. Gotcha: mutable aliases

**JavaScript** — a frozen object stays frozen, whatever variable you use
```js
"use strict";
const pt = Object.freeze({ x: 1, y: 2 });
const alias = pt;
try {
  alias.x = 100;
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
console.log(pt.x);                   // 1 — the lock lives on the object
```

**TypeScript** — `readonly` lives on the **type**, so a differently typed alias can write
```ts
interface Point { readonly x: number; readonly y: number }
const pt: Point = { x: 1, y: 2 };
const mutable: { x: number; y: number } = pt;   // compiles!
mutable.x = 100;
console.log(pt.x);                    // 100

const list: readonly number[] = [1, 2];
// const arr: number[] = list;        // ❌ The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'number[]'.
```

**What changed:** for objects, TS lets a readonly type be assigned to a mutable one, so the protection can leak. Readonly **arrays** are stricter. `Object.freeze` has no such hole.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Lock a class property | `Object.defineProperty(..., { value })` / getter-only | `readonly id` |
| Lock it from a parameter | assign + `defineProperty` | `constructor(readonly id: number)` |
| Lock a whole object | `Object.freeze(obj)` | `Readonly<T>` (or `Object.freeze` — typed as `Readonly`) |
| Lock an array | `Object.freeze(arr)` | `readonly T[]` |
| Deep lock | deep-freeze helper | `as const` (types only) |
| Block rebinding a variable | `const` | `const` |
| Works at runtime? | ✅ (throws in strict mode) | ❌ erased — compile-time only |
