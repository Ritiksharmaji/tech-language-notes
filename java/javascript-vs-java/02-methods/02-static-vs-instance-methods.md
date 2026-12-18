# Static Methods vs Instance Methods — JavaScript vs Java

> Companion to [02-static-vs-instance-methods.md](../../geeksforgeeks-notes/02-methods/02-static-vs-instance-methods.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Keyword | `static` inside a `class` | `static` |
| Call a static | `ClassName.m()` only | `ClassName.m()` (or via an instance — legal but misleading) |
| `this` in a static | the **class itself** | not available — compile error |
| Static calling instance member | `undefined` / TypeError at runtime | compile error `non-static ... cannot be referenced from a static context` |
| Static inherited by subclass | yes, and `this` follows the subclass | yes, but **hidden**, not overridden |
| Static methods on interfaces | no interfaces | yes (Java 8+), called via interface name only |

## 1. Declaring and calling both kinds

**JavaScript**
```js
class Student {
  static count = 0;
  constructor(name) { this.name = name; Student.count++; }
  greet() { return `Hi, I'm ${this.name}`; }        // instance
  static total() { return `${Student.count} students`; } // static
}

const s = new Student("Asha");
new Student("Ravi");
console.log(s.greet());       // Hi, I'm Asha
console.log(Student.total()); // 2 students
console.log(typeof s.total);  // undefined — statics are NOT reachable through instances
```

**Java**
```java
class Student {
    static int count = 0;
    String name;
    Student(String name) { this.name = name; count++; }
    String greet() { return "Hi, I'm " + name; }          // instance
    static String total() { return count + " students"; } // static
}

Student s = new Student("Asha");
new Student("Ravi");
System.out.println(s.greet());       // Hi, I'm Asha
System.out.println(Student.total()); // 2 students
System.out.println(s.total());       // 2 students — compiles, but reads as if it used s
```

**What changed:** same split, but Java lets you call a static through an object (IDEs warn); JS doesn't.

## 2. What a static method can't touch

**JavaScript**
```js
class Counter {
  value = 5;
  static show() {
    return this.value; // `this` is the class Counter, which has no `value`
  }
  static showFor(c) { return c.value; } // pass an object in instead
}
console.log(Counter.show());                 // undefined
console.log(Counter.showFor(new Counter())); // 5
```

**Java**
```java
class Counter {
    int value = 5;
    // static int show() { return value; }
    // ❌ non-static variable value cannot be referenced from a static context
    // static int show2() { return this.value; }
    // ❌ non-static variable this cannot be referenced from a static context
    static int showFor(Counter c) { return c.value; }   // OK — explicit object
}
System.out.println(Counter.showFor(new Counter())); // 5
```

**What changed:** JS gives you a silent `undefined`; Java refuses to compile. The rule is "no implicit `this`" — an explicit object works in both.

## 3. `main` and the "static context" trap

**JavaScript**
```js
// A Node script's top level is not inside any class, so any function can be called.
function helper() { return "helped"; }
console.log(helper()); // helped
```

**Java**
```java
public class Main {
    String helper() { return "helped"; }            // instance method
    static String staticHelper() { return "static helped"; }

    public static void main(String[] args) {
        // System.out.println(helper());
        // ❌ non-static method helper() cannot be referenced from a static context
        System.out.println(new Main().helper());     // helped — make an object first
        System.out.println(staticHelper());          // static helped
    }
}
```

**What changed:** Java's entry point is a `static` method, so helpers called from it must be `static` too (or called on an object).

## 4. Inheritance: JS statics follow `this`, Java statics are hidden

**JavaScript**
```js
class Parent {
  static describe() { return "Parent"; }
  static hello() { return "hello from " + this.describe(); } // `this` = class it was called on
  speak() { return "parent speaks"; }
}
class Child extends Parent {
  static describe() { return "Child"; }
  speak() { return "child speaks"; }
}
console.log(Child.hello());  // hello from Child — dynamic, like overriding
const p = new Child();
console.log(p.speak());      // child speaks
```

**Java**
```java
class Parent {
    static String describe() { return "Parent"; }
    String speak() { return "parent speaks"; }
}
class Child extends Parent {
    static String describe() { return "Child"; }   // HIDES Parent.describe
    @Override String speak() { return "child speaks"; } // OVERRIDES
}

Parent p = new Child();
System.out.println(p.describe()); // Parent — chosen by declared type (compile time)
System.out.println(p.speak());    // child speaks — chosen by real object (run time)
```

**What changed:** JS static methods are ordinary functions on the class object, so `this` dispatch makes them behave polymorphically. Java static methods are bound at compile time — no polymorphism.

## 5. Static factories and utility classes

**JavaScript**
```js
// built-ins
console.log(Array.of(1, 2, 3)); // [ 1, 2, 3 ]
console.log(Number.parseInt("42") + 1); // 43

// your own factory
class Money {
  constructor(paise) { this.paise = paise; }
  static ofRupees(r) { return new Money(r * 100); }
}
console.log(Money.ofRupees(5).paise); // 500
```

**Java**
```java
System.out.println(List.of(1, 2, 3));            // [1, 2, 3]
System.out.println(Integer.parseInt("42") + 1);  // 43

class Money {
    final long paise;
    private Money(long paise) { this.paise = paise; } // force callers to use the factory
    static Money ofRupees(long r) { return new Money(r * 100); }
}
System.out.println(Money.ofRupees(5).paise); // 500
```

**What changed:** same pattern; Java can also make the constructor `private` so the factory is the only way in. (JS has `#private` fields/methods but no private constructors.)

## 6. Static methods on interfaces (Java only)

**JavaScript**
```js
// JS has no interfaces. The closest thing: a plain object or module of helper functions.
const Shape = {
  unitSquareArea() { return 1; },
};
console.log(Shape.unitSquareArea()); // 1
```

**Java**
```java
interface Shape {
    double area();
    static Shape unitSquare() { return () -> 1.0; }  // static method on an interface
}
class Circle implements Shape {
    public double area() { return 3.14; }
}
System.out.println(Shape.unitSquare().area()); // 1.0
// Circle.unitSquare();  // ❌ cannot find symbol — interface statics aren't inherited
```

**What changed:** Java interfaces can carry static helpers, reachable only through the interface name.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Declare | `static m() {}` in a class | `static T m() {}` |
| Call via instance | not possible (`undefined`) | possible, discouraged |
| `this` in static | the class | compile error |
| Using instance field in static | silent `undefined` | compile error |
| Subclass redefines static | behaves polymorphically via `this` | hidden — declared type decides |
| Entry point | top-level script | `public static void main` |
| Private constructor + factory | not available | common pattern |
