# Abstraction in Java

**Source:** https://www.geeksforgeeks.org/java/abstraction-in-java-2/
**Date studied:** 2026-12-08

## Key points
- **Abstraction** = expose **what** an object can do, hide **how** it does it. Callers depend on a simple contract; the messy details stay inside. (Analogy: you press the brake pedal without knowing the hydraulics.)
- Benefits: less complexity for callers, implementations can be swapped, easier to test (mock the abstraction), looser coupling.
- Encapsulation vs abstraction (my addition): encapsulation **hides data** (access control), abstraction **hides implementation complexity** (design level). They work together.
- Two tools in Java: **abstract classes** and **interfaces**.

### Abstract classes
- Declared with `abstract`; **cannot be instantiated** (`new Vehicle()` → error).
- Can have **abstract methods** (no body, `abstract void start();`) and **concrete methods**.
- Can have fields (any kind), **constructors** (run via `super(...)` from the child), static members, `final` methods.
- A class with even one abstract method must be declared `abstract`. An abstract class may have **zero** abstract methods (just to block instantiation).
- The first concrete subclass must implement all inherited abstract methods, or itself be `abstract`.
- `abstract` can't combine with `final`, `private`, or `static` on a method (they can't be overridden).
- Good for the **template method** pattern: a concrete method defines the steps and calls abstract hooks.

### Interfaces
- A pure contract: `interface Payment { void pay(int amt); }`, implemented with `implements`. A class can implement **many**.
- Methods are implicitly `public abstract`; fields are implicitly **`public static final` constants** (the article's table only says "no instance fields").
- Java 8: `default` and `static` methods with bodies. Java 9: `private` methods. So "interfaces = 100% abstraction" is outdated.
- See [../06-interfaces/01-interfaces.md](../06-interfaces/01-interfaces.md).

### Abstract class vs interface

| | Abstract class | Interface |
|---|---|---|
| Keyword to use | `extends` (only one) | `implements` (many) |
| Instance fields / state | ✅ | ❌ (constants only) |
| Constructors | ✅ | ❌ |
| Method bodies | ✅ any | only `default`, `static`, `private` |
| Access of members | any | `public` (or `private` helpers) |
| Use when | related classes share code + state ("is-a" with a common base) | unrelated classes share a capability ("can-do": `Comparable`, `Runnable`) |

- (my addition) Modern guideline: start with an **interface**; add an abstract "skeleton" class (like `AbstractList`) only if implementations share a lot of code.

## Example
```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // abstract class: shared state + constructor + template method
        List<Vehicle> fleet = List.of(new Car("KA-01"), new Bike("MH-12"));
        for (Vehicle v : fleet) {
            v.trip();
        }
        // KA-01: turn key -> drive on 4 wheels -> park
        // MH-12: kick start -> ride on 2 wheels -> park
        System.out.println(Vehicle.count);       // 2

        // interface: caller only knows the contract
        Checkout checkout = new Checkout(new UpiPayment("asha@okbank"));
        checkout.buy(499);                       // UPI asha@okbank: paid 499
        checkout = new Checkout(amount -> System.out.println("Wallet: paid " + amount));
        checkout.buy(99);                        // Wallet: paid 99

        // default + static + private interface methods (Java 8/9)
        PaymentMethod upi = new UpiPayment("ravi@okbank");
        System.out.println(upi.receipt(250));    // Receipt: Rs 250 (incl. fee 0)
        System.out.println(PaymentMethod.MAX);   // 100000
        System.out.println(PaymentMethod.isValid(200000)); // false

        // anonymous subclass of an abstract class
        Vehicle bus = new Vehicle("KA-99") {
            void start() { System.out.print("air brakes release"); }
            void move()  { System.out.print("drive on 6 wheels"); }
        };
        bus.trip();                              // KA-99: air brakes release -> drive on 6 wheels -> park

        // Vehicle v = new Vehicle("X");
        // ❌ error: Vehicle is abstract; cannot be instantiated
    }
}

abstract class Vehicle {
    static int count = 0;
    protected final String plate;

    Vehicle(String plate) {          // abstract classes can have constructors
        this.plate = plate;
        count++;
    }

    abstract void start();           // hooks: "what", not "how"
    abstract void move();

    final void trip() {              // template method - fixed steps
        System.out.print(plate + ": ");
        start();
        System.out.print(" -> ");
        move();
        System.out.println(" -> park");
    }
}

class Car extends Vehicle {
    Car(String plate) { super(plate); }
    void start() { System.out.print("turn key"); }
    void move()  { System.out.print("drive on 4 wheels"); }
}

class Bike extends Vehicle {
    Bike(String plate) { super(plate); }
    void start() { System.out.print("kick start"); }
    void move()  { System.out.print("ride on 2 wheels"); }
}

interface PaymentMethod {
    int MAX = 100000;                       // public static final

    void pay(int amount);                   // public abstract

    default String receipt(int amount) {    // Java 8
        return "Receipt: Rs " + amount + " (incl. fee " + fee(amount) + ")";
    }

    static boolean isValid(int amount) {    // Java 8
        return amount > 0 && amount <= MAX;
    }

    private int fee(int amount) {           // Java 9
        return amount > 50000 ? 10 : 0;
    }
}

class UpiPayment implements PaymentMethod {
    private final String vpa;
    UpiPayment(String vpa) { this.vpa = vpa; }
    public void pay(int amount) { System.out.println("UPI " + vpa + ": paid " + amount); }
}

class Checkout {
    private final PaymentMethod method;     // depends on the abstraction only
    Checkout(PaymentMethod method) { this.method = method; }
    void buy(int amount) { method.pay(amount); }
}
```

## Common mistakes / gotchas
- Trying to instantiate an abstract class or interface directly (anonymous classes and lambdas are the legal way).
- Forgetting `public` when implementing an interface method: `void pay(int a)` in the class → `error: attempting to assign weaker access privileges; was public`.
- Declaring `abstract static` or `abstract final` methods — illegal combinations.
- Calling abstract methods from the abstract class's constructor — the subclass's fields aren't set yet.
- Making everything abstract "just in case" — abstraction has a cost; add it when there are (or will soon be) multiple implementations.

## My doubts / to revisit
- [ ] Skeletal implementation pattern (`AbstractList`, `AbstractMap`) — how they pair with interfaces
- [ ] Sealed interfaces as a way to "close" an abstraction
