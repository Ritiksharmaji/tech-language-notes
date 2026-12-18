# Class vs Interface — JavaScript vs Java

> Companion to [02-class-vs-interface.md](../../geeksforgeeks-notes/06-interfaces/02-class-vs-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JS `class` | Java `class` | Java `interface` |
|---|---|---|---|
| `new` it | ✅ | ✅ (unless `abstract`) | ❌ |
| Constructor | ✅ | ✅ | ❌ |
| Per-object fields | ✅ | ✅ | ❌ — constants only |
| Inherit from | one class | one class | many interfaces |
| Method bodies | ✅ | ✅ | `default` / `static` / `private` only |
| `protected` / `final` methods | ❌ | ✅ | ❌ |
| Role | everything | an entity with data + behaviour | a capability many classes can share |

JS has only the first column — there is no separate "interface" construct at run time.

## 1. Creating objects — you can't `new` an interface

**JavaScript**
```js
class Greeter {
  greet(name) { return `Hello ${name}`; }
}
console.log(new Greeter().greet("Asha")); // Hello Asha

// a "contract-only" class can still be instantiated — nothing stops it
class Shape { area() { throw new Error("not implemented"); } }
const s = new Shape();
console.log(s instanceof Shape);           // true
```

**Java**
```java
class Greeter { String greet(String name) { return "Hello " + name; } }
interface Shape { double area(); }

System.out.println(new Greeter().greet("Asha"));   // Hello Asha
// new Shape();   ❌ Shape is abstract; cannot be instantiated

Shape square = new Shape() {                        // anonymous class implementing it
    public double area() { return 4 * 4; }
};
Shape circle = () -> Math.PI;                       // or a lambda (one abstract method)
System.out.println(square.area());                  // 16.0
System.out.println(circle.area() > 3);              // true
```

**What changed:** an interface is not a blueprint for objects — something else (a class, anonymous class or lambda) has to supply the bodies.

## 2. State — fields vs constants

**JavaScript**
```js
class Counter {
  count = 0;                         // per-object state
  static LIMIT = 3;                  // shared value
  inc() { return ++this.count; }
}
const a = new Counter(), b = new Counter();
a.inc(); a.inc();
console.log(a.count, b.count, Counter.LIMIT); // 2 0 3
```

**Java**
```java
class Counter {
    int count;                               // per-object, defaults to 0
    Counter() { }                            // constructors only in classes
    int inc() { return ++count; }
}
interface Limits {
    int LIMIT = 3;                           // implicitly public static final
    // int size;   ❌ = expected — interface fields must be initialised
}
Counter a = new Counter(), b = new Counter();
a.inc(); a.inc();
System.out.println(a.count + " " + b.count + " " + Limits.LIMIT);   // 2 0 3
// Limits.LIMIT = 4;   ❌ cannot assign a value to final variable LIMIT
```

**What changed:** only classes carry per-object data. Interface "fields" are shared constants — which is why interfaces can't have constructors.

## 3. One parent class, many interfaces

**JavaScript**
```js
class Animal { breathe() { return "breathing"; } }
// class Duck extends Animal, Swimmer {}   // SyntaxError — one parent only
const Swimmer = { swim() { return "swimming"; } };
const Flyer   = { fly()  { return "flying"; } };

class Duck extends Animal {}
Object.assign(Duck.prototype, Swimmer, Flyer);   // mixins as a workaround
const d = new Duck();
console.log(d.breathe(), d.swim(), d.fly());     // breathing swimming flying
```

**Java**
```java
class Animal { String breathe() { return "breathing"; } }
interface Swimmer { default String swim() { return "swimming"; } }
interface Flyer   { default String fly()  { return "flying"; } }

class Duck extends Animal implements Swimmer, Flyer { }   // extends first, then implements
// class Duck2 extends Animal, Object { }   ❌ '{' expected — only one class after extends

Duck d = new Duck();
System.out.println(d.breathe() + " " + d.swim() + " " + d.fly()); // breathing swimming flying
System.out.println((d instanceof Swimmer) + " " + (d instanceof Flyer)); // true true
```

**What changed:** Java gives a class one parent for **state and code** (IS-A) and any number of interfaces for **capabilities** (CAN-DO); JS has only the single parent plus informal mixins.

## 4. The middle ground — abstract class

**JavaScript**
```js
class Employee {
  constructor(name) {
    if (new.target === Employee) throw new TypeError("abstract");
    this.name = name;                         // shared state
  }
  pay() { throw new Error("subclass must implement pay()"); }
  payslip() { return `${this.name}: ₹${this.pay()}`; }
}
class Intern extends Employee { pay() { return 15000; } }
console.log(new Intern("Ravi").payslip()); // Ravi: ₹15000
```

**Java**
```java
abstract class Employee {
    final String name;                                  // state — interfaces can't do this
    Employee(String name) { this.name = name; }         // constructor — interfaces can't do this
    abstract int pay();                                 // left for subclasses
    String payslip() { return name + ": ₹" + pay(); }
}
class Intern extends Employee {
    Intern(String n) { super(n); }
    int pay() { return 15000; }
}
System.out.println(new Intern("Ravi").payslip());    // Ravi: ₹15000
```

**What changed:** an abstract class = a class with holes. Pick it when implementations share **state**; pick an interface when unrelated classes share only a **capability**.

## 5. Records and enums can implement interfaces too

**JavaScript**
```js
// any object can "implement" a shape, including frozen enum-like objects
const Op = Object.freeze({
  ADD: { apply: (a, b) => a + b },
  MUL: { apply: (a, b) => a * b },
});
console.log(Op.ADD.apply(2, 3), Op.MUL.apply(2, 3)); // 5 6
```

**Java**
```java
interface Priced { int price(); }

record Item(String name, int price) implements Priced { }   // record's price() satisfies the contract

enum Op implements IntBinaryOperator {
    ADD { public int applyAsInt(int a, int b) { return a + b; } },
    MUL { public int applyAsInt(int a, int b) { return a * b; } };
}

Priced p = new Item("pen", 20);
System.out.println(p.price());                                   // 20
System.out.println(Op.ADD.applyAsInt(2, 3) + " " + Op.MUL.applyAsInt(2, 3)); // 5 6
```

**What changed:** any kind of Java type — class, record, enum — can join a contract with `implements`.

## Summary

| Question | JavaScript | Java |
|---|---|---|
| Need objects with data? | `class` | `class` (or `record`) |
| Need a contract only? | convention / docs / TypeScript | `interface` |
| Instantiate the contract? | nothing prevents it | ❌ compile error |
| Constructors / instance fields | in classes | classes only |
| Parents | one class | one class + many interfaces |
| Shared code with state | base class | abstract class |
| Shared code without state | mixins | `default` methods |
| Order of keywords | `extends` | `extends` before `implements` |
