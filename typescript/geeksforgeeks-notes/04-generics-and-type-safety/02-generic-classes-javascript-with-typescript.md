# Generic Classes — JavaScript vs TypeScript

> Companion to [02-generic-classes.md](02-generic-classes.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has classes but no type parameters. A JS "container" class accepts any value in any instance; a TS generic class fixes one type **per instance** and checks every method call against it.

| | JavaScript | TypeScript |
|---|---|---|
| Class syntax | `class Box { ... }` | `class Box<T> { ... }` |
| One type per instance | ❌ any value can go in | ✅ `Box<number>`, `Box<string>` |
| Wrong item put in a container | ✅ allowed, bug shows up later | ❌ compile error |
| Limit the allowed type | runtime check in the constructor | `class C<T extends number>` |
| Static members | shared by all instances | shared — and can't use `T` |
| Interfaces to implement | ❌ (duck typing) | ✅ `implements Repo<T>` |
| `x instanceof T` | — | ❌ `T` doesn't exist at runtime |
| Closest JS equivalent | JSDoc `@template T` on the class | built-in syntax |

## 1. A basic container

**JavaScript**
```js
class Box {
  constructor(value) {
    this.value = value;
  }
  get() {
    return this.value;
  }
  set(next) {
    this.value = next;
  }
}
const numBox = new Box(10);
numBox.set("twenty");              // allowed — the box doesn't know it holds numbers
console.log(numBox.get() * 2);     // NaN
```

**TypeScript**
```ts
class Box<T> {
  constructor(private value: T) {}
  get(): T {
    return this.value;
  }
  set(next: T): void {
    this.value = next;
  }
}
const numBox = new Box(10);            // Box<number> (inferred)
const strBox = new Box<string>("Asha");
numBox.set(20);
// numBox.set("twenty");               // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
console.log(numBox.get() * 2, strBox.get().toUpperCase());  // 40 ASHA
```

**What changed:** each instance remembers its own `T`, so `set` only accepts that type.

## 2. Inferred vs explicit `T` (and the empty constructor)

**JavaScript**
```js
class List {
  constructor() {
    this.items = [];
  }
  add(item) {
    this.items.push(item);
  }
  first() {
    return this.items[0];
  }
}
const ids = new List();
ids.add(5);
ids.add("x");                      // mixed list, no complaint
console.log(ids.items);            // [ 5, 'x' ]
```

**TypeScript**
```ts
class List<T> {
  private items: T[] = [];
  add(item: T): void {
    this.items.push(item);
  }
  first(): T | undefined {
    return this.items[0];
  }
}
const anything = new List();       // List<unknown> — nothing to infer from
anything.add(5);
anything.add("x");                 // allowed, but...
// anything.first().toFixed(1);    // ❌ Object is of type 'unknown'

const ids = new List<number>();    // give T explicitly
ids.add(5);
// ids.add("x");                   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
console.log(ids.first());          // 5
```

**What changed:** with no constructor argument TS can't infer `T` and falls back to `unknown`; passing `<number>` makes the instance strict.

## 3. Constraint — `T extends number`

**JavaScript** — the only way to limit the type is a runtime check
```js
class Doubler {
  constructor(n) {
    this.n = n;
  }
  double() {
    return this.n * 2;
  }
}
console.log(new Doubler(21).double());      // 42
console.log(new Doubler("21").double());    // 42 — "21" coerced, works by luck
console.log(new Doubler("abc").double());   // NaN

class CheckedDoubler {
  constructor(n) {
    if (typeof n !== "number") throw new TypeError("n must be a number");
    this.n = n;
  }
}
try {
  new CheckedDoubler("21");
} catch (e) {
  console.log(e.message);                   // n must be a number
}
```

**TypeScript**
```ts
class Doubler<T extends number> {
  constructor(private n: T) {}
  double(): number {
    return this.n * 2;
  }
}
console.log(new Doubler(21).double());  // 42
// new Doubler("21");                   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
// new Doubler<string>("21");           // ❌ Type 'string' does not satisfy the constraint 'number'
```

**What changed:** the constraint does the job of the `typeof` check, but before running — and it adds no code to the output.

## 4. Two type parameters

**JavaScript**
```js
class Pair {
  constructor(key, value) {
    this.key = key;
    this.value = value;
  }
  toString() {
    return `${String(this.key)} = ${String(this.value)}`;
  }
}
const score = new Pair("Ravi", 88);
score.value = "eighty-eight";      // allowed
console.log(score.toString());     // Ravi = eighty-eight
```

**TypeScript**
```ts
class Pair<K, V> {
  constructor(public key: K, public value: V) {}
  toString(): string {
    return `${String(this.key)} = ${String(this.value)}`;
  }
}
const score = new Pair("Ravi", 88);    // Pair<string, number>
// score.value = "eighty-eight";       // ❌ Type 'string' is not assignable to type 'number'
score.value = 90;
console.log(score.toString());         // Ravi = 90
```

**What changed:** `K` and `V` are inferred separately from the constructor arguments and stay fixed for that instance.

## 5. Default type parameter

**JavaScript**
```js
class Store {
  constructor() {
    this.items = [];
  }
  add(item) {
    this.items.push(item);
    return this;                   // allows chaining
  }
  all() {
    return this.items;
  }
}
const tags = new Store().add("ts").add("notes").add(42);
console.log(tags.all());           // [ 'ts', 'notes', 42 ]
```

**TypeScript**
```ts
class Store<T = string> {
  private items: T[] = [];
  add(item: T): this {
    this.items.push(item);
    return this;
  }
  all(): readonly T[] {
    return this.items;
  }
}
const tags = new Store().add("ts").add("notes");   // Store<string> (default)
// tags.add(42);                                   // ❌ Argument of type 'number' is not assignable to parameter of type 'string'
const ids = new Store<number>().add(1).add(2);     // still Store<number> after chaining
console.log(tags.all(), ids.all());                // [ 'ts', 'notes' ] [ 1, 2 ]
```

**What changed:** `<T = string>` decides the type when none is given; returning `this` keeps chained calls typed.

## 6. Static members are shared

**JavaScript**
```js
class Tracked {
  static created = 0;
  constructor(data) {
    this.data = data;
    Tracked.created++;
  }
}
new Tracked("a");
new Tracked(1);
console.log(Tracked.created);      // 2 — one counter for the whole class
```

**TypeScript**
```ts
class Tracked<T> {
  static created = 0;
  // static last: T;               // ❌ Static members cannot reference class type parameters
  constructor(public data: T) {
    Tracked.created++;
  }
  static of<U>(data: U): Tracked<U> {   // a generic static METHOD is fine
    return new Tracked(data);
  }
}
new Tracked("a");
Tracked.of(1);
console.log(Tracked.created);      // 2 — one counter for every Tracked<...>
```

**What changed:** statics behave the same at runtime; TS just forbids them from using `T`, since there's one static for every `Tracked<...>`.

## 7. Generic interface + implementing class

**JavaScript** — no interfaces; any object with the right methods "fits" (duck typing)
```js
class MemoryRepo {
  constructor() {
    this.rows = new Map();
  }
  save(item) {
    this.rows.set(item.id, item);
  }
  find(id) {
    return this.rows.get(id);
  }
}
const students = new MemoryRepo();
students.save({ id: 1, name: "Asha" });
students.save({ name: "Ravi" });          // no id — stored under the key undefined
console.log(students.find(1).name);       // Asha
console.log(students.rows.has(undefined)); // true
```

**TypeScript**
```ts
interface Repo<T extends { id: number }> {
  save(item: T): void;
  find(id: number): T | undefined;
}
class MemoryRepo<T extends { id: number }> implements Repo<T> {
  private rows = new Map<number, T>();    // Map<K, V> is a built-in generic class
  save(item: T): void {
    this.rows.set(item.id, item);
  }
  find(id: number): T | undefined {
    return this.rows.get(id);
  }
}
const students = new MemoryRepo<{ id: number; name: string }>();
students.save({ id: 1, name: "Asha" });
// students.save({ name: "Ravi" });       // ❌ Argument of type '{ name: string; }' is not assignable to parameter of type '{ id: number; name: string; }'
console.log(students.find(1)?.name);      // Asha
```

**What changed:** the interface describes the contract and the constraint guarantees every item has an `id`. Both disappear after compiling.

## 8. `T` is erased — pass a runtime check in

**JavaScript** — the runtime way to make a container "typed" is to give it a check function
```js
class CheckedBox {
  constructor(check, value) {
    this.check = check;
    this.set(value);
  }
  set(next) {
    if (!this.check(next)) throw new TypeError(`bad value: ${next}`);
    this.value = next;
  }
}
const nb = new CheckedBox((v) => typeof v === "number", 1);
try {
  nb.set("two");
} catch (e) {
  console.log(e.message);          // bad value: two
}
```

**TypeScript**
```ts
class Box<T> {
  constructor(public value: T) {}
  // isT(x: unknown) { return x instanceof T; }   // ❌ 'T' only refers to a type, but is being used as a value here
}

class CheckedBox<T> {
  constructor(private check: (v: unknown) => v is T, private value: T) {}
  set(next: unknown): void {
    if (!this.check(next)) throw new TypeError(`bad value: ${String(next)}`);
    this.value = next;                  // narrowed to T by the check
  }
  get(): T {
    return this.value;
  }
}
const isNumber = (v: unknown): v is number => typeof v === "number";
const nb = new CheckedBox(isNumber, 1); // CheckedBox<number>
nb.set(2);
console.log(nb.get());                  // 2
```

**What changed:** `T` gives compile-time checks only. When values come from outside, you still need real JS (`typeof`, `instanceof`) — TS can use a type-predicate function to connect that check to `T`.

## 9. Closest JS equivalent — JSDoc `@template` on a class

**JavaScript** — VS Code / `tsc --checkJs` read these comments; Node ignores them
```js
// @ts-check
/** @template T */
class Box {
  /** @param {T} value */
  constructor(value) {
    this.value = value;
  }
  /** @returns {T} */
  get() {
    return this.value;
  }
}
const box = new Box(10);           // editor shows: Box<number>
console.log(box.get());            // 10
```

**TypeScript**
```ts
class Box<T> {
  constructor(public value: T) {}
  get(): T {
    return this.value;
  }
}
const box = new Box(10);           // Box<number>
console.log(box.get());            // 10
```

**What changed:** the same class; TS writes the type parameter as syntax and always checks it.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| container class | `class Box` (holds anything) | `class Box<T>` |
| fix the type per instance | — | `new Box<number>()` or inferred from the constructor |
| only numbers allowed | `typeof n !== "number"` → throw | `class C<T extends number>` |
| key/value class | plain fields | `class Pair<K, V>` |
| fallback type | — | `class Store<T = string>` |
| shared counter | `static created = 0` | same — but statics can't use `T` |
| contract to implement | duck typing | `interface Repo<T>` + `implements` |
| check the type at runtime | check function / `instanceof` | same — `T` is erased |
| generics without a compiler | JSDoc `@template T` | — |
