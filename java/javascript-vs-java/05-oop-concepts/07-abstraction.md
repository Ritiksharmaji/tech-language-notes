# Abstraction — JavaScript vs Java

> Companion to [07-abstraction.md](../../geeksforgeeks-notes/05-oop-concepts/07-abstraction.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| `abstract` keyword | ❌ | ✅ for classes and methods |
| Block `new BaseClass()` | runtime check with `new.target` | compile error |
| Abstract method | a method that throws "not implemented" | `abstract void start();` — no body |
| Forgetting to implement it | error only when called | compile error in the subclass |
| `interface` | ❌ — duck typing (TypeScript adds it at compile time only) | ✅ real runtime type |
| Quick one-off implementation | object literal `{ start() {...} }` | anonymous class or lambda |

## 1. A class that can't be instantiated

**JavaScript**
```js
class Vehicle {
  constructor() {
    if (new.target === Vehicle) throw new TypeError("Vehicle is abstract");
  }
}
class Bike extends Vehicle { }
console.log(new Bike() instanceof Vehicle); // true
try {
  new Vehicle();
} catch (e) {
  console.log(e.message);                   // Vehicle is abstract
}
```

**Java**
```java
abstract class Vehicle { }
class Bike extends Vehicle { }
System.out.println(new Bike() instanceof Vehicle); // true
// new Vehicle();   // ❌ Vehicle is abstract; cannot be instantiated
```

**What changed:** one keyword in Java, checked before the program runs; JS needs a hand-written runtime guard.

## 2. Abstract methods — "you must implement this"

**JavaScript**
```js
class Vehicle {
  start() { throw new Error(this.constructor.name + " must implement start()"); }
}
class Car extends Vehicle { start() { return "Car: key turned"; } }
class Truck extends Vehicle { }          // forgot start() — no error yet

console.log(new Car().start());          // Car: key turned
try {
  new Truck().start();                   // found only when it runs
} catch (e) {
  console.log(e.message);                // Truck must implement start()
}
```

**Java**
```java
abstract class Vehicle {
    abstract String start();             // no body
}
class Car extends Vehicle {
    String start() { return "Car: key turned"; }
}
// class Truck extends Vehicle { }
//   ❌ Truck is not abstract and does not override abstract method start() in Vehicle
System.out.println(new Car().start());   // Car: key turned
```

**What changed:** Java refuses to compile a concrete subclass that forgets an abstract method; JS finds out only when that method is called.

## 3. Template method — shared steps, abstract hooks

**JavaScript**
```js
class Report {
  build() {                                  // the fixed recipe
    return [this.header(), this.body(), "-- end --"].join(" | ");
  }
  header() { return "REPORT"; }
  body() { throw new Error("body() not implemented"); }
}
class SalesReport extends Report {
  body() { return "sales: 42"; }
}
console.log(new SalesReport().build());     // REPORT | sales: 42 | -- end --
```

**Java**
```java
abstract class Report {
    private final String title;
    Report(String title) { this.title = title; }   // abstract classes can have constructors
    final String build() {                          // final: subclasses can't change the recipe
        return String.join(" | ", title, body(), "-- end --");
    }
    protected abstract String body();
}
class SalesReport extends Report {
    SalesReport() { super("REPORT"); }
    protected String body() { return "sales: 42"; }
}
System.out.println(new SalesReport().build()); // REPORT | sales: 42 | -- end --
```

**What changed:** same pattern; Java can also mark the recipe `final` and the hook `protected abstract`, so the rules are enforced.

## 4. Interfaces — duck typing vs a declared contract

**JavaScript**
```js
// no interface keyword: the "contract" is just "has a pay(amount) method"
const upi = { pay: (n) => "UPI paid " + n };
class Card { pay(n) { return "Card paid " + n; } }

function checkout(method, amount) {
  if (typeof method.pay !== "function") throw new TypeError("not a payment method");
  return method.pay(amount);
}
console.log(checkout(upi, 50));        // UPI paid 50
console.log(checkout(new Card(), 80)); // Card paid 80
try { checkout({}, 10); } catch (e) { console.log(e.message); } // not a payment method
```

**Java**
```java
interface Payment { String pay(int amount); }
class Card implements Payment { public String pay(int n) { return "Card paid " + n; } }

String checkout(Payment method, int amount) { return method.pay(amount); }

Payment upi = n -> "UPI paid " + n;     // lambda: Payment has one abstract method
System.out.println(checkout(upi, 50));        // UPI paid 50
System.out.println(checkout(new Card(), 80)); // Card paid 80
// checkout(new Object(), 10);  // ❌ incompatible types: Object cannot be converted to Payment
```

**What changed:** Java's interface is a real type the compiler checks at every call; JS checks shape by hand at runtime (TypeScript interfaces disappear after compiling).

## 5. One-off implementations without a named class

**JavaScript**
```js
class Greeter { greet() { throw new Error("abstract"); } }

// subclass on the fly...
const hindi = new (class extends Greeter { greet() { return "Namaste"; } })();
// ...or just an object with the right method
const english = { greet: () => "Hello" };
console.log(hindi.greet(), english.greet()); // Namaste Hello
```

**Java**
```java
abstract class Greeter { abstract String greet(); }

Greeter hindi = new Greeter() {          // anonymous subclass of the abstract class
    String greet() { return "Namaste"; }
};
Supplier<String> english = () -> "Hello"; // lambdas only work for interfaces, not abstract classes
System.out.println(hindi.greet() + " " + english.get()); // Namaste Hello
```

**What changed:** Java's anonymous class is the counterpart of JS's inline `class extends`; lambdas only target **interfaces** with one abstract method.

## 6. Abstract class vs interface — which to reach for

**JavaScript**
```js
// JS has only classes; shared state goes in a base class, shared "capabilities" in mixins
const Printable = (Base) => class extends Base { print() { return "[" + this.describe() + "]"; } };

class Document {                       // base class: state + constructor
  constructor(title) { this.title = title; }
  describe() { return this.title; }
}
class Invoice extends Printable(Document) { }
console.log(new Invoice("INV-7").print()); // [INV-7]
```

**Java**
```java
interface Printable {                       // capability: no state
    String describe();
    default String print() { return "[" + describe() + "]"; }
}
abstract class Document {                   // shared state + constructor
    protected final String title;
    Document(String title) { this.title = title; }
}
class Invoice extends Document implements Printable {
    Invoice(String t) { super(t); }
    public String describe() { return title; }
}
System.out.println(new Invoice("INV-7").print()); // [INV-7]
```

**What changed:** Java separates the two jobs into two language features — abstract class (one, with state) and interface (many, no state); JS uses a base class plus mixins.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Can't instantiate | `new.target` check | `abstract class` |
| Must implement | throw in base method | `abstract` method — compile error if missing |
| Template method | base method calls hooks | same, plus `final` / `protected abstract` |
| Contract | duck typing, runtime check | `interface` type |
| Inline implementation | object literal / `class extends` expression | anonymous class / lambda |
| Shared state vs capability | base class + mixins | abstract class + interfaces |
