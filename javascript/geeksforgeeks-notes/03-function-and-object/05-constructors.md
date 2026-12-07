# Object Constructors (Constructor Functions) in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/javascript-object-constructors/
**Date studied:** 2026-12-07

## Key points
- A **constructor function** is a normal function meant to be called with `new` to build many objects with the **same shape** but their own data.
- Convention: name it in **PascalCase** (`Student`, not `student`) so readers know to use `new`.
- What `new Student("Asha")` does, step by step (my addition — the core idea the article skips):
  1. Creates an empty object `{}`.
  2. Links its prototype to `Student.prototype`.
  3. Runs `Student` with `this` = that new object.
  4. Returns the new object (unless the function explicitly returns some *other object*).
- Inside the constructor, `this.prop = value` creates **own properties** on each instance.
- Methods: put them on `Student.prototype` so **all instances share one copy**. Writing `this.method = function () {}` inside the constructor creates a **new function per instance** (wastes memory) (my addition).
- You can still add properties to a single instance later (`asha.city = "Pune"`) — only that object gets it.
- Adding a property to the **constructor function itself** (`Student.school = "..."`) is like a static — instances don't see it.
- Built-in constructors: `Object`, `Array`, `Date`, `Map`, `Error`… For primitives, prefer literals (`"hi"`, `5`, `true`) over `new String/Number/Boolean` (my addition).
- Modern code usually writes the same thing with `class` — it's the same prototype mechanism with nicer syntax. The class `constructor` **method** is a separate note → [Constructor Method](../04-oop/04-constructor-method.md).

| | Object literal `{}` | Constructor function + `new` |
|---|---|---|
| Good for | one-off objects | many objects of the same kind |
| Shared methods | ❌ each literal has its own | ✅ via `prototype` |
| `instanceof` check | ❌ | ✅ |

## Example
```js
// 1. constructor function
function Student(name, marks) {
  this.name = name;
  this.marks = marks;
}

// shared method on the prototype (one copy for all students)
Student.prototype.describe = function () {
  return `${this.name} scored ${this.marks}`;
};

const asha = new Student("Asha", 91);
const ravi = new Student("Ravi", 78);
console.log(asha.describe());                         // Asha scored 91
console.log(ravi.describe());                         // Ravi scored 78
console.log(asha.describe === ravi.describe);         // true (shared)
console.log(asha instanceof Student);                 // true
console.log(Object.getPrototypeOf(asha) === Student.prototype);   // true

// 2. per-instance method (works, but one copy per object)
function Car(brand, model) {
  this.brand = brand;
  this.model = model;
  this.details = function () {
    return `${this.brand} ${this.model}`;
  };
}
const c1 = new Car("Tata", "Nexon");
const c2 = new Car("Maruti", "Swift");
console.log(c1.details());                            // Tata Nexon
console.log(c1.details === c2.details);               // false (two copies)

// 3. add a property to just one instance
asha.city = "Pune";
console.log(asha.city, ravi.city);                    // Pune undefined

// 4. "static" property on the function itself
Student.school = "City High";
console.log(Student.school, asha.school);             // City High undefined

// 5. default values in the constructor
function Account(owner, balance = 0) {
  this.owner = owner;
  this.balance = balance;
}
console.log(new Account("Ravi"));                     // Account { owner: 'Ravi', balance: 0 }

// 6. what `new` does, done by hand (my addition)
function fakeNew(Fn, ...args) {
  const obj = Object.create(Fn.prototype);            // steps 1 + 2
  const returned = Fn.apply(obj, args);               // step 3
  return returned !== null && typeof returned === "object" ? returned : obj;  // step 4
}
const manual = fakeNew(Student, "Asha", 95);
console.log(manual.describe(), manual instanceof Student);   // Asha scored 95 true

// 7. guard against calling without `new`
function Point(x, y) {
  if (!new.target) return new Point(x, y);            // new.target is undefined without `new`
  this.x = x;
  this.y = y;
}
const p = Point(1, 2);                                // forgot `new` — still works
console.log(p instanceof Point, p.x);                 // true 1

// 8. same thing as a class (preview of 04-oop)
class StudentClass {
  constructor(name, marks) {
    this.name = name;
    this.marks = marks;
  }
  describe() {
    return `${this.name} scored ${this.marks}`;
  }
}
console.log(typeof StudentClass);                     // function  (a class IS a constructor function)
console.log(new StudentClass("Ravi", 80).describe()); // Ravi scored 80
// StudentClass("Ravi", 80);                          // ❌ TypeError: Class constructor StudentClass cannot be invoked without 'new'

// 9. arrow functions can't be constructors
const Robot = (name) => { this.name = name; };
// new Robot("R2");                                   // ❌ TypeError: Robot is not a constructor
```

## Common mistakes / gotchas
- **Forgetting `new`**: `Student("Asha")` runs as a plain call — `this` is `undefined` in strict mode (→ `TypeError`) or the global object in sloppy mode (→ creates global variables!). Classes always throw; use `new.target` to guard functions.
- Defining methods inside the constructor with `this.fn = function…` → one copy per instance. Use the prototype (or a class).
- Replacing the prototype entirely (`Student.prototype = { … }`) drops the `constructor` link — add methods one by one instead (my addition).
- Returning an **object** from a constructor replaces the new instance; returning a primitive is ignored.
- Arrow functions and object-method shorthand (`{ m() {} }`) can't be used with `new`.
- Not the same as the class `constructor` method — see [Constructor Method](../04-oop/04-constructor-method.md).
- The article's "adding a method to an object" section actually adds it to the **function** (static), not to instances — a common mix-up.

## My doubts / to revisit
- [ ] Prototype chain in depth: `__proto__` vs `prototype` vs `Object.getPrototypeOf`
- [ ] Inheritance between constructor functions (`Object.create` + `call`) vs `extends` — compare with [OOP Concepts](../04-oop/01-oop-concepts.md)
