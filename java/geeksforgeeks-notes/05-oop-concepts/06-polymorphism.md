# Polymorphism in Java

**Source:** https://www.geeksforgeeks.org/java/polymorphism-in-java/
**Date studied:** 2026-12-08

## Key points
- **Polymorphism** ("many forms") = the same method call can behave differently depending on the arguments or on the actual object. Real-life analogy: one person acts as parent, employee, customer — same person, different behaviour per context.
- Two kinds in Java:

| | Compile-time (static) | Runtime (dynamic) |
|---|---|---|
| Mechanism | **method overloading** | **method overriding** |
| Decided by | compiler, using the **declared types of the arguments** | JVM, using the **actual class of the object** |
| Also called | early / static binding | late / dynamic binding, dynamic method dispatch |
| Needs inheritance? | no | yes (class or interface) |
| Signature | same name, **different parameter list** | same name and same parameters |
| Speed | resolved up front | virtual call (JIT usually inlines it — the article's "overhead" is tiny in practice) |

- **Overloading** — vary the parameter **count**, **types**, or **order of types**. Return type alone is **not** enough (`int f()` and `double f()` → compile error). Overloads can also be inherited from a parent, not only "in the same class" as the article implies.
- Overload resolution order (my addition): exact match → widening primitives (`int`→`long`) → boxing (`int`→`Integer`) → varargs. `null` argument picks the most specific type or is ambiguous.
- **Overriding** — child redefines a parent's instance method. Call through a parent-type reference runs the **child's** version:
  ```java
  Shape s = new Circle();  // reference type Shape, object type Circle
  s.draw();                // Circle.draw()
  ```
- The **reference type** decides *which methods you may call* (compile time); the **object type** decides *which body runs* (run time).
- **Not polymorphic:** fields, `static` methods, `private` methods, `final` methods (can't be overridden), constructors.
- **Upcasting** (child → parent reference) is implicit and safe. **Downcasting** needs a cast and may throw `ClassCastException` — check with `instanceof` first.
- **Advantages:** write code against a general type (`List`, `Shape`, `PaymentMethod`) and plug in new implementations without changing callers (open/closed principle). **Disadvantages:** harder to trace which method runs; deep hierarchies are confusing.
- (my addition) Other forms: **generics** (parametric polymorphism — `List<T>`) and interface-based polymorphism (lambdas implementing functional interfaces).
- (my addition) **Java 21 pattern-matching `switch`** is an alternative to overriding for closed (`sealed`) hierarchies.

## Example
```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // ---- compile-time: overloading ----
        Calc c = new Calc();
        System.out.println(c.add(2, 3));           // 5            (int, int)
        System.out.println(c.add(2, 3, 4));        // 9            (count)
        System.out.println(c.add(2.5, 1.5));       // 4.0          (types)
        System.out.println(c.add("x", 3));         // x3           (order)
        System.out.println(c.add(3, "x"));         // 3x
        long big = 10;
        System.out.println(c.show(big));           // long
        System.out.println(c.show(7));             // int
        System.out.println(c.show((short) 7));     // int   (short widened to int)
        System.out.println(c.show(Integer.valueOf(7))); // Integer
        System.out.println(c.show('A'));           // int   (char widened, not boxed)

        // ---- runtime: overriding ----
        List<Payment> payments = List.of(new Upi("asha@bank"), new Card("4242"), new Cash());
        for (Payment p : payments) {
            System.out.println(p.pay(100));         // body chosen by object type
        }
        // UPI asha@bank paid 100
        // Card ****4242 paid 100
        // Cash paid 100

        // reference type limits what you can call
        Payment p = new Upi("ravi@bank");
        // p.vpa();
        // ❌ error: cannot find symbol
        if (p instanceof Upi u) {
            System.out.println(u.vpa());             // ravi@bank
        }

        // fields and static methods are NOT polymorphic
        Payment q = new Card("1111");
        System.out.println(q.label);               // payment   (field of reference type)
        System.out.println(((Card) q).label);      // card

        // bad downcast
        try {
            Upi wrong = (Upi) q;
        } catch (ClassCastException e) {
            System.out.println("ClassCastException"); // ClassCastException
        }
    }
}

class Calc {
    int add(int a, int b) { return a + b; }
    int add(int a, int b, int c) { return a + b + c; }
    double add(double a, double b) { return a + b; }
    String add(String s, int n) { return s + n; }
    String add(int n, String s) { return n + s; }

    String show(int x) { return "int"; }
    String show(long x) { return "long"; }
    String show(Integer x) { return "Integer"; }

    // long add(int a, int b) { return a + b; }
    // ❌ error: method add(int,int) is already defined in class Calc
}

abstract class Payment {
    String label = "payment";
    abstract String pay(int amount);
}

class Upi extends Payment {
    private final String vpa;
    Upi(String vpa) { this.vpa = vpa; }
    String vpa() { return vpa; }
    @Override String pay(int amount) { return "UPI " + vpa + " paid " + amount; }
}

class Card extends Payment {
    String label = "card";
    private final String last4;
    Card(String last4) { this.last4 = last4; }
    @Override String pay(int amount) { return "Card ****" + last4 + " paid " + amount; }
}

class Cash extends Payment {
    @Override String pay(int amount) { return "Cash paid " + amount; }
}
```

## Common mistakes / gotchas
- Thinking a different **return type** alone makes an overload — it doesn't.
- Overloading when you meant to override: `equals(Student s)` doesn't override `equals(Object o)`; `@Override` would catch it.
- Expecting overloads to be chosen by the runtime type — overloads are chosen by the **declared** type at compile time (`Object o = "hi"; m(o)` calls `m(Object)`, not `m(String)`).
- Expecting fields to behave polymorphically (`q.label` printed `payment`).
- Downcasting without an `instanceof` check → `ClassCastException`.
- `char` argument going to `show(int)` rather than `show(Character)` — widening beats boxing.

## My doubts / to revisit
- [ ] Full overload resolution rules with varargs + boxing + `null`
- [ ] How the JVM implements dispatch (vtables, `invokevirtual`, `invokeinterface`) and JIT inlining
- [ ] Pattern-matching switch vs overriding — when to prefer which
