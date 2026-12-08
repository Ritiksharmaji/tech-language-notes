# Interfaces in Java

**Source:** https://www.geeksforgeeks.org/java/interfaces-in-java/
**Date studied:** 2026-12-08

## Key points
- An **interface** is a **contract**: a named set of methods a class promises to provide. It says *what*, not *how* → a main tool for abstraction and loose coupling.
- Real-life idea: a `Payment` contract with `UpiPayment`, `CardPayment` implementations — checkout code only knows `Payment`.
- Declared with `interface`, used with `implements`:
  ```java
  interface Payment { void pay(int amount); }
  class UpiPayment implements Payment { public void pay(int amount) { ... } }
  ```
- **Implicit modifiers** (writing them is allowed but redundant):

| Member | Implicitly | Can have body? | Since |
|---|---|---|---|
| Field | `public static final` (a constant, must be initialised) | — | 1.0 |
| Abstract method | `public abstract` | ❌ | 1.0 |
| `default` method | `public` | ✅ — inherited, can be overridden | Java 8 |
| `static` method | `public` (can't be overridden; call as `Iface.m()`) | ✅ | Java 8 |
| `private` / `private static` method | — | ✅ helpers for default/static methods | Java 9 |
| Nested types | `public static` | ✅ | 1.1 |

- **No** instance fields, **no** constructors, **no** instance initialiser blocks → interfaces hold no per-object state. Can't `new` an interface (but can use an anonymous class or a lambda).
- **Relationships:**

| From → To | Keyword | How many |
|---|---|---|
| class → class | `extends` | 1 |
| class → interface | `implements` | many |
| interface → interface | `extends` | many |
| interface → class | — | not allowed |

- A class implementing an interface must implement **all** abstract methods, or be declared `abstract`.
- Implementation methods must be **`public`** (you can't weaken access).
- **Multiple inheritance of type**: `class Phone implements Camera, MusicPlayer` — fine, because interfaces don't carry state. If two interfaces give the **same default method**, the class must override it and may call `A.super.m()`.
- Default-method conflict rules (my addition): **class wins** (a method from a superclass beats any default) → **more specific interface wins** (sub-interface beats super-interface) → otherwise you must override.
- Interface as a **type**: variables, parameters, return types, collections (`List<Payment>`). Code to the interface, not the implementation: `List<String> l = new ArrayList<>();`.
- **Functional interface** = exactly one abstract method → can be implemented with a lambda ([03-functional-interface](03-functional-interface.md)).
- **Why default methods were added:** to evolve old interfaces without breaking implementers (e.g. `List.sort`, `Collection.stream`, `Iterable.forEach` in Java 8).
- (my addition) **Sealed interfaces** (Java 17): `sealed interface Shape permits Circle, Square {}`.
- The article has a note mentioning a variable `a` and method `display()` that aren't in its code; the rule it describes (fields are `public static final`, methods `public abstract`) is correct.

## Example
```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // interface as a type; multiple implementations
        List<Payment> methods = List.of(new UpiPayment("asha@okbank"), new CardPayment("4242"));
        for (Payment p : methods) {
            p.pay(500);
            System.out.println(p.summary(500));
        }
        // UPI asha@okbank -> 500
        // Paid 500 via UpiPayment
        // Card ****4242 -> 500 (+2% fee = 510)
        // Paid 510 via CardPayment     (overridden default)

        // constants + static method
        System.out.println(Payment.LIMIT);                 // 100000
        System.out.println(Payment.isAllowed(150000));     // false

        // multiple interfaces
        Phone phone = new Phone();
        phone.click();                                     // photo taken
        phone.play("Raga");                                // playing Raga
        Camera cam = phone;                                // same object, different "view"
        cam.click();                                       // photo taken
        System.out.println(phone.powerOn());               // Camera on + Player on

        // interface extending interfaces
        SmartDevice d = new SmartSpeaker();
        d.connect();                                       // wifi connected
        d.speak("hello");                                  // speaker: hello
        System.out.println(d instanceof Connectable);      // true

        // anonymous class and lambda
        Payment cash = new Payment() {
            public void pay(int amount) { System.out.println("cash -> " + amount); }
        };
        cash.pay(50);                                      // cash -> 50
        Greeter g = name -> "Hi " + name;                  // functional interface
        System.out.println(g.greet("Ravi"));               // Hi Ravi

        // Payment p = new Payment();
        // ❌ error: Payment is abstract; cannot be instantiated
    }
}

interface Payment {
    int LIMIT = 100000;                         // public static final

    void pay(int amount);                       // public abstract

    default String summary(int amount) {        // Java 8
        return "Paid " + total(amount) + " via " + getClass().getSimpleName();
    }

    default int total(int amount) { return amount; }

    static boolean isAllowed(int amount) {      // Java 8
        return check(amount);
    }

    private static boolean check(int amount) {  // Java 9 helper
        return amount > 0 && amount <= LIMIT;
    }
}

class UpiPayment implements Payment {
    private final String vpa;
    UpiPayment(String vpa) { this.vpa = vpa; }
    @Override public void pay(int amount) { System.out.println("UPI " + vpa + " -> " + amount); }
}

class CardPayment implements Payment {
    private final String last4;
    CardPayment(String last4) { this.last4 = last4; }

    @Override public void pay(int amount) {
        System.out.println("Card ****" + last4 + " -> " + amount + " (+2% fee = " + total(amount) + ")");
    }

    @Override public int total(int amount) { return amount + amount * 2 / 100; }  // override a default
}

interface Camera {
    void click();
    default String powerOn() { return "Camera on"; }
}

interface MusicPlayer {
    void play(String song);
    default String powerOn() { return "Player on"; }
}

class Phone implements Camera, MusicPlayer {
    public void click() { System.out.println("photo taken"); }
    public void play(String song) { System.out.println("playing " + song); }

    @Override
    public String powerOn() {                   // required: both interfaces define it
        return Camera.super.powerOn() + " + " + MusicPlayer.super.powerOn();
    }
}

interface Connectable { void connect(); }
interface Speaker { void speak(String text); }
interface SmartDevice extends Connectable, Speaker { }   // interface extends many

class SmartSpeaker implements SmartDevice {
    public void connect() { System.out.println("wifi connected"); }
    public void speak(String text) { System.out.println("speaker: " + text); }
}

@FunctionalInterface
interface Greeter { String greet(String name); }
```

## Common mistakes / gotchas
- Implementing a method without `public` → `error: attempting to assign weaker access privileges; was public`.
- Trying to give an interface instance fields or a constructor — fields become constants and must be initialised.
- Two interfaces with the same default method and no override → `error: types Camera and MusicPlayer are incompatible; class Phone inherits unrelated defaults for powerOn() from types Camera and MusicPlayer`.
- Calling a static interface method through an instance or implementing class (`phone.isAllowed(..)`, `UpiPayment.isAllowed(..)`) — static interface methods are **not inherited**; call `Payment.isAllowed(..)`.
- Putting constants in an interface just to "share" them (constant interface anti-pattern) — use a `final` class or enum.
- Using default methods to sneak state-like behaviour in — they can't hold fields.

## My doubts / to revisit
- [ ] Full default-method resolution rules with diamonds of interfaces
- [ ] Sealed interfaces + records for algebraic data types
- [ ] When to choose an abstract class instead — see [../05-oop-concepts/07-abstraction.md](../05-oop-concepts/07-abstraction.md)
