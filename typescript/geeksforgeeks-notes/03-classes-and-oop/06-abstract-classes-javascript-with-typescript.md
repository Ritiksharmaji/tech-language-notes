# Abstract Classes — JavaScript vs TypeScript

> Companion to [06-abstract-classes.md](06-abstract-classes.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript has **no `abstract` keyword**. The usual stand-ins are a `new.target` check in the constructor and base methods that throw "not implemented". TypeScript's `abstract` does the same job at compile time — and is erased, leaving a normal class.

| | JavaScript | TypeScript |
|---|---|---|
| Block `new Base()` | `if (new.target === Base) throw ...` | `abstract class Base` |
| Required method | base method that throws "must implement" | `abstract area(): number;` (no body) |
| Missing implementation found | at runtime, when the method is called | at compile time, on the subclass |
| Partly-abstract subclass | nothing marks it; fails when called | must itself be declared `abstract` |
| `instanceof Base` | ✅ | ✅ (the class still exists at runtime) |
| `protected abstract` | ❌ | ✅ |
| "Any concrete subclass" parameter | any function, checked at runtime | `new (...args) => T` vs `abstract new (...args) => T` |

## 1. Can't create the base class

**JavaScript**
```js
class Shape {
  constructor(label) {
    if (new.target === Shape) throw new TypeError("Shape is abstract");
    this.label = label;
  }
}

class Square extends Shape {
  constructor(size) {
    super("square");
    this.size = size;
  }
}

try {
  new Shape("x");
} catch (e) {
  console.log(e.message);            // Shape is abstract
}
console.log(new Square(3).label);    // square
```

**TypeScript**
```ts
abstract class Shape {
  constructor(protected readonly label: string) {}

  getLabel(): string {
    return this.label;
  }
}

class Square extends Shape {
  constructor(private size: number) {
    super("square");
  }
}

// const s = new Shape("x");             // ❌ Cannot create an instance of an abstract class.
console.log(new Square(3).getLabel());   // square
```

**What changed:** `abstract` replaces the hand-written `new.target` guard and turns the mistake into a compile error.

## 2. Abstract members + a concrete method that uses them

**JavaScript** — base "abstract" members throw until a subclass replaces them
```js
class Shape {
  constructor(label) {
    if (new.target === Shape) throw new TypeError("Shape is abstract");
    this.label = label;
  }

  area() {
    throw new Error(`${this.constructor.name} must implement area()`);
  }

  get sides() {
    throw new Error(`${this.constructor.name} must implement sides`);
  }

  describe() {
    return `${this.label}: ${this.sides} sides, area ${this.area().toFixed(2)}`;
  }
}

class Square extends Shape {
  sides = 4;
  constructor(size) {
    super("square");
    this.size = size;
  }
  area() {
    return this.size ** 2;
  }
}

class Blob extends Shape {
  constructor() {
    super("blob");     // forgot sides and area() — nothing complains yet
  }
}

console.log(new Square(3).describe());   // square: 4 sides, area 9.00
const blob = new Blob();                 // created fine
try {
  blob.describe();
} catch (e) {
  console.log(e.message);                // Blob must implement sides
}
```

**TypeScript**
```ts
abstract class Shape {
  constructor(protected readonly label: string) {}

  abstract area(): number;              // no body — each shape decides
  abstract readonly sides: number;      // abstract property

  describe(): string {
    return `${this.label}: ${this.sides} sides, area ${this.area().toFixed(2)}`;
  }
}

class Square extends Shape {
  readonly sides = 4;
  constructor(private size: number) {
    super("square");
  }
  area(): number {
    return this.size ** 2;
  }
}

// class Blob extends Shape { constructor() { super("blob"); } }   // ❌ Non-abstract class 'Blob' is missing implementations for the following members of 'Shape': 'area', 'sides'.
// abstract class Bad { abstract run(): void {} }                  // ❌ Method 'run' cannot have an implementation because it is marked abstract.

console.log(new Square(3).describe());   // square: 4 sides, area 9.00
```

**What changed:** the forgotten members are reported on the `Blob` class itself, before anything runs. Abstract members have no body at all — they emit no code.

## 3. Polymorphism and `instanceof`

**JavaScript**
```js
class Shape {
  area() {
    throw new Error("must implement area()");
  }
}
class Square extends Shape {
  constructor(size) {
    super();
    this.size = size;
  }
  area() {
    return this.size ** 2;
  }
}
class Circle extends Shape {
  constructor(radius) {
    super();
    this.radius = radius;
  }
  area() {
    return Math.PI * this.radius ** 2;
  }
}

const shapes = [new Square(3), new Circle(5)];
console.log(shapes.map((s) => s.area().toFixed(2)));   // [ '9.00', '78.54' ]
console.log(shapes[0] instanceof Shape);              // true
```

**TypeScript**
```ts
abstract class Shape {
  abstract area(): number;
}
class Square extends Shape {
  constructor(private size: number) {
    super();
  }
  area(): number {
    return this.size ** 2;
  }
}
class Circle extends Shape {
  constructor(private radius: number) {
    super();
  }
  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

const shapes: Shape[] = [new Square(3), new Circle(5)];
console.log(shapes.map((s) => s.area().toFixed(2)));   // [ '9.00', '78.54' ]
console.log(shapes[0] instanceof Shape);              // true — abstract classes exist at runtime
```

**What changed:** nothing at runtime — `Shape` is still a real class, so `instanceof` works (unlike an interface). TS adds the `Shape[]` type that accepts any subclass.

## 4. Template method, `protected abstract`, partly-abstract subclass

**JavaScript** — the half-finished class can be created; the gap shows up only when used
```js
class Report {
  generate() {
    return [this.header(), this.body(), "-- end --"].join("\n");
  }
  header() {
    return "REPORT";
  }
  body() {
    throw new Error(`${this.constructor.name} must implement body()`);
  }
}

class StudentReport extends Report {     // meant to be abstract — JS can't say so
  header() {
    return `STUDENT REPORT: ${this.studentName()}`;
  }
}

class AshaReport extends StudentReport {
  studentName() {
    return "Asha";
  }
  body() {
    return "Maths: 92, Science: 88";
  }
}

console.log(new AshaReport().generate());
// STUDENT REPORT: Asha
// Maths: 92, Science: 88
// -- end --
try {
  new StudentReport().generate();
} catch (e) {
  console.log(e.constructor.name);       // TypeError — this.studentName is not a function
}
```

**TypeScript**
```ts
abstract class Report {
  generate(): string {
    return [this.header(), this.body(), "-- end --"].join("\n");
  }
  protected header(): string {
    return "REPORT";
  }
  protected abstract body(): string;
}

abstract class StudentReport extends Report {   // still abstract — body() not implemented yet
  protected override header(): string {
    return `STUDENT REPORT: ${this.studentName()}`;
  }
  protected abstract studentName(): string;
}

class AshaReport extends StudentReport {
  protected studentName(): string {
    return "Asha";
  }
  public body(): string {                       // ✅ protected → public is allowed
    return "Maths: 92, Science: 88";
  }
}

console.log(new AshaReport().generate());
// STUDENT REPORT: Asha
// Maths: 92, Science: 88
// -- end --
// new StudentReport();                         // ❌ Cannot create an instance of an abstract class.
// abstract class Hidden { private abstract x(): void; }   // ❌ 'private' modifier cannot be used with 'abstract' modifier.
```

**What changed:** TS can mark a subclass as "still abstract", hide the steps with `protected`, and refuses `private abstract` (a subclass could never implement it). JS can't express any of this.

## 5. Accepting "any concrete subclass"

**JavaScript** — any function can be passed; the guard fires at runtime
```js
class Shape {
  constructor() {
    if (new.target === Shape) throw new TypeError("Shape is abstract");
  }
}
class Square extends Shape {
  constructor(size) {
    super();
    this.size = size;
  }
  area() {
    return this.size ** 2;
  }
}

function build(Ctor, n) {
  return new Ctor(n);
}

console.log(build(Square, 2).area());   // 4
try {
  build(Shape, 2);
} catch (e) {
  console.log(e.message);               // Shape is abstract
}
console.log(Shape.name);                // Shape
```

**TypeScript**
```ts
abstract class Shape {
  abstract area(): number;
}
class Square extends Shape {
  constructor(private size: number) {
    super();
  }
  area(): number {
    return this.size ** 2;
  }
}

function build(Ctor: new (n: number) => Shape, n: number): Shape {
  return new Ctor(n);
}
console.log(build(Square, 2).area());   // 4
// build(Shape, 2);                     // ❌ Argument of type 'typeof Shape' is not assignable to parameter of type 'new (n: number) => Shape'.

function nameOf(Ctor: abstract new (...args: never[]) => Shape): string {
  return Ctor.name;                     // abstract constructors allowed — we never call `new`
}
console.log(nameOf(Shape));             // Shape
```

**What changed:** TS has two constructor types: `new (...) => T` (can be called with `new`, so abstract classes are rejected) and `abstract new (...) => T` (accepts abstract ones too).

## 6. At runtime, `abstract` is gone

**JavaScript** — the "abstract" method is real code that throws
```js
class Shape {
  area() {
    throw new Error("must implement area()");
  }
  describe() {
    return `area ${this.area()}`;
  }
}

console.log(Object.getOwnPropertyNames(Shape.prototype));   // [ 'constructor', 'area', 'describe' ]
try {
  new Shape().describe();
} catch (e) {
  console.log(e.message);   // must implement area()
}
```

**TypeScript** — an abstract method emits nothing; forcing past the checker shows it
```ts
abstract class Shape {
  abstract area(): number;
  describe(): string {
    return `area ${this.area()}`;
  }
}

console.log(Object.getOwnPropertyNames(Shape.prototype));   // [ 'constructor', 'describe' ]

const Forced = Shape as unknown as new () => Shape;          // lie to the compiler
try {
  new Forced().describe();
} catch (e) {
  console.log((e as Error).message);   // this.area is not a function
}
```

**What changed:** TS's `abstract` is compile-time only — the compiled class is an ordinary class that **can** be instantiated by code TS doesn't check. If plain-JS callers matter, keep a `new.target` guard as well.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Base class that can't be created | `new.target === Base` → throw | `abstract class Base` |
| Force subclasses to implement a method | base method throws | `abstract method(): T;` |
| Find a missing implementation | when it's called | when the subclass is compiled |
| Shared code in the base | ✅ normal methods | ✅ normal methods |
| Hide template steps | `_` convention | `protected` / `protected abstract` |
| `instanceof Base` | ✅ | ✅ |
| Pass "any concrete subclass" | any function | `new (...args) => Base` |
| Protection for plain-JS callers | ✅ the guard runs | ❌ erased — add a guard if needed |
