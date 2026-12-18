# Interfaces — JavaScript vs Java

> Companion to [01-interfaces.md](../../geeksforgeeks-notes/06-interfaces/01-interfaces.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| `interface` keyword | ❌ (TypeScript has one, erased at run time) | ✅ a real type |
| How a contract is met | **duck typing** — has the right methods? fine | must say `implements` and provide every method |
| Missing method found | when it's called (`TypeError`) | at compile time |
| Shared method bodies | mixins (`Object.assign` onto a prototype) | `default` methods (Java 8) |
| Many "contracts" on one class | mixins | `implements A, B, C` |
| Check "is it a Payment?" | `typeof x.pay === "function"` | `x instanceof Payment` |
| Constants on the contract | static class fields | fields are `public static final` |

## 1. A contract — duck typing vs `implements`

**JavaScript**
```js
// No declaration — any object with pay() "is" a payment
class UpiPayment  { pay(amount) { return `UPI ₹${amount}`; } }
class CardPayment { pay(amount) { return `Card ₹${amount}`; } }

function checkout(payment, amount) {
  return payment.pay(amount);           // just hope it has pay()
}
console.log(checkout(new UpiPayment(), 500));  // UPI ₹500
console.log(checkout(new CardPayment(), 200)); // Card ₹200
console.log(checkout({ pay: (a) => `Cash ₹${a}` }, 50)); // Cash ₹50 — a plain object works too
```

**Java**
```java
interface Payment { String pay(int amount); }          // the contract

class UpiPayment  implements Payment { public String pay(int amount) { return "UPI ₹" + amount; } }
class CardPayment implements Payment { public String pay(int amount) { return "Card ₹" + amount; } }

String checkout(Payment payment, int amount) {        // accepts ANY Payment
    return payment.pay(amount);
}
System.out.println(checkout(new UpiPayment(), 500));   // UPI ₹500
System.out.println(checkout(new CardPayment(), 200));  // Card ₹200
System.out.println(checkout(a -> "Cash ₹" + a, 50));   // Cash ₹50 — a lambda (Payment has one method)
```

**What changed:** Java makes the contract a named type. A class only counts as a `Payment` if it says `implements Payment` — having a `pay` method by coincidence isn't enough.

## 2. Forgetting a method — runtime vs compile time

**JavaScript**
```js
class WalletPayment { refund() { return "refunded"; } }   // no pay()

try {
  new WalletPayment().pay(100);
} catch (e) {
  console.log(e.constructor.name, "-", e.message); // TypeError - (intermediate value).pay is not a function
}
```

**Java**
```java
interface Payment { String pay(int amount); }

// class WalletPayment implements Payment { }
// ❌ WalletPayment is not abstract and does not override abstract method pay(int) in Payment

// class LowAccess implements Payment { String pay(int a) { return ""; } }
// ❌ pay(int) in LowAccess cannot implement pay(int) in Payment
//      attempting to assign weaker access privileges; was public

abstract class PartialPayment implements Payment { }   // ✅ abstract classes may leave it for subclasses
System.out.println("compiles");                          // compiles
```

**What changed:** Java refuses to compile a class that breaks the contract, and the implementing method must be `public` (interface methods are implicitly `public abstract`).

## 3. Constants, default and static methods

**JavaScript**
```js
// Closest JS: a mixin object with shared behaviour + static data on a class
const Discountable = {
  discounted(amount) { return amount - amount * this.rate(); },   // shared body
};
class Shop {
  static MAX_DISCOUNT = 0.5;
  rate() { return 0.1; }
}
Object.assign(Shop.prototype, Discountable);

console.log(new Shop().discounted(200)); // 180
console.log(Shop.MAX_DISCOUNT);          // 0.5
```

**Java**
```java
interface Discountable {
    double MAX_DISCOUNT = 0.5;                       // public static final — a constant
    double rate();                                   // abstract
    default double discounted(double amount) {       // shared body, can be overridden
        return amount - amount * capped(rate());
    }
    private double capped(double r) { return Math.min(r, MAX_DISCOUNT); }   // Java 9 helper
    static boolean isValid(double r) { return r >= 0 && r <= MAX_DISCOUNT; } // call as Discountable.isValid
}
class Shop implements Discountable { public double rate() { return 0.1; } }

System.out.println(new Shop().discounted(200));      // 180.0
System.out.println(Discountable.MAX_DISCOUNT);       // 0.5
System.out.println(Discountable.isValid(0.8));       // false
// Shop.isValid(0.1)  → ❌ static interface methods are not inherited by the class
```

**What changed:** Java 8 `default` methods do the job of JS mixins, but can't hold per-object state — interface fields are always constants.

## 4. Many contracts on one class — and default conflicts

**JavaScript**
```js
const Camera      = { powerOn() { return "camera on"; },  click() { return "photo"; } };
const MusicPlayer = { powerOn() { return "music on"; },   play()  { return "song"; } };

class Phone {}
Object.assign(Phone.prototype, Camera, MusicPlayer);     // last one silently wins

const p = new Phone();
console.log(p.click(), p.play()); // photo song
console.log(p.powerOn());         // music on — Camera's version was overwritten, no warning
```

**Java**
```java
interface Camera      { default String powerOn() { return "camera on"; } default String click() { return "photo"; } }
interface MusicPlayer { default String powerOn() { return "music on"; }  default String play()  { return "song"; } }

class Phone implements Camera, MusicPlayer {
    @Override public String powerOn() {                  // required — the compiler forces a choice
        return Camera.super.powerOn() + " + " + MusicPlayer.super.powerOn();
    }
}
// without that override:
// ❌ types Camera and MusicPlayer are incompatible;
//      class Phone inherits unrelated defaults for powerOn() from types Camera and MusicPlayer

Phone p = new Phone();
System.out.println(p.click() + " " + p.play()); // photo song
System.out.println(p.powerOn());                // camera on + music on
```

**What changed:** JS mixins resolve clashes by "last assignment wins". Java makes clashing defaults a compile error and lets you call each one with `X.super.method()`.

## 5. The interface as a type

**JavaScript**
```js
class UpiPayment { pay(a) { return a; } }
const items = [new UpiPayment(), { pay: (a) => a }, { refund() {} }];

// no "instanceof Payment" — check the shape instead
const payable = items.filter((x) => typeof x.pay === "function");
console.log(payable.length); // 2
```

**Java**
```java
interface Payment { int pay(int amount); }
class UpiPayment implements Payment { public int pay(int a) { return a; } }
class Coupon { int pay(int a) { return 0; } }     // has pay(), but isn't a Payment

List<Object> items = List.of(new UpiPayment(), (Payment) a -> a, new Coupon());
long payable = items.stream().filter(x -> x instanceof Payment).count();
System.out.println(payable);                     // 2

List<Payment> wallet = new ArrayList<>();        // code to the interface
wallet.add(new UpiPayment());
System.out.println(wallet.get(0).pay(300));      // 300
```

**What changed:** interface types exist at run time in Java, so `instanceof`, parameters, and `List<Payment>` all work on the contract itself, not on the shape.

## 6. Interfaces extending interfaces

**JavaScript**
```js
// combine shapes by composing mixins
const Readable = { read() { return "reading"; } };
const Writable = { write() { return "writing"; } };
const ReadWrite = { ...Readable, ...Writable };

const file = Object.assign({}, ReadWrite);
console.log(file.read(), file.write()); // reading writing
```

**Java**
```java
interface Readable2 { String read(); }
interface Writable2 { String write(); }
interface ReadWrite extends Readable2, Writable2 { }   // an interface may extend MANY interfaces

class TextFile implements ReadWrite {
    public String read()  { return "reading"; }
    public String write() { return "writing"; }
}
ReadWrite f = new TextFile();
System.out.println(f.read() + " " + f.write());     // reading writing
System.out.println(f instanceof Readable2);         // true
```

**What changed:** Java has a real hierarchy of contracts: a class `extends` one class, but an interface `extends` any number of interfaces.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Contract | implied by method names (duck typing) | `interface` + `implements` |
| Missing method | `TypeError` when called | compile error |
| Implementing method access | n/a | must be `public` |
| Shared code | mixins | `default` / `private` methods |
| Utility functions on it | static class members | `static` interface methods (not inherited) |
| Fields | anything | constants only (`public static final`) |
| Several at once | `Object.assign` — last wins | `implements A, B` — clashes must be resolved |
| Type check | `typeof x.m === "function"` | `x instanceof Iface` |
| One-off implementation | object literal / arrow function | anonymous class / lambda |
