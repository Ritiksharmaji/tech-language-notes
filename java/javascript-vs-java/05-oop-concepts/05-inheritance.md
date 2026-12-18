# Inheritance — JavaScript vs Java

> Companion to [05-inheritance.md](../../geeksforgeeks-notes/05-oop-concepts/05-inheritance.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Keyword | `extends` | `extends` (class), `implements` (interfaces) |
| Under the hood | prototype chain | class hierarchy checked by the compiler |
| Root of everything | `Object.prototype` | `java.lang.Object` |
| Parents per class | one | one class + any number of interfaces |
| Multiple inheritance | ❌ — mixins as a workaround | ❌ for classes — interfaces with `default` methods |
| Override check | none — a typo silently adds a new method | `@Override` → compile error on typos |
| Block subclassing | ❌ (runtime `new.target` check) | `final class`, `sealed ... permits` |
| Static methods | inherited **and** dynamic (`this` = calling class) | inherited but **hidden**, chosen by reference type |

## 1. Basic `extends`

**JavaScript**
```js
class Animal {
  constructor(name) { this.name = name; }
  eat() { return this.name + " eats"; }
}
class Dog extends Animal {
  bark() { return this.name + " barks"; }
}
const d = new Dog("Tommy");
console.log(d.eat(), "|", d.bark());              // Tommy eats | Tommy barks
console.log(d instanceof Animal);                 // true
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype); // true — the prototype chain
```

**Java**
```java
class Animal {
    String name;
    Animal(String name) { this.name = name; }
    String eat() { return name + " eats"; }
}
class Dog extends Animal {
    Dog(String name) { super(name); }
    String bark() { return name + " barks"; }
}
Dog d = new Dog("Tommy");
System.out.println(d.eat() + " | " + d.bark());   // Tommy eats | Tommy barks
System.out.println(d instanceof Animal);          // true
System.out.println(Dog.class.getSuperclass().getSimpleName());          // Animal
System.out.println(Animal.class.getSuperclass().getName());             // java.lang.Object
```

**What changed:** same keyword and same "is-a" idea; Java also requires the child to write its own constructor when the parent has no no-arg one.

## 2. Multiple inheritance — mixins vs interfaces

**JavaScript**
```js
// mixin = function that takes a class and returns a subclass with extra methods
const Swimmer = (Base) => class extends Base { swim() { return this.name + " swims"; } };
const Flyer   = (Base) => class extends Base { fly()  { return this.name + " flies"; } };

class Bird { constructor(name) { this.name = name; } }
class Duck extends Flyer(Swimmer(Bird)) { }

const duck = new Duck("Donald");
console.log(duck.swim(), "|", duck.fly()); // Donald swims | Donald flies
```

**Java**
```java
interface Swimmer { String name(); default String swim() { return name() + " swims"; } }
interface Flyer   { String name(); default String fly()  { return name() + " flies"; } }

class Bird { private final String n; Bird(String n) { this.n = n; } public String name() { return n; } }
class Duck extends Bird implements Swimmer, Flyer {
    Duck(String n) { super(n); }
}
Duck duck = new Duck("Donald");
System.out.println(duck.swim() + " | " + duck.fly()); // Donald swims | Donald flies
// class Duck extends Bird, Fish { }   // ❌ '{' expected — only one superclass allowed
```

**What changed:** neither language lets a class have two parent classes; JS stacks mixin subclasses, Java implements several interfaces whose `default` methods carry the shared behaviour (but never state).

## 3. Overriding — and catching typos

**JavaScript**
```js
class Shape {
  area() { return 0; }
}
class Square extends Shape {
  constructor(s) { super(); this.s = s; }
  aera() { return this.s * this.s; }   // typo! nothing complains
}
console.log(new Square(3).area());     // 0 — the parent's version still runs
```

**Java**
```java
class Shape {
    double area() { return 0; }
}
class Square extends Shape {
    double s;
    Square(double s) { this.s = s; }
    @Override double area() { return s * s; }
    // @Override double aera() { return s * s; }
    //   ❌ method does not override or implement a method from a supertype
}
System.out.println(new Square(3).area()); // 9.0
```

**What changed:** `@Override` turns a silent wrong-method bug into a compile error; JS has no equivalent.

## 4. Stopping inheritance — `final` and `sealed`

**JavaScript**
```js
class Money {
  constructor() {
    if (new.target !== Money) throw new TypeError("Money is final"); // runtime-only guard
  }
}
class Fake extends Money { }           // declaring is allowed...
try {
  new Fake();                          // ...creating fails
} catch (e) {
  console.log(e.message);              // Money is final
}
```

**Java**
```java
final class Money { }
// class Fake extends Money { }        // ❌ cannot inherit from final Money

sealed interface Shape permits Circle, Rect { }
record Circle(double r) implements Shape { }
record Rect(double w, double h) implements Shape { }
// record Tri() implements Shape { }   // ❌ class is not allowed to extend sealed class: Shape

Shape s = new Rect(2, 3);
System.out.println(s instanceof Rect r ? r.w() * r.h() : 0); // 6.0
```

**What changed:** Java can forbid or whitelist subclasses at compile time (`final`, `sealed`); JS can only throw at construction time.

## 5. Static members — dynamic in JS, hidden in Java

**JavaScript**
```js
class Animal {
  static kind() { return "animal kingdom"; }
  static describe() { return "I am " + this.kind(); } // this = whichever class called
}
class Dog extends Animal {
  static kind() { return "dog family"; }
}
console.log(Dog.describe());            // I am dog family
console.log(Object.getPrototypeOf(Dog) === Animal); // true — classes themselves are chained
```

**Java**
```java
class Animal {
    static String kind() { return "animal kingdom"; }
    static String describe() { return "I am " + kind(); } // always Animal.kind()
}
class Dog extends Animal {
    static String kind() { return "dog family"; }     // hides, doesn't override
}
System.out.println(Dog.describe());     // I am animal kingdom
Animal ref = new Dog();
System.out.println(ref.kind());         // animal kingdom — picked by the reference type
```

**What changed:** JS static methods are inherited with dynamic `this`, so they behave polymorphically; Java static methods are resolved at compile time and are never polymorphic.

## 6. Checking the type — `instanceof` and pattern matching

**JavaScript**
```js
class Animal { }
class Dog extends Animal { bark() { return "woof"; } }
class Cat extends Animal { }

for (const a of [new Dog(), new Cat()]) {
  if (a instanceof Dog) console.log(a.bark());   // woof — no cast needed
  else console.log(a.constructor.name);          // Cat
}
```

**Java**
```java
class Animal { }
class Dog extends Animal { String bark() { return "woof"; } }
class Cat extends Animal { }

for (Animal a : List.of(new Dog(), new Cat())) {
    if (a instanceof Dog d) System.out.println(d.bark());   // woof — d is already a Dog
    else System.out.println(a.getClass().getSimpleName());  // Cat
    // a.bark();   // ❌ cannot find symbol — the variable's type is Animal
}
```

**What changed:** Java checks methods against the declared type, so you need the `instanceof Dog d` pattern (or a cast) before calling `bark()`; JS just calls it.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Single inheritance | `extends` | `extends` |
| Many "parents" | mixin functions | `implements A, B` + default methods |
| Safe override | — | `@Override` |
| Forbid subclassing | `new.target` runtime check | `final`, `sealed ... permits` |
| Static methods | inherited, polymorphic | hidden, chosen by reference type |
| Type check | `instanceof` | `instanceof Dog d` (pattern) |
