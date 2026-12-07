# Classes and Objects in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/classes-and-objects-in-javascript/
**Date studied:** 2026-12-07

## Key points
- **Class** = blueprint. **Object** = a thing built from it with `new` (an *instance*). One class → many objects, each with its own data.
- Not every object comes from a class — literals `{}` and `Object.create` make objects too (my addition — the article implies all objects are class instances). See [Objects](../03-function-and-object/04-objects.md).
- A class is still a **function** under the hood; methods go on `ClassName.prototype` and are shared by all instances (my addition). Compare with [Constructors](../03-function-and-object/05-constructors.md).
- What can go inside a class body:

| Member | Syntax | Lives on |
|---|---|---|
| Constructor | `constructor(a) { this.a = a; }` → [Constructor Method](04-constructor-method.md) | — runs on `new` |
| Public field (my addition) | `count = 0;` | each instance |
| Method | `greet() { … }` (no `function` keyword) | prototype (shared) |
| Getter / setter | `get full() {…}` / `set full(v) {…}` | prototype, used like a property |
| Static field / method | `static total = 0;` / `static create() {…}` | the class itself |
| Private field / method | `#secret`, `#helper() {}` → [Access Modifiers](03-access-modifiers.md) | instance, hidden |
| Static block (my addition) | `static { … }` | runs once when the class is defined |

- **Instance vs static**: instance members are per object (`asha.name`); static members belong to the class (`Student.count`) and are **not** reachable through an instance.
- Getters/setters look like normal properties from outside but run code — handy for **computed values** and **validation**.
- Access properties with dot (`obj.name`) or brackets (`obj["name"]`); objects can **nest** other objects (`obj.address.city`).
- Inheritance with `extends` / `super` (my addition — not in the article): child gets all parent methods, can override them, and call the parent version with `super.method()`.
- Class bodies always run in **strict mode**, and class declarations are **not usable before their line** (TDZ, like `let`) (my addition).

## Example
```js
class Student {
  static count = 0;                     // static field — shared, on the class
  school = "City High";                 // public instance field (default value)

  constructor(first, last, marks) {
    this.first = first;
    this.last = last;
    this.marks = marks;
    Student.count++;
  }

  // method → on the prototype
  describe() {
    return `${this.fullName} (${this.school}) scored ${this.marks}`;
  }

  // getter → used like a property
  get fullName() {
    return `${this.first} ${this.last}`;
  }

  // setter with validation
  set fullName(value) {
    const [first, last = ""] = value.split(" ");
    this.first = first;
    this.last = last;
  }

  get grade() {
    return this.marks >= 90 ? "A" : this.marks >= 75 ? "B" : "C";
  }

  // static method → called on the class
  static compare(a, b) {
    return b.marks - a.marks;
  }
}

const asha = new Student("Asha", "Rao", 92);
const ravi = new Student("Ravi", "Kumar", 78);

console.log(asha.describe());          // Asha Rao (City High) scored 92
console.log(asha.fullName, asha.grade);// Asha Rao A
ravi.fullName = "Ravi Shah";           // setter runs
console.log(ravi.last);                // Shah
console.log(Student.count);            // 2
console.log(asha.count);               // undefined  (static is not on instances)
console.log([ravi, asha].sort(Student.compare).map((s) => s.first));   // [ 'Asha', 'Ravi' ]

// methods are shared through the prototype
console.log(asha.describe === ravi.describe);     // true
console.log(Object.keys(asha));        // [ 'school', 'first', 'last', 'marks' ]  (no methods)

// bracket access + nested objects
asha.address = { city: "Pune", pin: "411001" };
console.log(asha["address"].city);     // Pune

// inheritance (my addition)
class Monitor extends Student {
  constructor(first, last, marks, section) {
    super(first, last, marks);         // run Student's constructor first
    this.section = section;
  }
  describe() {
    return `${super.describe()} — monitor of ${this.section}`;
  }
}
const m = new Monitor("Ravi", "Iyer", 85, "10-B");
console.log(m.describe());             // Ravi Iyer (City High) scored 85 — monitor of 10-B
console.log(m instanceof Student, Student.count);  // true 3

// a class is a function, and must be called with `new`
console.log(typeof Student);           // function
// Student("Asha", "Rao", 92);         // ❌ TypeError: Class constructor Student cannot be invoked without 'new'

// class declarations are in the TDZ before their line
// new Teacher();                      // ❌ ReferenceError: Cannot access 'Teacher' before initialization
class Teacher {}
console.log(new Teacher() instanceof Teacher);    // true
```

## Common mistakes / gotchas
- Adding `function` or commas inside a class body — methods are written `name() {}` with **no commas** between them (unlike object literals).
- Forgetting `this.` inside methods: `marks` alone is a variable lookup, not the property.
- Calling a static through an instance (`asha.compare`) → `undefined`. Use `Student.compare` (or `this.constructor.compare`).
- A getter with the **same name** as the property it stores (`get name() { return this.name; }`) recurses forever → `RangeError`. Store it in `#name` or `_name`.
- Passing a method as a callback loses `this`: `setTimeout(asha.describe)` → use `() => asha.describe()` or `.bind(asha)`.
- The article's "Object Methods" section shows no methods — just nested property access.

## My doubts / to revisit
- [ ] Public class fields vs assigning in the constructor — any difference in order of initialisation? (see [Constructor Method](04-constructor-method.md))
- [ ] Getters/setters vs plain methods — when is a getter "too clever"?
