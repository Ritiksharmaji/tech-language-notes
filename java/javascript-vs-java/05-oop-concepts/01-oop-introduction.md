# OOP Introduction — JavaScript vs Java

> Companion to [01-oop-introduction.md](../../geeksforgeeks-notes/05-oop-concepts/01-oop-introduction.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Objects without a class | ✅ object literals `{ ... }` | ❌ every object comes from a class |
| `class` keyword | ✅ (ES2015) — sugar over prototypes | ✅ the only way to define a type |
| Field types | none — any value | declared: `int`, `String`, ... |
| Constructors per class | exactly **one** `constructor` | as many as you like (overloading) |
| Default constructor | always there if you skip it | added **only** if you write none |
| Identity vs contents | `===` is identity, no built-in "equals" | `==` is identity, `equals()` is contents |
| Immutable data carrier | `Object.freeze({...})` | `record` (Java 16) |

## 1. Class and object

**JavaScript**
```js
class Student {
  name;            // public field, no type
  marks = 0;       // default value
  constructor(name) {
    this.name = name;
  }
  addMarks(n) { this.marks += n; }
}

const asha = new Student("Asha");
asha.addMarks(40);
console.log(asha.name, asha.marks); // Asha 40

// JS can also make an object with no class at all
const ravi = { name: "Ravi", marks: 35 };
console.log(ravi.marks);            // 35
```

**Java**
```java
class Student {
    String name;          // typed field
    int marks = 0;
    Student(String name) {
        this.name = name;
    }
    void addMarks(int n) { marks += n; }
}

Student asha = new Student("Asha");
asha.addMarks(40);
System.out.println(asha.name + " " + asha.marks); // Asha 40
// var ravi = { name: "Ravi" };   // ❌ no object literals in Java — a class is required
```

**What changed:** Java has no "class-less" objects, and every field has a fixed type — state, behaviour and identity are the same idea in both.

## 2. Constructors — one in JS, many in Java

**JavaScript**
```js
class Point {
  // only ONE constructor allowed — use default values / checks to fake overloads
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }
  static copyOf(other) {           // "copy constructor" as a static factory
    return new Point(other.x, other.y);
  }
}
console.log(new Point());          // Point { x: 0, y: 0 }
console.log(new Point(3, 4));      // Point { x: 3, y: 4 }
console.log(Point.copyOf(new Point(1, 2))); // Point { x: 1, y: 2 }
```

**Java**
```java
class Point {
    int x, y;
    Point() { this(0, 0); }                    // no-arg
    Point(int x, int y) { this.x = x; this.y = y; } // parameterized
    Point(Point other) { this(other.x, other.y); }  // copy constructor (hand-written)
    public String toString() { return "Point(" + x + ", " + y + ")"; }
}
System.out.println(new Point());               // Point(0, 0)
System.out.println(new Point(3, 4));           // Point(3, 4)
System.out.println(new Point(new Point(1, 2))); // Point(1, 2)

class Account {
    Account(String owner) { }
}
// new Account();   // ❌ constructor Account in class Account cannot be applied to given types
//                  //    (no default constructor once you write one yourself)
```

**What changed:** Java picks the constructor by the argument types (overloading); JS has one constructor and handles "missing" args with default values.

## 3. Private constructors (singletons, factories)

JS has no `private constructor`. The closest is a private static token the constructor checks at runtime.

**JavaScript**
```js
class Config {
  static #token = Symbol();
  static #instance;
  constructor(token) {
    if (token !== Config.#token) throw new Error("use Config.get()");
  }
  static get() {
    return (Config.#instance ??= new Config(Config.#token));
  }
}
console.log(Config.get() === Config.get()); // true
try {
  new Config();
} catch (e) {
  console.log(e.message);                   // use Config.get()
}
```

**Java**
```java
class Config {
    private static Config instance;
    private Config() { }                       // nobody outside can call new
    static Config get() {
        if (instance == null) instance = new Config();
        return instance;
    }
}
System.out.println(Config.get() == Config.get()); // true
// From another class: new Config();   // ❌ Config() has private access in Config
```

**What changed:** Java blocks `new` at compile time with one keyword; JS needs a runtime check.

## 4. Identity vs contents

**JavaScript**
```js
const a = { x: 1 };
const b = { x: 1 };
console.log(a === b);                                   // false — different objects
console.log(a === a);                                   // true
// no built-in "equals" — compare fields yourself
console.log(a.x === b.x);                               // true
console.log(JSON.stringify(a) === JSON.stringify(b));   // true (quick hack, order-sensitive)
```

**Java**
```java
record P(int x) { }      // records get equals() for free
P a = new P(1);
P b = new P(1);
System.out.println(a == b);       // false — different objects
System.out.println(a.equals(b));  // true  — same contents
```

**What changed:** Java has a standard `equals()` method that every class can override; JS only has identity (`===`) and you write the comparison yourself.

## 5. The four pillars — where each one lives

**JavaScript**
```js
class Shape {                       // abstraction: callers only know area()
  area() { throw new Error("not implemented"); }
}
class Circle extends Shape {        // inheritance
  #r;                               // encapsulation: truly private field
  constructor(r) { super(); this.#r = r; }
  area() { return Math.round(Math.PI * this.#r ** 2); } // polymorphism: override
}
class Square extends Shape {
  #s;
  constructor(s) { super(); this.#s = s; }
  area() { return this.#s * this.#s; }
}
for (const s of [new Circle(1), new Square(2)]) console.log(s.area()); // 3, then 4
```

**Java**
```java
abstract class Shape {                      // abstraction
    abstract long area();
}
class Circle extends Shape {                // inheritance
    private final double r;                 // encapsulation
    Circle(double r) { this.r = r; }
    long area() { return Math.round(Math.PI * r * r); } // polymorphism
}
class Square extends Shape {
    private final int s;
    Square(int s) { this.s = s; }
    long area() { return s * s; }
}
for (Shape s : List.of(new Circle(1), new Square(2))) System.out.println(s.area()); // 3, then 4
```

**What changed:** same four ideas; Java adds keywords (`abstract`, `private`) the compiler enforces, JS relies on `#private` and runtime errors.

## 6. Composition ("has-a") and records

**JavaScript**
```js
class Engine { start() { return "vroom"; } }
class Car {
  #engine = new Engine();               // composition: Car owns its Engine
  drive() { return this.#engine.start(); }
}
console.log(new Car().drive());         // vroom

// immutable data carrier
const pt = Object.freeze({ x: 1, y: 2 });
try {
  pt.x = 99;                            // modules/classes are strict → TypeError
} catch (e) {
  console.log(e.constructor.name);      // TypeError
}
console.log(pt);                        // { x: 1, y: 2 }
```

**Java**
```java
class Engine { String start() { return "vroom"; } }
class Car {
    private final Engine engine = new Engine();   // composition
    String drive() { return engine.start(); }
}
System.out.println(new Car().drive());            // vroom

record Pt(int x, int y) { }                       // immutable data carrier
Pt pt = new Pt(1, 2);
// pt.x = 99;                                     // ❌ cannot assign a value to final variable x
System.out.println(pt);                           // Pt[x=1, y=2]
```

**What changed:** composition looks identical; for data classes Java's `record` also generates the constructor, getters, `equals`, `hashCode` and `toString`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Blueprint | `class` (or none — object literals) | `class` (required) |
| Constructors | one, with default params | overloaded; default only if none written |
| Private constructor | runtime token check | `private Point()` |
| Equality | `===` identity only | `==` identity, `equals()` contents |
| Pillars | `#private`, `extends`, overriding, throw-in-base | `private`, `extends`, `@Override`, `abstract` |
| Data carrier | `Object.freeze({...})` | `record` |
