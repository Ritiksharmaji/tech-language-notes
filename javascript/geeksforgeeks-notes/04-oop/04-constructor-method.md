# Constructor Method in JavaScript Classes

**Source:** https://www.geeksforgeeks.org/javascript/js-constructor-method/
**Date studied:** 2026-12-07

## Key points
- `constructor(...)` is a **special method inside a `class`** that runs automatically when you do `new ClassName(...)`. Its job: **set up the new object** (`this.x = ...`).
- Not the same as a **constructor function** (`function Student() {}` + `new`) — that's the older pattern → [Constructors](../03-function-and-object/05-constructors.md). A class *is* a constructor function, and its `constructor` method is that function's body (my addition).
- Rules (my addition — the article mixes the two styles without spelling these out):

| Rule | Detail |
|---|---|
| At most **one** per class | two `constructor`s → `SyntaxError` (no overloading — see [Function Overloading](../03-function-and-object/03-function-overloading.md)) |
| Optional | missing → JS adds an empty one (`constructor() {}`), or `constructor(...args) { super(...args); }` in a subclass |
| Needs `new` | `ClassName()` without `new` → `TypeError` |
| Subclass must call `super()` | **before** using `this`, else `ReferenceError` |
| Return value | normally none; returning an *object* replaces the instance, a primitive is ignored |
| Can't be a getter/setter/async/generator | `async constructor()` → `SyntaxError` |

- **Default parameters** give fallback values — but only for `undefined`, not `null` or bad input. Validate if it matters.
- **Methods belong on the class body (prototype)**, not inside the constructor — every instance then shares one copy.
- **Order of initialisation** (my addition): in a base class, **field initialisers run first**, then the constructor body. In a subclass, parent constructor (via `super()`) → child's fields → rest of child constructor.
- `Object.create(proto)` makes an object linked to `proto` **without running any constructor** — useful for plain prototype inheritance.

## Example
```js
// 1. basic constructor + default parameter + validation
class Person {
  species = "human";                     // field initialiser — runs before the constructor body

  constructor(name, age = 18) {
    if (typeof name !== "string" || name === "") {
      throw new TypeError("name is required");
    }
    this.name = name;
    this.age = age;
  }

  greet() {                              // on the prototype, shared
    return `Hi, I'm ${this.name} (${this.age})`;
  }
}
const asha = new Person("Asha", 21);
const ravi = new Person("Ravi");         // age defaults to 18
console.log(asha.greet());               // Hi, I'm Asha (21)
console.log(ravi.greet());               // Hi, I'm Ravi (18)
console.log(new Person("Kiran", null).age);   // null  ← default not applied for null
console.log(asha.greet === ravi.greet);  // true
// new Person("");                       // ❌ TypeError: name is required
// Person("Asha");                       // ❌ TypeError: Class constructor Person cannot be invoked without 'new'

// 2. no constructor written → default one is added
class Empty {}
console.log(new Empty());                // Empty {}

// 3. subclass: super() first
class Employee extends Person {
  constructor(name, age, company) {
    super(name, age);                    // runs Person's constructor (and its fields)
    this.company = company;
  }
  greet() {
    return `${super.greet()}, I work at ${this.company}`;
  }
}
const e = new Employee("Ravi", 30, "Acme");
console.log(e.greet());                  // Hi, I'm Ravi (30), I work at Acme
console.log(e.species);                  // human

class Broken extends Person {
  constructor(name) {
    this.nickname = "B";                 // using `this` before super()
    super(name);
  }
}
// new Broken("Asha");                   // ❌ ReferenceError: Must call super constructor in derived class before accessing 'this'...

// 4. subclass without its own constructor forwards all args
class Intern extends Person {}
console.log(new Intern("Asha", 19).greet());  // Hi, I'm Asha (19)

// 5. order of initialisation
const order = [];
class Base {
  baseField = order.push("Base field");
  constructor() {
    order.push("Base constructor");
  }
}
class Child extends Base {
  childField = order.push("Child field");
  constructor() {
    order.push("Child before super");
    super();
    order.push("Child after super");
  }
}
new Child();
console.log(order);
// [ 'Child before super', 'Base field', 'Base constructor', 'Child field', 'Child after super' ]

// 6. returning an object replaces the instance (rarely useful — e.g. caching)
class Singleton {
  static #instance;
  constructor() {
    if (Singleton.#instance) return Singleton.#instance;
    Singleton.#instance = this;
  }
}
console.log(new Singleton() === new Singleton());   // true

// 7. Object.create — inherit without any constructor
const animal = {
  speak() {
    return `${this.name} makes a sound`;
  },
};
const dog = Object.create(animal);
dog.name = "Bruno";
console.log(dog.speak());                // Bruno makes a sound
console.log(Object.hasOwn(dog, "speak"));// false (inherited, not copied)

// 8. same object, written as an old-style constructor function
function PersonFn(name, age = 18) {
  this.name = name;
  this.age = age;
}
PersonFn.prototype.greet = function () {
  return `Hi, I'm ${this.name} (${this.age})`;
};
console.log(new PersonFn("Asha", 21).greet());   // Hi, I'm Asha (21)
```

## Common mistakes / gotchas
- Two `constructor` methods in one class → `SyntaxError: A class may only have one constructor`. Use default params or an options object instead.
- Accessing `this` before `super()` in a subclass → `ReferenceError`. Also forgetting `super()` entirely → error when `new` runs.
- Putting methods inside the constructor (`this.greet = () => ...`) makes a copy per instance — fine for bound callbacks, wasteful otherwise.
- Heavy work (network calls, `await`) doesn't belong in a constructor — it can't be `async`. Use a `static async create()` factory (my addition).
- Default parameters don't protect against `null` / wrong types — validate explicitly.
- Don't confuse "constructor" (class method) with "constructor function" (old pattern) — see [Constructors](../03-function-and-object/05-constructors.md).
- The article's inheritance example never calls the child's own method — the demo above calls the overriding `greet()` to show it actually works.

## My doubts / to revisit
- [ ] Static factory methods (`static from(...)`, `static async create()`) vs constructors — when to use which?
- [ ] How private fields interact with returning a different object from the constructor (see [Access Modifiers](03-access-modifiers.md))
