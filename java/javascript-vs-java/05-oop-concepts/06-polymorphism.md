# Polymorphism — JavaScript vs Java

> Companion to [06-polymorphism.md](../../geeksforgeeks-notes/05-oop-concepts/06-polymorphism.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Runtime polymorphism (overriding) | ✅ | ✅ |
| Compile-time polymorphism (overloading) | ❌ — the last function with a name wins | ✅ chosen by declared argument types |
| What may be called on a variable | anything — checked at runtime | only methods of the **declared** type |
| Needs a shared parent type | ❌ duck typing — any object with the method | ✅ common class or interface |
| Fields | one property per object — "polymorphic" by accident | not polymorphic — picked by reference type |
| Casts | none | upcast implicit; downcast may throw `ClassCastException` |

## 1. Overriding — the same in both

**JavaScript**
```js
class Payment { pay(n) { return "paid " + n; } }
class Upi extends Payment { pay(n) { return "UPI " + n; } }
class Card extends Payment { pay(n) { return "Card " + n; } }

const methods = [new Payment(), new Upi(), new Card()];
for (const m of methods) console.log(m.pay(100)); // paid 100, UPI 100, Card 100
```

**Java**
```java
class Payment { String pay(int n) { return "paid " + n; } }
class Upi extends Payment { @Override String pay(int n) { return "UPI " + n; } }
class Card extends Payment { @Override String pay(int n) { return "Card " + n; } }

List<Payment> methods = List.of(new Payment(), new Upi(), new Card());
for (Payment m : methods) System.out.println(m.pay(100)); // paid 100, UPI 100, Card 100
```

**What changed:** nothing in behaviour — in both languages the **object's** class decides which body runs.

## 2. Overloading — Java has it, JS doesn't

**JavaScript**
```js
// two functions with one name: the second simply replaces the first
class Printer {
  show(x) { return "first"; }
  show(x, y) { return "second"; }
}
console.log(new Printer().show(1));     // second

// the JS way: one function that inspects its arguments
function area(a, b) {
  if (b === undefined) return a * a;    // square
  return a * b;                         // rectangle
}
console.log(area(3), area(2, 5));       // 9 10
```

**Java**
```java
class Calc {
    int area(int side) { return side * side; }
    int area(int w, int h) { return w * h; }
    double area(double r) { return Math.PI * r * r; }
    // double area(int side) { ... }  // ❌ method area(int) is already defined in class Calc
    //                                //    (return type alone doesn't make an overload)
}
Calc c = new Calc();
System.out.println(c.area(3) + " " + c.area(2, 5)); // 9 10
System.out.printf("%.2f%n", c.area(1.0));          // 3.14
```

**What changed:** Java picks a separate method body by parameter count/types at compile time; JS keeps one function per name and branches on `arguments` / `typeof` at runtime.

## 3. Overloads are picked by the declared type, not the object

**JavaScript**
```js
// JS can only look at the runtime value
function describe(x) {
  return typeof x === "string" ? "string version" : "object version";
}
const o = "hi";
console.log(describe(o));       // string version
```

**Java**
```java
class Describer {
    static String describe(Object x) { return "object version"; }
    static String describe(String x) { return "string version"; }
    static String show(int x) { return "int"; }
    static String show(Character x) { return "Character"; }
}
Object o = "hi";
System.out.println(Describer.describe(o));          // object version — declared type is Object
System.out.println(Describer.describe((String) o)); // string version
System.out.println(Describer.show('A'));            // int — widening beats boxing
```

**What changed:** Java overload choice is fixed at compile time from the variable's declared type; JS has only runtime checks, so it always sees the real value.

## 4. Duck typing vs a shared type

**JavaScript**
```js
// no common parent needed — anything with draw() works
const circle = { draw: () => "○" };
const label = { draw: () => "Hello" };
class Square { draw() { return "□"; } }
for (const thing of [circle, label, new Square()]) console.log(thing.draw()); // ○, Hello, □
```

**Java**
```java
interface Drawable { String draw(); }
class Square implements Drawable { public String draw() { return "□"; } }
Drawable circle = () -> "○";                  // lambda implements the interface
Drawable label = () -> "Hello";
for (Drawable d : List.of(circle, label, new Square())) System.out.println(d.draw()); // ○, Hello, □
```

**What changed:** Java needs every object to share a declared type (`Drawable`) before it can be used polymorphically; JS only cares that the method exists when it's called.

## 5. Fields are not polymorphic in Java

**JavaScript**
```js
class Payment { label = "payment"; }
class Upi extends Payment { label = "upi"; }   // overwrites the same property
const q = new Upi();
console.log(q.label);                           // upi
```

**Java**
```java
class Payment { String label = "payment"; String getLabel() { return label; } }
class Upi extends Payment {
    String label = "upi";                       // a second field that hides the first
    @Override String getLabel() { return label; }
}
Payment q = new Upi();
System.out.println(q.label);      // payment — field chosen by reference type
System.out.println(q.getLabel()); // upi     — method chosen by object type
```

**What changed:** JS objects have one property per name, so the child's value wins; Java keeps both fields and picks by reference type — use methods if you want polymorphic behaviour.

## 6. Upcasting and downcasting

**JavaScript**
```js
class Animal { }
class Dog extends Animal { bark() { return "woof"; } }
class Cat extends Animal { }

const a = new Cat();
try {
  a.bark();                                  // no cast exists; it just fails at call time
} catch (e) {
  console.log(e.constructor.name);           // TypeError
}
```

**Java**
```java
class Animal { }
class Dog extends Animal { String bark() { return "woof"; } }
class Cat extends Animal { }

Animal a = new Cat();                        // upcast: implicit, always safe
try {
    Dog d = (Dog) a;                         // downcast: compiles, fails at runtime
} catch (ClassCastException e) {
    System.out.println("ClassCastException");  // ClassCastException
}
if (a instanceof Dog d) {
    System.out.println(d.bark());
} else {
    System.out.println("not a dog");         // not a dog
}
```

**What changed:** Java makes you cast to reach child-only methods and checks the cast at runtime; JS has no casts — a missing method is a `TypeError` when called.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Overriding | ✅ runtime dispatch | ✅ runtime dispatch |
| Overloading | ❌ one function, check args | ✅ by parameter list, at compile time |
| Common type needed | ❌ duck typing | ✅ class / interface |
| Fields | child value wins | chosen by reference type |
| Wrong-type call | `TypeError` at call | compile error, or `ClassCastException` on a bad cast |
