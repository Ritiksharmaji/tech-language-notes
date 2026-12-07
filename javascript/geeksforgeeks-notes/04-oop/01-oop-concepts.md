# OOP Concepts in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/introduction-object-oriented-programming-javascript/
**Date studied:** 2026-12-07

## Key points
- **OOP** = organise code around **objects** that bundle **data (state)** and **behaviour (methods)**. Benefits: reuse, structure, easier maintenance, modelling real-world things.
- JavaScript is **prototype-based**: every object links to a prototype object and looks up missing properties there. `class` (ES2015) is **nicer syntax over prototypes**, not a separate system (my addition — the article skips this).
- The building blocks:

| Concept | Idea | JS tool |
|---|---|---|
| Class | blueprint for objects | `class` (or a [constructor function](../03-function-and-object/05-constructors.md)) |
| Object | an instance — own state, shared behaviour, unique identity | `new ClassName()` |
| Abstraction | show *what* it does, hide *how* | methods + hidden helpers, closures, modules |
| Encapsulation | keep data + methods together, block direct access | `#private` fields + public methods → [Access Modifiers](03-access-modifiers.md) |
| Inheritance | child reuses and extends a parent ("is-a") | `extends`, `super` |
| Polymorphism | same method name, different behaviour per object | method **overriding** |

- **Inheritance shapes**: single (B extends A), multilevel (C → B → A), hierarchical (B and C both extend A). **Multiple** inheritance (one class, two parents) isn't supported — `extends` takes one parent. **Mixins** copy extra methods in instead.
- **Polymorphism**: JS has no compile-time overloading (see [Function Overloading](../03-function-and-object/03-function-overloading.md)); real polymorphism here = **overriding** + **duck typing** (any object with the right method works) (my addition: duck typing).
- **Association** = objects that use / refer to each other:
  - **Aggregation** ("has-a", weak) — parts live on their own (a team *has* players; players exist without the team).
  - **Composition** ("owns", strong) — the owner creates and manages its parts (a car creates its engine). JS has no destructors — "destroyed with the owner" just means nothing else references the part, so the garbage collector frees it (my addition — correcting the article).
- **Abstract classes** aren't built in; emulate with a `new.target` check in the constructor (my addition).

## Example
```js
// --- Abstraction + Encapsulation ---
class BankAccount {
  #balance = 0;                          // hidden state

  constructor(owner) {
    this.owner = owner;
  }

  deposit(amount) {
    if (amount <= 0) throw new RangeError("Amount must be positive");
    this.#balance += amount;
    return this;                         // allows chaining
  }

  get balance() {                        // read-only view
    return this.#balance;
  }
}
const acc = new BankAccount("Asha").deposit(500).deposit(250);
console.log(acc.balance);                // 750
// acc.deposit(-5);                      // ❌ RangeError: Amount must be positive
// acc.balance = 1_000_000;              // ❌ TypeError (strict mode / .mjs): only a getter, no setter
                                         //    (silently ignored in a sloppy script)

// --- Abstract base + Inheritance + Polymorphism ---
class Shape {
  constructor(name) {
    if (new.target === Shape) throw new TypeError("Shape is abstract");
    this.name = name;
  }
  area() {
    throw new Error("area() must be overridden");
  }
  describe() {
    return `${this.name} with area ${this.area().toFixed(1)}`;
  }
}

class Circle extends Shape {               // single inheritance
  constructor(r) {
    super("Circle");
    this.r = r;
  }
  area() {                                 // override
    return Math.PI * this.r ** 2;
  }
}

class Rectangle extends Shape {            // hierarchical: Circle + Rectangle share Shape
  constructor(w, h) {
    super("Rectangle");
    this.w = w;
    this.h = h;
  }
  area() {
    return this.w * this.h;
  }
}

class Square extends Rectangle {           // multilevel: Square → Rectangle → Shape
  constructor(side) {
    super(side, side);
    this.name = "Square";
  }
}

const shapes = [new Circle(1), new Rectangle(2, 3), new Square(4)];
for (const s of shapes) console.log(s.describe());
// Circle with area 3.1
// Rectangle with area 6.0
// Square with area 16.0
console.log(shapes[2] instanceof Shape);   // true
// new Shape("x");                         // ❌ TypeError: Shape is abstract

// --- class is sugar over prototypes ---
console.log(typeof Circle);                                      // function
console.log(Object.getPrototypeOf(Circle.prototype) === Shape.prototype);   // true

// --- Mixin (instead of multiple inheritance) ---
const CanLog = (Base) =>
  class extends Base {
    log() {
      return `[${this.name}] ${this.describe()}`;
    }
  };
class LoggedCircle extends CanLog(Circle) {}
console.log(new LoggedCircle(2).log());    // [Circle] Circle with area 12.6

// --- Duck typing ---
const fakeShape = { describe: () => "I just quack like a shape" };
for (const s of [new Square(1), fakeShape]) console.log(s.describe());
// Square with area 1.0
// I just quack like a shape

// --- Aggregation vs Composition ---
class Player {
  constructor(name) {
    this.name = name;
  }
}
class Team {
  constructor(players) {
    this.players = players;                // aggregation: players created outside
  }
}
const ravi = new Player("Ravi");
const team = new Team([ravi]);
console.log(team.players[0] === ravi);     // true — Ravi exists on his own

class Engine {
  start() {
    return "vroom";
  }
}
class Car {
  #engine = new Engine();                  // composition: Car creates and owns its engine
  drive() {
    return this.#engine.start();
  }
}
console.log(new Car().drive());            // vroom
```

## Common mistakes / gotchas
- Thinking JS classes work like Java classes — methods live on the **prototype** and can be changed at runtime; `class` is just cleaner syntax.
- Forgetting `super(...)` in a child constructor before using `this` → `ReferenceError` (see [Constructor Method](04-constructor-method.md)).
- Deep inheritance chains get fragile — prefer **composition** ("has-a") when "is-a" doesn't clearly fit.
- Encapsulation with `_name` is only a convention; only `#name` is really private.
- The article calls default/rest params "compile-time polymorphism" — that's just flexible arguments, not true overloading.
- Writing to a getter-only property is **silently ignored** in sloppy mode but throws `TypeError` in strict mode / classes / modules (my addition).

## My doubts / to revisit
- [ ] Prototype chain under the hood — how `extends` sets up two prototype links (instance + static)
- [ ] When are mixins a good idea vs plain composition?
