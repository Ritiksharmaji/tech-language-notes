# super Keyword — JavaScript vs Java

> Companion to [03-super-keyword.md](../../geeksforgeeks-notes/05-oop-concepts/03-super-keyword.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Call parent constructor | `super(args)` — before any `this` use | `super(args)` — must be the **first statement** |
| Forgetting it | `ReferenceError` at runtime | compiler inserts `super()`; error if parent has none |
| Skipping the child constructor | auto `constructor(...args) { super(...args) }` | auto `Child() { super(); }` — **no args forwarded** |
| Parent's method | `super.m()` | `super.m()` |
| Parent's field | ❌ fields live on the one object — no separate "parent field" | `super.x` (field hiding) |
| `super` in static methods | ✅ calls parent's static | ❌ use `Parent.m()` |
| Pick a default from an interface | ❌ | `A.super.m()` |

## 1. Calling the parent constructor

**JavaScript**
```js
class Animal {
  constructor(name) { this.name = name; }
}
class Dog extends Animal {
  constructor(name, breed) {
    super(name);              // must run before touching this
    this.breed = breed;
  }
}
console.log(new Dog("Tommy", "pug")); // Dog { name: 'Tommy', breed: 'pug' }

class BadDog extends Animal {
  constructor(name) {
    try { this.x = 1; } catch (e) { console.log(e.constructor.name); } // ReferenceError
    super(name);
  }
}
new BadDog("Rex");
```

**Java**
```java
class Animal {
    String name;
    Animal(String name) { this.name = name; }
}
class Dog extends Animal {
    String breed;
    Dog(String name, String breed) {
        super(name);          // first statement — always
        this.breed = breed;
    }
}
Dog d = new Dog("Tommy", "pug");
System.out.println(d.name + " " + d.breed); // Tommy pug
// class Cat extends Animal { Cat() { } }
//   ❌ constructor Animal in class Animal cannot be applied to given types
//      (the compiler inserted super() but Animal has no no-arg constructor)
```

**What changed:** Java checks the parent call at compile time and auto-inserts `super()`; JS only fails at runtime when `this` is touched first.

## 2. Leaving out the child constructor

**JavaScript**
```js
class Animal {
  constructor(name) { this.name = name; }
}
class Cat extends Animal { }      // gets constructor(...args) { super(...args); }
console.log(new Cat("Kitty").name); // Kitty — the argument was forwarded
```

**Java**
```java
class Animal {
    String name = "unknown";
    Animal() { }
    Animal(String name) { this.name = name; }
}
class Cat extends Animal { }       // gets Cat() { super(); } — nothing forwarded
System.out.println(new Cat().name); // unknown
// new Cat("Kitty");               // ❌ constructor Cat in class Cat cannot be applied to given types
```

**What changed:** JS's implicit constructor passes all args up; Java's default constructor takes none, so you must write `Cat(String n) { super(n); }` yourself.

## 3. `super.method()` — extend the parent's version

Same in both languages.

**JavaScript**
```js
class Report {
  render() { return "header"; }
}
class SalesReport extends Report {
  render() { return super.render() + " + sales table"; }
}
console.log(new SalesReport().render()); // header + sales table
```

**Java**
```java
class Report {
    String render() { return "header"; }
}
class SalesReport extends Report {
    @Override String render() { return super.render() + " + sales table"; }
}
System.out.println(new SalesReport().render()); // header + sales table
```

**What changed:** nothing but `@Override` — in both languages `super.m()` skips dynamic dispatch and calls the parent's body directly.

## 4. Same-named fields — Java hides, JS overwrites

**JavaScript**
```js
class Parent { label = "parent"; }
class Child extends Parent {
  label = "child";                 // same property on the SAME object — overwrites
  show() { return [this.label, super.label]; }
}
console.log(new Child().show());   // [ 'child', undefined ] — super only sees the prototype, not fields
```

**Java**
```java
class Parent { String label = "parent"; }
class Child extends Parent {
    String label = "child";        // a second, separate field (hides the parent's)
    String show() { return this.label + " / " + super.label; }
}
System.out.println(new Child().show()); // child / parent
```

**What changed:** a Java object really carries two `label` fields; a JS object has one `label` property, so `super.label` can't reach a "parent copy".

## 5. Overridable method called from the parent constructor

A trap in **both** languages: the child's override runs before the child's fields are set.

**JavaScript**
```js
class Base {
  constructor() { this.describe(); }
  describe() { console.log("base"); }
}
class Item extends Base {
  title = "Pen";                     // set AFTER super() returns
  describe() { console.log("title =", this.title); }
}
new Item();                          // title = undefined
```

**Java**
```java
class Base {
    Base() { describe(); }
    void describe() { System.out.println("base"); }
}
class Item extends Base {
    String title = "Pen";            // set AFTER super() returns
    @Override void describe() { System.out.println("title = " + title); }
}
new Item();                          // title = null
```

**What changed:** only the "empty" value — `undefined` in JS, `null` (or `0`/`false`) in Java. Avoid calling overridable methods from constructors in both.

## 6. `super` in static methods and with interfaces

**JavaScript**
```js
class Base {
  static create() { return "Base.create"; }
}
class Sub extends Base {
  static create() { return super.create() + " → Sub.create"; } // allowed in static
}
console.log(Sub.create()); // Base.create → Sub.create
```

**Java**
```java
class Base {
    static String create() { return "Base.create"; }
}
class Sub extends Base {
    static String create() { return Base.create() + " → Sub.create"; }
    // static String bad() { return super.create(); }
    //   ❌ non-static variable super cannot be referenced from a static context
}
System.out.println(Sub.create()); // Base.create → Sub.create

interface A { default String hi() { return "A"; } }
interface B { default String hi() { return "B"; } }
class C implements A, B {
    public String hi() { return A.super.hi() + B.super.hi(); } // pick each default explicitly
}
System.out.println(new C().hi()); // AB
```

**What changed:** JS allows `super` in static methods; Java doesn't, but adds `Interface.super.m()` for choosing between conflicting default methods (JS has no interfaces).

## Summary

| Use | JavaScript | Java |
|---|---|---|
| Parent constructor | `super(args)` before `this` | `super(args)` first statement, or implicit `super()` |
| Implicit child constructor | forwards all args | no-arg, forwards nothing |
| Parent method | `super.m()` | `super.m()` |
| Parent field | not possible (one property) | `super.x` |
| Static | `super.m()` works | `Parent.m()` |
| Interface default | — | `A.super.m()` |
