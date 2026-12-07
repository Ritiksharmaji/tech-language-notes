# TypeScript Exercises — Practice Questions and Solutions

**Source:** https://www.geeksforgeeks.org/typescript/typescript-exercise/
**Date studied:** 2026-12-07

## Key points
- The GfG exercise page is a practice set that walks through the **whole tutorial**: basics → functions → classes/OOP → generics → modules/config → advanced types.
- The exercises below are **my own** (not copied from GfG). They practise the same topic areas, one section per notes folder.
- Each section goes **easy → hard**. Labels: 🟢 easy · 🟡 medium · 🔴 hard.
- How to practise:
  1. Read the task and try it in the [TS Playground](https://www.typescriptlang.org/play) or a local `.ts` file with `strict: true`.
  2. Only then open **Solution**.
  3. Tick the exercise in [Progress](#progress) at the bottom.
- Every solution was type-checked with `tsc --strict` (TypeScript 5).

---

## 1. Basics → [`../01-basics/`](../01-basics/)

### Exercise 1 — Typed profile 🟢
Declare variables for a student profile with **explicit annotations**: full name, age, whether they're enrolled, a list of hobbies, a home location as a `[latitude, longitude]` pair, and a nickname that may be missing (`null`) for now.

<details><summary>Solution</summary>

```ts
const fullName: string = "Asha Rao";
const age: number = 21;
const isEnrolled: boolean = true;
const hobbies: string[] = ["chess", "cycling"];
const home: [number, number] = [28.61, 77.21]; // tuple: exactly 2 numbers
let nickname: string | null = null;            // union with null = "maybe missing"
nickname = "Ash";
```

Key idea: arrays use `T[]`, fixed-length pairs use a **tuple**, and "maybe empty" is a union with `null`.

</details>

### Exercise 2 — Narrowing a union 🟢
Write `describe(value)` that accepts a `string`, `number` or `boolean` and returns:
- string → `"text of length N"`
- number → `"even number"` / `"odd number"`
- boolean → `"yes"` / `"no"`

```ts
function describe(value: string | number | boolean): string
```

<details><summary>Solution</summary>

```ts
function describe(value: string | number | boolean): string {
  if (typeof value === "string") return `text of length ${value.length}`;
  if (typeof value === "number") return value % 2 === 0 ? "even number" : "odd number";
  return value ? "yes" : "no"; // only boolean is left here
}

describe("hello"); // "text of length 5"
describe(7);       // "odd number"
describe(false);   // "no"
```

Key idea: each `typeof` check **narrows** the union, so the last branch is known to be `boolean`.

</details>

### Exercise 3 — Type alias with optional and readonly fields 🟢
Create a `Book` type with a **read-only** `isbn`, a `title`, an `author` and an **optional** `year`. Write `formatBook(book)` that returns `"Title by Author (year)"`, using `"n.d."` when there's no year.

<details><summary>Solution</summary>

```ts
type Book = {
  readonly isbn: string;
  title: string;
  author: string;
  year?: number;
};

function formatBook(book: Book): string {
  const year = book.year ?? "n.d.";
  return `${book.title} by ${book.author} (${year})`;
}

const b: Book = { isbn: "978-1", title: "Clean Code", author: "R. Martin" };
formatBook(b); // "Clean Code by R. Martin (n.d.)"
// b.isbn = "x"; // ❌ Cannot assign to 'isbn' because it is a read-only property
```

Key idea: `year?` means `number | undefined`, so handle the missing case (here with `??`).

</details>

### Exercise 4 — Literal types + exhaustive check 🟡
Model a grid move. `Direction` can only be `"up" | "down" | "left" | "right"`. Write `move(pos, dir)` that returns a **new** position (don't mutate). Make the compiler complain if someone later adds a new direction and forgets to handle it.

```ts
type Point = { x: number; y: number };
function move(pos: Point, dir: Direction): Point
```

<details><summary>Solution</summary>

```ts
type Direction = "up" | "down" | "left" | "right";
type Point = { x: number; y: number };

function move(pos: Point, dir: Direction): Point {
  switch (dir) {
    case "up":    return { ...pos, y: pos.y - 1 };
    case "down":  return { ...pos, y: pos.y + 1 };
    case "left":  return { ...pos, x: pos.x - 1 };
    case "right": return { ...pos, x: pos.x + 1 };
    default: {
      const unreachable: never = dir; // ❌ errors if a Direction case is missing
      throw new Error(`Unknown direction: ${unreachable}`);
    }
  }
}

move({ x: 0, y: 0 }, "right"); // { x: 1, y: 0 }
```

Key idea: after all cases are handled `dir` is `never`; a new, unhandled literal makes the `never` assignment fail.

</details>

### Exercise 5 — Safely handle `unknown` 🟡
Write `toNumber(input: unknown): number | null`. Accept finite numbers as they are and numeric strings like `" 42 "`; return `null` for everything else (empty strings, `NaN`, objects, `Infinity`…). Don't use `any`.

<details><summary>Solution</summary>

```ts
function toNumber(input: unknown): number | null {
  if (typeof input === "number") {
    return Number.isFinite(input) ? input : null;
  }
  if (typeof input === "string" && input.trim() !== "") {
    const n = Number(input);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

toNumber(" 42 "); // 42
toNumber("abc");  // null
toNumber({});     // null
```

Key idea: `unknown` forces you to **narrow before use** — unlike `any`, which would let bugs through silently.

</details>

---

## 2. Functions → [`../02-functions/`](../02-functions/)

### Exercise 6 — Function type with a call signature 🟢
Create a type `MathOp` for something that is **callable** as `(a: number, b: number) => number` **and** also has a `symbol: string` property. Write `makeOp(symbol, fn)` and `show(op, a, b)` that prints e.g. `"2 + 3 = 5"`.

<details><summary>Solution</summary>

```ts
type MathOp = {
  (a: number, b: number): number; // call signature
  symbol: string;                 // extra property
};

function makeOp(symbol: string, fn: (a: number, b: number) => number): MathOp {
  return Object.assign(fn, { symbol });
}

const add = makeOp("+", (a, b) => a + b);
const mul = makeOp("×", (a, b) => a * b);

function show(op: MathOp, a: number, b: number): string {
  return `${a} ${op.symbol} ${b} = ${op(a, b)}`;
}

show(add, 2, 3); // "2 + 3 = 5"
show(mul, 4, 5); // "4 × 5 = 20"
```

Key idea: an arrow type can't describe properties, but an object type with a **call signature** can.

</details>

### Exercise 7 — Optional and default parameters 🟢
Write `buildUrl(path, base?, query?)`:
- `base` defaults to `"https://api.example.com"`
- `query` is an optional object of string key/values turned into `?a=1&b=2`
- avoid double slashes between `base` and `path`

<details><summary>Solution</summary>

```ts
function buildUrl(
  path: string,
  base: string = "https://api.example.com",
  query?: Record<string, string>,
): string {
  const url = `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  if (!query) return url;
  const qs = new URLSearchParams(query).toString();
  return qs ? `${url}?${qs}` : url;
}

buildUrl("/users");                              // "https://api.example.com/users"
buildUrl("users", undefined, { page: "2" });     // "...api.example.com/users?page=2"
buildUrl("items", "http://localhost:3000/");     // "http://localhost:3000/items"
```

Key idea: passing `undefined` triggers the **default**; optional params (`?`) must be narrowed before use.

</details>

### Exercise 8 — Rest parameters 🟡
Write `stats(...nums)` returning `{ min, max, avg }`, or `null` when called with no numbers. Then call it with an existing array.

```ts
function stats(...nums: number[]): { min: number; max: number; avg: number } | null
```

<details><summary>Solution</summary>

```ts
function stats(...nums: number[]): { min: number; max: number; avg: number } | null {
  if (nums.length === 0) return null;
  const sum = nums.reduce((total, n) => total + n, 0);
  return { min: Math.min(...nums), max: Math.max(...nums), avg: sum / nums.length };
}

stats(4, 8, 15);        // { min: 4, max: 15, avg: 9 }
stats();                // null
const marks = [70, 85, 92];
stats(...marks);        // spread an existing array into the rest param
```

Key idea: the rest parameter is a real `number[]`; spread (`...arr`) is its mirror image at the call site.

</details>

### Exercise 9 — Overloads where the return type follows the input 🟡
Write `reverse(value)`:
- given a `string` → returns the reversed `string`
- given an array `T[]` → returns a **new** reversed `T[]` (don't mutate the original)

Callers should get the precise return type, not `string | T[]`.

<details><summary>Solution</summary>

```ts
function reverse(value: string): string;
function reverse<T>(value: readonly T[]): T[];
function reverse<T>(value: string | readonly T[]): string | T[] {
  if (typeof value === "string") return [...value].reverse().join("");
  return [...value].reverse();
}

const s = reverse("abc");      // s: string   → "cba"
const n = reverse([1, 2, 3]);  // n: number[] → [3, 2, 1]
```

Key idea: overloads let the **return type depend on the argument type**; the implementation signature stays hidden.

</details>

### Exercise 10 — Async/await with error handling 🔴
You have a fake "database" of users. Write:
1. `getUser(id)` — waits 100 ms, resolves with the user or **rejects** if not found.
2. `getNames(ids)` — fetches all users **in parallel** and returns their names, using `"unknown"` for any that failed (one failure must not break the rest).

<details><summary>Solution</summary>

```ts
type User = { id: number; name: string };

const users: User[] = [
  { id: 1, name: "Asha" },
  { id: 2, name: "Ravi" },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getUser(id: number): Promise<User> {
  await delay(100);
  const user = users.find((u) => u.id === id);
  if (!user) throw new Error(`User ${id} not found`); // becomes a rejection
  return user;
}

async function getNames(ids: number[]): Promise<string[]> {
  const results = await Promise.allSettled(ids.map((id) => getUser(id)));
  return results.map((r) => (r.status === "fulfilled" ? r.value.name : "unknown"));
}

getNames([1, 3, 2]).then(console.log); // ["Asha", "unknown", "Ravi"]
```

Key idea: `throw` inside an `async` function = rejected promise; `Promise.allSettled` runs in parallel without failing fast.

</details>

---

## 3. Classes and OOP → [`../03-classes-and-oop/`](../03-classes-and-oop/)

### Exercise 11 — Encapsulated bank account 🟢
Create `BankAccount` with:
- an auto-generated, **read-only** `id`
- a `public readonly owner` set through a **parameter property**
- a **private** balance exposed only through a getter
- `deposit(amount)` and `withdraw(amount)` that throw on invalid amounts or insufficient funds

<details><summary>Solution</summary>

```ts
class BankAccount {
  private static nextId = 1;
  readonly id: number;
  private _balance: number;

  constructor(public readonly owner: string, openingBalance = 0) {
    this.id = BankAccount.nextId++;
    this._balance = openingBalance;
  }

  get balance(): number {
    return this._balance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this._balance += amount;
  }

  withdraw(amount: number): void {
    if (amount <= 0) throw new Error("Withdrawal must be positive");
    if (amount > this._balance) throw new Error("Insufficient funds");
    this._balance -= amount;
  }
}

const acc = new BankAccount("Asha", 500);
acc.deposit(200);
acc.withdraw(100);
acc.balance;           // 600
// acc._balance = 1e9; // ❌ Property '_balance' is private
// acc.balance = 0;    // ❌ Cannot assign — getter only
```

Key idea: `private` + a getter with no setter makes a value **readable but not writable** from outside.

</details>

### Exercise 12 — Getters and setters with validation 🟢
Create `Temperature` that stores Celsius internally. Expose `celsius` and `fahrenheit` as **get/set** accessors. Setting a value below absolute zero (−273.15 °C) must throw.

<details><summary>Solution</summary>

```ts
class Temperature {
  private c = 0;

  get celsius(): number {
    return this.c;
  }
  set celsius(value: number) {
    if (value < -273.15) throw new RangeError("Below absolute zero");
    this.c = value;
  }

  get fahrenheit(): number {
    return (this.c * 9) / 5 + 32;
  }
  set fahrenheit(value: number) {
    this.celsius = ((value - 32) * 5) / 9; // reuse the validation
  }
}

const t = new Temperature();
t.fahrenheit = 212;
t.celsius;            // 100
// t.celsius = -300;  // throws RangeError
```

Key idea: accessors look like plain properties to callers but let you **validate and convert** on every read/write.

</details>

### Exercise 13 — Implementing an interface 🟡
Define an interface `Shape` with a `readonly name` and an `area()` method. Implement it with `Circle` and `Rectangle`, then write `largest(shapes)` that returns the shape with the biggest area (or `undefined` for an empty list).

<details><summary>Solution</summary>

```ts
interface Shape {
  readonly name: string;
  area(): number;
}

class Circle implements Shape {
  readonly name = "circle";
  constructor(private radius: number) {}
  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle implements Shape {
  readonly name = "rectangle";
  constructor(private width: number, private height: number) {}
  area(): number {
    return this.width * this.height;
  }
}

function largest(shapes: Shape[]): Shape | undefined {
  return shapes.reduce<Shape | undefined>(
    (best, s) => (best === undefined || s.area() > best.area() ? s : best),
    undefined,
  );
}

largest([new Circle(1), new Rectangle(2, 3)])?.name; // "rectangle"
```

Key idea: code that depends on the **interface** (`Shape[]`) works with any class that `implements` it.

</details>

### Exercise 14 — Abstract class with protected members 🔴
Create an **abstract** `Employee` with a `protected` `name`, an abstract `monthlyPay()` and a concrete `payslip()` that uses it. Implement `SalariedEmployee` (annual salary / 12) and `Contractor` (hourly rate × hours). Make sure `new Employee(...)` is a compile error.

<details><summary>Solution</summary>

```ts
abstract class Employee {
  constructor(protected readonly name: string) {}

  abstract monthlyPay(): number;

  payslip(): string {
    return `${this.name}: ₹${this.monthlyPay().toFixed(2)}`;
  }
}

class SalariedEmployee extends Employee {
  constructor(name: string, private annualSalary: number) {
    super(name);
  }
  monthlyPay(): number {
    return this.annualSalary / 12;
  }
}

class Contractor extends Employee {
  constructor(name: string, private hourlyRate: number, private hours: number) {
    super(name);
  }
  monthlyPay(): number {
    return this.hourlyRate * this.hours;
  }
  override payslip(): string {
    return `${super.payslip()} (${this.hours}h)`; // subclass can still read `name`
  }
}

const staff: Employee[] = [new SalariedEmployee("Asha", 1_200_000), new Contractor("Ravi", 800, 60)];
staff.map((e) => e.payslip());
// new Employee("x"); // ❌ Cannot create an instance of an abstract class
```

Key idea: an abstract class shares **real code** (`payslip`) while forcing subclasses to fill in the abstract parts.

</details>

---

## 4. Generics and Type Safety → [`../04-generics-and-type-safety/`](../04-generics-and-type-safety/)

### Exercise 15 — Your first generic function 🟢
Write `last(items)` that returns the last element of any array (or `undefined` if empty) and **keeps the element type**.

```ts
function last<T>(items: readonly T[]): T | undefined
```

<details><summary>Solution</summary>

```ts
function last<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1];
}

const n = last([1, 2, 3]);        // n: number | undefined
const s = last(["a", "b"]);       // s: string | undefined
const e = last<boolean>([]);      // e: boolean | undefined → undefined
```

Key idea: `T` is inferred from the argument, so the return type follows whatever array you pass.

</details>

### Exercise 16 — Generic constraint 🟢
Write `longest(a, b)` that returns whichever argument has the bigger `length`. It must work for strings, arrays, or any object with a numeric `length`, and **return the same type** it was given.

<details><summary>Solution</summary>

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest("apple", "fig");        // "apple"
longest([1, 2], [1, 2, 3]);     // [1, 2, 3]
// longest(10, 20);             // ❌ number has no 'length'
```

Key idea: `extends { length: number }` lets you **use** `.length` inside, while still returning the exact `T`.

</details>

### Exercise 17 — `keyof` constraint 🟡
Write `pluck(items, key)` that extracts one property from every object in an array. Using a key that doesn't exist must be a compile error, and the result type must match the property's type.

<details><summary>Solution</summary>

```ts
function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const products = [
  { id: 1, name: "Pen", price: 20 },
  { id: 2, name: "Book", price: 250 },
];

const names = pluck(products, "name");   // string[]
const prices = pluck(products, "price"); // number[]
// pluck(products, "colour");            // ❌ not assignable to "id" | "name" | "price"
```

Key idea: `K extends keyof T` limits keys to real ones and `T[K]` (indexed access) gives the matching value type.

</details>

### Exercise 18 — Generic class 🟡
Build a `Stack<T>` with `push`, `pop`, `peek`, a `size` getter and `isEmpty()`. `pop`/`peek` should return `T | undefined`. Show that a `Stack<number>` rejects strings.

<details><summary>Solution</summary>

```ts
class Stack<T> {
  private items: T[] = [];

  push(...values: T[]): this {
    this.items.push(...values);
    return this; // allows chaining
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
  get size(): number {
    return this.items.length;
  }
  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

const stack = new Stack<number>().push(1, 2, 3);
stack.pop();      // 3
stack.size;       // 2
// stack.push("4"); // ❌ string is not assignable to number
```

Key idea: the type parameter is fixed **per instance**, so every method of that instance agrees on `T`.

</details>

### Exercise 19 — Type guards vs type assertions 🔴
You receive JSON text from an API. Write a **type guard** `isUser(value): value is User` and a function `parseUsers(json)` that returns only the valid users. Explain why `JSON.parse(json) as User[]` is not enough.

```ts
type User = { id: number; email: string; admin?: boolean };
```

<details><summary>Solution</summary>

```ts
type User = { id: number; email: string; admin?: boolean };

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>; // assertion only to read fields
  return (
    typeof v.id === "number" &&
    typeof v.email === "string" &&
    (v.admin === undefined || typeof v.admin === "boolean")
  );
}

function parseUsers(json: string): User[] {
  const data: unknown = JSON.parse(json);
  return Array.isArray(data) ? data.filter(isUser) : [];
}

parseUsers('[{"id":1,"email":"a@x.com"},{"id":"2"}]'); // [{ id: 1, email: "a@x.com" }]

// const bad = JSON.parse(json) as User[]; // compiles, but checks NOTHING at runtime
```

Key idea: `as` just **tells** the compiler a type; a type guard **proves** it at runtime, so narrowing is safe.

</details>

---

## 5. Modules and Configuration → [`../05-modules-and-configuration/`](../05-modules-and-configuration/)

### Exercise 20 — Named vs default exports 🟢
Create a module `geometry.ts` that has **named** exports `PI_2` and `circleArea`, plus a **default** export class `Vector`. In `app.ts`, import all three (rename one named import while you're at it).

<details><summary>Solution</summary>

```ts
// file: geometry.ts
export const PI_2 = Math.PI * 2;

export function circleArea(radius: number): number {
  return Math.PI * radius ** 2;
}

export default class Vector {
  constructor(public x: number, public y: number) {}
  length(): number {
    return Math.hypot(this.x, this.y);
  }
}
```

```ts
// file: app.ts
import Vector, { circleArea as area, PI_2 } from "./geometry";

const v = new Vector(3, 4);
console.log(v.length(), area(2), PI_2);
```

Key idea: one **default** per module (any name on import), any number of **named** exports (exact name, or `as` to rename).

</details>

### Exercise 21 — Barrel file and type-only imports 🟡
Split a tiny user feature into files:
- `models.ts` — exports a `type Account`
- `account-service.ts` — exports `createAccount()`
- `accounts.ts` — a **barrel** that re-exports both

The consumer should import everything from the barrel, and import `Account` as **type-only**.

<details><summary>Solution</summary>

```ts
// file: models.ts
export type Account = { id: string; email: string; createdAt: Date };
```

```ts
// file: account-service.ts
import type { Account } from "./models";

export function createAccount(email: string): Account {
  return { id: Math.random().toString(36).slice(2), email, createdAt: new Date() };
}
```

```ts
// file: accounts.ts
export type { Account } from "./models";
export { createAccount } from "./account-service";
```

```ts
// file: consumer.ts
import { createAccount, type Account } from "./accounts";

const acc: Account = createAccount("asha@example.com");
console.log(acc.id);
```

Key idea: a barrel gives one import path; `import type` / `export type` are **erased** from the JS output.

</details>

### Exercise 22 — Write a `tsconfig.json` 🟡
Write a config for a Node project where:
- source is in `src/`, compiled output goes to `dist/`
- all strict checks are on, plus "index access may be undefined"
- target ES2022, modern Node ESM module handling
- emit `.d.ts` files and source maps
- test files (`*.test.ts`) are **not** compiled into `dist`

<details><summary>Solution</summary>

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "declaration": true,
    "sourceMap": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "src/**/*.test.ts"]
}
```

Key idea: `rootDir`/`outDir` mirror the folder structure; `include`/`exclude` decide which files are compiled at all.

</details>

### Exercise 23 — Testable module + Jest test 🔴
Write and export `slugify(title)` (lowercase, trim, spaces/symbols → single `-`, no leading/trailing `-`). Then write a Jest test file with at least three cases, including an edge case.

<details><summary>Solution</summary>

```ts
// file: slugify.ts
export function slugify(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // any run of non-alphanumerics → one dash
    .replace(/^-+|-+$/g, "");    // strip dashes at the ends
}
```

```ts
// file: slugify.test.ts
import { slugify } from "./slugify";

describe("slugify", () => {
  test("lowercases and joins words with dashes", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  test("collapses symbols and extra spaces", () => {
    expect(slugify("  TS  &  Jest!! ")).toBe("ts-jest");
  });

  test("returns empty string when nothing is left", () => {
    expect(slugify("!!!")).toBe("");
  });
});
```

Key idea: keep logic in **pure, exported** functions so tests can import them; run with `ts-jest` (or Babel) and `@types/jest`.

</details>

---

## 6. Advanced TypeScript → [`../06-advanced-typescript/`](../06-advanced-typescript/)

### Exercise 24 — Utility types 🟢
Given a `Product` interface, derive (without retyping fields):
- `ProductCard` — only `name` and `price`
- `ProductPatch` — every field except `id`, all optional
- `FrozenProduct` — all fields read-only

Then write `updateProduct(product, patch)` that returns a new product.

<details><summary>Solution</summary>

```ts
interface Product {
  id: number;
  name: string;
  price: number;
  tags: string[];
}

type ProductCard = Pick<Product, "name" | "price">;
type ProductPatch = Partial<Omit<Product, "id">>;
type FrozenProduct = Readonly<Product>;

function updateProduct(product: Product, patch: ProductPatch): Product {
  return { ...product, ...patch };
}

const pen: Product = { id: 1, name: "Pen", price: 20, tags: [] };
updateProduct(pen, { price: 25 });     // ✅
// updateProduct(pen, { id: 9 });      // ❌ 'id' does not exist in ProductPatch
const card: ProductCard = { name: "Pen", price: 20 };
const frozen: FrozenProduct = pen;
// frozen.price = 0;                   // ❌ read-only
```

Key idea: utility types **derive** new types from one source of truth, so a change to `Product` flows everywhere.

</details>

### Exercise 25 — Conditional types with `infer` 🟡
Write these type helpers:
- `ElementOf<T>` — element type if `T` is an array, otherwise `T` itself
- `Unwrap<T>` — the resolved value if `T` is a `Promise`, otherwise `T`
- `ReturnOf<F>` — the return type of a function type (don't use the built-in `ReturnType`)

<details><summary>Solution</summary>

```ts
type ElementOf<T> = T extends readonly (infer U)[] ? U : T;
type Unwrap<T> = T extends Promise<infer V> ? V : T;
type ReturnOf<F> = F extends (...args: any[]) => infer R ? R : never;

type A = ElementOf<string[]>;              // string
type B = ElementOf<number>;                // number
type C = Unwrap<Promise<{ ok: boolean }>>; // { ok: boolean }
type D = ReturnOf<() => Date>;             // Date

// quick compile-time checks
const a: A = "x";
const b: B = 1;
const c: C = { ok: true };
const d: D = new Date();
```

Key idea: `T extends X ? Y : Z` picks a type; `infer` **captures** a piece of the matched type to use in the result.

</details>

### Exercise 26 — Mapped types with key remapping 🟡
Write:
- `Nullable<T>` — every property can also be `null`
- `Getters<T>` — for each property `name` create a method `getName(): T["name"]`

Use them on `type Settings = { theme: string; fontSize: number }`.

<details><summary>Solution</summary>

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null };

type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type Settings = { theme: string; fontSize: number };

const draft: Nullable<Settings> = { theme: null, fontSize: 14 };

const settingsApi: Getters<Settings> = {
  getTheme: () => "dark",
  getFontSize: () => 14,
};
```

Key idea: `[K in keyof T]` loops over keys; `as` **renames** each key (here with a template literal).

</details>

### Exercise 27 — Template literal types 🟡
1. Type `CssSize` that accepts strings like `"12px"`, `"1.5rem"` or `"50%"` only.
2. Type `HandlerName<E>` that turns `"click" | "keydown"` into `"onClick" | "onKeydown"`.
3. Write `on(event, handler)` where `event` must be one of `` `${Entity}:${Action}` `` for `Entity = "user" | "order"` and `Action = "created" | "deleted"`.

<details><summary>Solution</summary>

```ts
type CssSize = `${number}${"px" | "rem" | "%"}`;

type HandlerName<E extends string> = `on${Capitalize<E>}`;

type Entity = "user" | "order";
type Action = "created" | "deleted";
type AppEvent = `${Entity}:${Action}`; // 4 combinations

function on(event: AppEvent, handler: (event: AppEvent) => void): void {
  handler(event);
}

const width: CssSize = "1.5rem";
// const bad: CssSize = "12pt";     // ❌
const h: HandlerName<"click" | "keydown"> = "onKeydown";
on("order:created", (e) => console.log(e));
// on("order:updated", () => {});   // ❌ not a valid AppEvent
```

Key idea: template literal types build string unions; unions inside them expand to **every combination**.

</details>

### Exercise 28 — Recursive types 🔴
1. Define a `Json` type that describes any valid JSON value.
2. Define `DeepReadonly<T>` that makes nested objects and arrays read-only all the way down.
3. Given a folder tree type, write `countFiles(node)` that counts all files recursively.

<details><summary>Solution</summary>

```ts
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

type DeepReadonly<T> = T extends (...args: any[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type FileNode = { kind: "file"; name: string; size: number };
type FolderNode = { kind: "folder"; name: string; children: TreeNode[] };
type TreeNode = FileNode | FolderNode;

function countFiles(node: TreeNode): number {
  if (node.kind === "file") return 1;
  return node.children.reduce((sum, child) => sum + countFiles(child), 0);
}

const config: Json = { name: "app", ports: [80, 443], debug: false, extra: null };

const state: DeepReadonly<{ user: { tags: string[] } }> = { user: { tags: ["a"] } };
// state.user.tags.push("b"); // ❌ push does not exist on readonly string[]

countFiles({
  kind: "folder",
  name: "src",
  children: [
    { kind: "file", name: "a.ts", size: 10 },
    { kind: "folder", name: "lib", children: [{ kind: "file", name: "b.ts", size: 5 }] },
  ],
}); // 2
```

Key idea: a type may **refer to itself**; pair it with a discriminant (`kind`) and a recursive function to walk it.

</details>

### Exercise 29 — Method decorator (TS 5 standard decorators) 🔴
Write a method decorator `@logCalls` that logs the method name and arguments before the call and the return value after it. Keep the original method's types (no `any`). Apply it to a small `Calculator` class.

<details><summary>Solution</summary>

```ts
function logCalls<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): Return {
    console.log(`→ ${name}(${args.map((a) => JSON.stringify(a)).join(", ")})`);
    const result = target.call(this, ...args);
    console.log(`← ${name} = ${JSON.stringify(result)}`);
    return result;
  };
}

class Calculator {
  @logCalls
  add(a: number, b: number): number {
    return a + b;
  }
}

new Calculator().add(2, 3);
// → add(2, 3)
// ← add = 5
```

Key idea: a TS 5 method decorator receives the method + a `context` and **returns a replacement** that wraps the original.

</details>

---

## Common mistakes / gotchas
- Reaching for `any` to "make it compile" — almost every exercise above has an `unknown`/generic/narrowing answer instead.
- Mutating inputs (`arr.reverse()`, `sort()`) when a task says "return a new …" — copy first with `[...arr]`.
- Using `as` to silence errors on external data (Ex 19) — it doesn't check anything at runtime.
- Forgetting that the overload implementation signature is not callable (Ex 9).
- Standard (TS 5) decorators ≠ old `experimentalDecorators`; the signatures are different, so check which one a tutorial uses.

## My doubts / to revisit
- [ ] Redo Ex 25–28 without looking, then compare with the built-ins (`ReturnType`, `Awaited`)
- [ ] Set up `ts-jest` for real and run Ex 23

## Progress

**Basics**
- [ ] 1. Typed profile
- [ ] 2. Narrowing a union
- [ ] 3. Type alias with optional and readonly fields
- [ ] 4. Literal types + exhaustive check
- [ ] 5. Safely handle `unknown`

**Functions**
- [ ] 6. Function type with a call signature
- [ ] 7. Optional and default parameters
- [ ] 8. Rest parameters
- [ ] 9. Overloads where the return type follows the input
- [ ] 10. Async/await with error handling

**Classes & OOP**
- [ ] 11. Encapsulated bank account
- [ ] 12. Getters and setters with validation
- [ ] 13. Implementing an interface
- [ ] 14. Abstract class with protected members

**Generics & type safety**
- [ ] 15. Your first generic function
- [ ] 16. Generic constraint
- [ ] 17. `keyof` constraint
- [ ] 18. Generic class
- [ ] 19. Type guards vs type assertions

**Modules & configuration**
- [ ] 20. Named vs default exports
- [ ] 21. Barrel file and type-only imports
- [ ] 22. Write a `tsconfig.json`
- [ ] 23. Testable module + Jest test

**Advanced**
- [ ] 24. Utility types
- [ ] 25. Conditional types with `infer`
- [ ] 26. Mapped types with key remapping
- [ ] 27. Template literal types
- [ ] 28. Recursive types
- [ ] 29. Method decorator (TS 5 standard decorators)
