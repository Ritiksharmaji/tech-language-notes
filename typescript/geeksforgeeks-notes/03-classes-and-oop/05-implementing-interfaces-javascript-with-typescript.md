# Implementing Interfaces — JavaScript vs TypeScript

> Companion to [05-implementing-interfaces.md](05-implementing-interfaces.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has **no interfaces**. It relies on *duck typing* ("if it has an `area()` method, treat it as a shape") and runtime checks. TypeScript writes the contract down as an `interface` and checks it at compile time — then erases it.

| | JavaScript | TypeScript |
|---|---|---|
| Describe a contract | comments / JSDoc | `interface Shape { area(): number }` |
| Check a class follows it | runtime check (`typeof obj.area === "function"`) or wait for a crash | `class X implements Shape` — compile error if something is missing |
| Several contracts | just add the methods | `implements A, B, C` |
| Inherit **and** follow a contract | `extends` only | `extends Base implements I` |
| `x instanceof Contract` | ❌ (no contract object exists) | ❌ (interface is erased) — use a type guard |
| Exists at runtime | — | ❌ nothing left in the JS output |

## 1. A contract, and a class that breaks it

**JavaScript** — the missing method is found only when it's called
```js
class Rectangle {
  constructor(width, height) {
    this.name = "rectangle";
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }
}

class Triangle {
  constructor() {
    this.name = "triangle";   // forgot area()
  }
}

function totalArea(shapes) {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

console.log(totalArea([new Rectangle(5, 10)]));   // 50
try {
  totalArea([new Triangle()]);
} catch (e) {
  console.log(e.message);                         // s.area is not a function
}
```

**TypeScript**
```ts
interface Shape {
  readonly name: string;
  area(): number;
}

class Rectangle implements Shape {
  readonly name = "rectangle";
  constructor(public width: number, public height: number) {}

  area(): number {
    return this.width * this.height;
  }
}

// class Triangle implements Shape { readonly name = "triangle"; }   // ❌ Class 'Triangle' incorrectly implements interface 'Shape'.

function totalArea(shapes: Shape[]): number {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

console.log(totalArea([new Rectangle(5, 10)]));   // 50
```

**What changed:** the contract is written once, and `implements` reports the missing `area` at the class itself — not later, wherever it happens to be called.

## 2. Several contracts at once

**JavaScript** — a small helper can check the methods at runtime
```js
function assertHas(obj, ...methods) {
  for (const m of methods) {
    if (typeof obj[m] !== "function") throw new TypeError(`Missing method: ${m}`);
  }
  return obj;
}

class Circle {
  constructor(radius, color) {
    this.name = "circle";
    this.radius = radius;
    this.color = color;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }

  print() {
    return `${this.color} ${this.name}, area ${this.area().toFixed(2)}`;
  }
}

const c = assertHas(new Circle(1, "red"), "area", "print");
console.log(c.print());   // red circle, area 3.14
try {
  assertHas({ color: "blue" }, "print");
} catch (e) {
  console.log(e.message); // Missing method: print
}
```

**TypeScript**
```ts
interface Shape {
  readonly name: string;
  area(): number;
}
interface Colored {
  color: string;
}
interface Printable {
  print(): string;
  describe?(): string;   // optional — a class may skip it
}

class Circle implements Shape, Colored, Printable {
  readonly name = "circle";
  constructor(public radius: number, public color: string) {}

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  print(): string {
    return `${this.color} ${this.name}, area ${this.area().toFixed(2)}`;
  }
}

console.log(new Circle(1, "red").print());   // red circle, area 3.14
// class Plain implements Colored {}         // ❌ Class 'Plain' incorrectly implements interface 'Colored'.
```

**What changed:** no helper and no runtime cost — `implements A, B, C` checks every listed contract while compiling.

## 3. `extends` and `implements` together

**JavaScript** — inherit with `extends`, add the "contract" methods by hand
```js
class Animal {
  constructor(name) {
    this.name = name;
  }

  move() {
    return `${this.name} moves`;
  }
}

class Dog extends Animal {
  constructor(name, owner) {
    super(name);
    this.owner = owner;
  }

  greetOwner() {
    return `${this.name} wags at ${this.owner}`;
  }
}

const d = new Dog("Bruno", "Asha");
console.log(d.move());         // Bruno moves
console.log(d.greetOwner());   // Bruno wags at Asha
```

**TypeScript**
```ts
class Animal {
  constructor(public name: string) {}

  move(): string {
    return `${this.name} moves`;
  }
}

interface Pet {
  owner: string;
  greetOwner(): string;
}

class Dog extends Animal implements Pet {
  constructor(name: string, public owner: string) {
    super(name);
  }

  greetOwner(): string {
    return `${this.name} wags at ${this.owner}`;
  }
}

const d = new Dog("Bruno", "Asha");
console.log(d.move());         // Bruno moves
console.log(d.greetOwner());   // Bruno wags at Asha
// class Cat extends Animal implements Pet { owner = "Ravi"; }   // ❌ Class 'Cat' incorrectly implements interface 'Pet'.
```

**What changed:** `extends` (one class, real inherited code) works the same in both. `implements` (any number, check only) is TS-only.

## 4. `implements` does not type your parameters

**JavaScript** — no types at all, so any argument gets in
```js
class LengthChecker {
  check(value) {
    return value.length > 3;
  }
}

const lc = new LengthChecker();
console.log(lc.check("Asha"));   // true
console.log(lc.check(12345));    // false — a number has no length (undefined > 3)
```

**TypeScript**
```ts
interface Checker {
  check(value: string): boolean;
}

class LengthChecker implements Checker {
  check(value: string): boolean {   // the `: string` must still be written here
    return value.length > 3;
  }
}

const lc = new LengthChecker();
console.log(lc.check("Asha"));   // true
// lc.check(12345);              // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
// class Loose implements Checker { check(value) { return value.length > 3; } }   // ❌ Parameter 'value' implicitly has an 'any' type.
```

**What changed:** `implements` only **checks** the class — it doesn't copy the interface's types into it. Without an annotation the parameter is implicitly `any` (an error under `strict`).

## 5. Duck typing / structural typing

**JavaScript** — any object with the right methods works
```js
function totalArea(shapes) {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

const square = { name: "square", area: () => 16 };
console.log(totalArea([square]));   // 16
```

**TypeScript** — same idea, but the shape is checked
```ts
interface Shape {
  readonly name: string;
  area(): number;
}

function totalArea(shapes: Shape[]): number {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

const square = { name: "square", area: () => 16 };   // no class, no `implements`
console.log(totalArea([square]));                    // 16
// totalArea([{ name: "blob" }]);                    // ❌ Property 'area' is missing in type '{ name: string; }' but required in type 'Shape'.
```

**What changed:** TS is structural just like JS duck typing — `implements` is optional. The difference is that the shape is verified before running.

## 6. Checking a contract at runtime

**JavaScript** — check for the method yourself
```js
function isPrintable(x) {
  return typeof x === "object" && x !== null && typeof x.print === "function";
}

const items = [{ print: () => "blue circle" }, { width: 1 }];
console.log(items.filter(isPrintable).map((p) => p.print()));   // [ 'blue circle' ]
```

**TypeScript** — same check, written as a **type guard**
```ts
interface Printable {
  print(): string;
}

function isPrintable(x: object): x is Printable {
  return "print" in x && typeof x.print === "function";
}

const items: object[] = [{ print: () => "blue circle" }, { width: 1 }];
console.log(items.filter(isPrintable).map((p) => p.print()));   // [ 'blue circle' ]
// items[0] instanceof Printable;   // ❌ 'Printable' only refers to a type, but is being used as a value here.
```

**What changed:** the runtime test is identical — interfaces leave nothing to `instanceof` against. The `x is Printable` return type tells the compiler what passed the test.

## 7. Interfaces describe only the public side

**JavaScript** — a `#field` is invisible to duck typing
```js
class Vault {
  #secret = "1234";

  hasSecret() {
    return this.#secret.length > 0;
  }
}

const v = new Vault();
console.log("secret" in v, v.hasSecret());   // false true
```

**TypeScript** — a `private` member can't satisfy an interface
```ts
interface HasSecret {
  secret: string;
}

class Vault {
  private secret = "1234";

  hasSecret(): boolean {
    return this.secret.length > 0;
  }
}

// class Safe implements HasSecret { private secret = "1234"; }   // ❌ Class 'Safe' incorrectly implements interface 'HasSecret'.
console.log(new Vault().hasSecret());   // true
```

**What changed:** interface members are always public. `private` / `protected` / `static` members can't be required through `implements` — use an abstract class for those (see [06-abstract-classes-javascript-with-typescript.md](06-abstract-classes-javascript-with-typescript.md)).

## 8. Gotcha: a `readonly` interface property can be writable in the class

**JavaScript**
```js
class Pet {
  name = "Bruno";
}

const p = new Pet();
p.name = "Max";
console.log(p.name);   // Max
```

**TypeScript**
```ts
interface Named {
  readonly name: string;
}

class Pet implements Named {
  name = "Bruno";      // ✅ allowed — the class decides it is writable
}

const p = new Pet();
p.name = "Max";        // ✅ through the class type
const n: Named = p;
// n.name = "Rex";     // ❌ Cannot assign to 'name' because it is a read-only property.
console.log(n.name);   // Max
```

**What changed:** `readonly` in an interface only promises *readers* that they won't write through **that** type. The implementing class may still allow writes.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Write down a contract | comments / JSDoc | `interface` |
| Make a class follow it | test it, or a runtime `assertHas` | `implements I` (compile-time) |
| Follow several | add the methods | `implements A, B` |
| Inherit + follow | `extends` | `extends Base implements I` |
| Accept "anything shaped right" | duck typing | structural typing (checked) |
| Check at runtime | `typeof x.method === "function"` | same, as a type guard `x is I` |
| Private / static requirements | — | not possible with interfaces → abstract class |
