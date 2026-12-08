# Inheritance in Java

**Source:** https://www.geeksforgeeks.org/java/inheritance-in-java/
**Date studied:** 2026-12-08

## Key points
- **Inheritance** lets a class (**subclass / child**) acquire the fields and methods of another class (**superclass / parent**) and then add or change behaviour. It models an **IS-A** relationship: a `Dog` *is an* `Animal`.
- Keywords:

| Keyword | Meaning |
|---|---|
| `extends` | class → class (one only), or interface → interface(s) |
| `implements` | class → interface(s) (any number) |
| `super` | reach the parent's constructor / members ([03-super-keyword](03-super-keyword.md)) |
| `final` | `final class` can't be extended; `final` method can't be overridden |

- Every class without `extends` implicitly extends **`java.lang.Object`**.
- **Types of inheritance:**

| Type | Shape | Allowed with classes? |
|---|---|---|
| Single | B extends A | ✅ |
| Multilevel | C extends B extends A | ✅ |
| Hierarchical | B and C both extend A | ✅ |
| Multiple | C extends A **and** B | ❌ (diamond problem) — only via interfaces: `class C implements A, B` |
| Hybrid | mix of the above | only when the "multiple" part uses interfaces |

- The article's "multiple inheritance through interfaces" is really **multiple inheritance of type** (and of default behaviour) — never of state.
- **What a subclass can do:**
  - use inherited `public`/`protected` (and package-private, if same package) members;
  - add new fields and methods;
  - **override** instance methods (same signature) → runtime polymorphism;
  - **hide** fields and static methods by redeclaring them (no polymorphism — chosen by the reference type);
  - call the parent constructor with `super(...)`.
- **Not inherited:** constructors, `private` members (they exist in the object but the child can't touch them directly), static members are accessible but not "overridden".
- `instanceof` checks IS-A at runtime: `dog instanceof Animal` → `true`.
- **Overriding rules** (my addition):
  - same name + parameter list; return type same or a **subtype** (covariant return);
  - access can't be **narrower** (`public` → `protected` is an error);
  - can't throw **new/broader checked** exceptions;
  - `final`, `static`, `private` methods can't be overridden;
  - always use `@Override` so typos become compile errors.
- **Advantages:** code reuse, polymorphism, extensibility. **Limitations:** tight coupling (child depends on parent's internals — "fragile base class"), deep hierarchies are hard to change.
- (my addition) **Java 17 `sealed` classes** — `sealed class Shape permits Circle, Square` restricts who may extend; subclasses must be `final`, `sealed` or `non-sealed`.
- (my addition) **Java 16+ pattern matching for `instanceof`**: `if (a instanceof Dog d) d.bark();` — no explicit cast.
- (my addition) Prefer **composition** when it isn't truly "is-a".

## Example
```java
public class Main {
    public static void main(String[] args) {
        // single + multilevel
        Puppy p = new Puppy("Tiger");
        p.eat();          // Tiger eats        (from Animal)
        p.bark();         // Tiger barks       (from Dog)
        p.weep();         // Tiger whimpers    (own)

        // hierarchical + runtime polymorphism
        Animal[] zoo = { new Dog("Rex"), new Cat("Kitty"), new Puppy("Bolt") };
        for (Animal a : zoo) {
            System.out.println(a.sound());
        }
        // Rex: woof
        // Kitty: meow
        // Bolt: yip

        // IS-A with instanceof + pattern matching (Java 16+)
        Animal a = zoo[2];
        System.out.println(a instanceof Dog);          // true
        System.out.println(a instanceof Object);       // true
        if (a instanceof Puppy pup) pup.weep();        // Bolt whimpers

        // static method / field hiding: decided by reference type
        Animal ref = new Dog("Max");
        System.out.println(ref.kind());                // animal kingdom
        System.out.println(ref.legs + " " + ((Dog) ref).legs); // 0 4

        // multiple inheritance of type via interfaces
        Robot r = new Robot();
        r.walk();                                      // robot walks
        r.talk();                                      // robot talks

        // sealed hierarchy (Java 17)
        Shape s = new Circle(2);
        System.out.println(s.area());                  // 12.56
    }
}

class Animal {
    protected final String name;
    int legs = 0;

    Animal(String name) { this.name = name; }

    void eat() { System.out.println(name + " eats"); }
    String sound() { return name + ": ..."; }
    static String kind() { return "animal kingdom"; }
}

class Dog extends Animal {
    int legs = 4;                                      // hides Animal.legs

    Dog(String name) { super(name); }

    void bark() { System.out.println(name + " barks"); }
    @Override String sound() { return name + ": woof"; }
    static String kind() { return "dog family"; }      // hides, does not override
}

class Puppy extends Dog {
    Puppy(String name) { super(name); }

    void weep() { System.out.println(name + " whimpers"); }
    @Override String sound() { return name + ": yip"; }
}

class Cat extends Animal {
    Cat(String name) { super(name); }
    @Override String sound() { return name + ": meow"; }
}

interface Walker { default void walk() { System.out.println("robot walks"); } }
interface Talker { void talk(); }

class Robot implements Walker, Talker {
    public void talk() { System.out.println("robot talks"); }
}

sealed abstract class Shape permits Circle, Square {
    abstract double area();
}
final class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    double area() { return Math.round(3.14 * r * r * 100) / 100.0; }
}
final class Square extends Shape {
    private final double side;
    Square(double side) { this.side = side; }
    double area() { return side * side; }
}

// class Hybrid extends Dog, Cat { }
// ❌ error: '{' expected
// final class Last { }  class More extends Last { }
// ❌ error: cannot inherit from final Last
```

## Common mistakes / gotchas
- Trying `class C extends A, B` — Java allows only one superclass.
- Forgetting the parent has no no-arg constructor → child won't compile without `super(args)`.
- Thinking static methods or fields are polymorphic — they're hidden, picked by the **reference** type (`ref.kind()` printed "animal kingdom").
- Narrowing access while overriding (`protected` override of a `public` method) → compile error.
- Omitting `@Override` and accidentally **overloading** instead (e.g. `equals(Dog d)` instead of `equals(Object o)`).
- Building deep hierarchies for reuse; prefer composition and interfaces.

## My doubts / to revisit
- [ ] Sealed classes + exhaustive `switch` pattern matching (Java 21)
- [ ] Fragile base class problem — read Effective Java "design for inheritance or prohibit it"
- [ ] Covariant return types in practice (e.g. `clone()` returning the subclass type)
