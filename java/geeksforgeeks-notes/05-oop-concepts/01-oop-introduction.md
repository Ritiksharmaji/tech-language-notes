# OOP Concepts in Java (Introduction)

**Source:** https://www.geeksforgeeks.org/java/object-oriented-programming-oops-concept-in-java/
**Date studied:** 2026-12-08

## Key points
- **Object-oriented programming (OOP)** organises a program around **objects** — bundles of data (fields) and the behaviour (methods) that works on that data — instead of around a sequence of procedures.
- **Class** = blueprint / type definition. **Object** = a concrete instance of a class created with `new`, living on the heap.
- Every object has three things:

| Property | Meaning | In Java |
|---|---|---|
| **State** | the data it holds right now | instance fields |
| **Behaviour** | what it can do | instance methods |
| **Identity** | what makes it *this* object, not another | its reference (`==` compares identity) |

- **Constructors** initialise a new object. Same name as the class, no return type.

| Kind | What it is |
|---|---|
| Default | added by the compiler **only if you write no constructor at all**; takes no args |
| No-arg | one you write yourself with no params |
| Parameterized | takes values to set fields |
| Copy | Java has no built-in copy constructor — you write `Point(Point other)` yourself |
| Private | blocks `new` from outside → used for singletons, factory methods, utility classes |

- **The four pillars:**

| Pillar | One-line idea | Java tools | Note |
|---|---|---|---|
| **Encapsulation** | hide the data, expose safe operations | `private` fields + methods, getters/setters | [04-encapsulation](04-encapsulation.md) |
| **Inheritance** | reuse and specialise an existing type ("is-a") | `extends`, `implements`, `super` | [05-inheritance](05-inheritance.md) |
| **Polymorphism** | one call, many behaviours | overloading (compile time), overriding (run time) | [06-polymorphism](06-polymorphism.md) |
| **Abstraction** | show *what*, hide *how* | `abstract` classes, interfaces | [07-abstraction](07-abstraction.md) |

- **Association** — objects that know about / use each other ("has-a"):
  - **Aggregation** — weak has-a; the part can live on its own (a `Team` has `Player`s; players exist without the team).
  - **Composition** — strong has-a; the part's life is owned by the whole (a `House` creates and owns its `Room`s; destroy the house, rooms go too).
  - The article blurs this a bit — composition is the case where the parts are **not** independent.
- **Types of inheritance in Java:** single, multilevel, hierarchical are allowed with classes. **Multiple** inheritance of classes is **not** allowed (diamond problem) — only through interfaces. Hybrid = a mix, again only via interfaces.
- **Advantages:** modularity, reuse, easier maintenance, models real-world things, data protection.
- **Limitations:** more boilerplate, can be over-engineered for small scripts, objects cost some memory, deep hierarchies get hard to follow.
- The article says interfaces give "100% abstraction" — outdated since **Java 8** (default + static methods with bodies) and **Java 9** (private methods).
- (my addition) **Modern Java helpers for OOP:**
  - `record` (Java 16) — immutable data carrier; constructor, getters, `equals`, `hashCode`, `toString` generated.
  - `sealed` classes/interfaces (Java 17) — restrict which classes may extend a type.
  - `var` for local variables: `var p = new Point(1, 2);`
- (my addition) **Favour composition over inheritance** — inherit only for a genuine "is-a" relationship; otherwise hold the other object as a field.

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // class -> object, state + behaviour + identity
        BankAccount a = new BankAccount("Asha", 500);
        BankAccount b = new BankAccount("Asha", 500);
        System.out.println(a);                       // Asha: 500
        System.out.println(a == b);                  // false  (different identities)
        a.deposit(250);
        System.out.println(a.getBalance());          // 750

        // copy constructor (hand-written)
        BankAccount c = new BankAccount(a);
        c.deposit(50);
        System.out.println(a.getBalance() + " " + c.getBalance()); // 750 800

        // encapsulation: invalid state rejected
        try {
            a.deposit(-10);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage()); // Rejected: amount must be positive
        }

        // inheritance + polymorphism + abstraction
        List<Shape> shapes = List.of(new Circle(1), new Square(2));
        for (Shape s : shapes) {
            System.out.printf("%s %.2f%n", s.name(), s.area());
        }
        // Circle 3.14
        // Square 4.00

        // aggregation vs composition
        Player ravi = new Player("Ravi");
        Team team = new Team();
        team.add(ravi);                       // Ravi exists outside the team
        System.out.println(team.size());      // 1
        House house = new House(3);           // rooms created INSIDE the house
        System.out.println(house.roomCount()); // 3

        // record: modern data class
        Point p = new Point(2, 3);
        System.out.println(p);                // Point[x=2, y=3]
        System.out.println(p.equals(new Point(2, 3))); // true
    }
}

class BankAccount {
    private final String owner;   // state
    private int balance;

    BankAccount(String owner, int balance) {   // parameterized constructor
        this.owner = owner;
        this.balance = balance;
    }

    BankAccount(BankAccount other) {            // copy constructor
        this(other.owner, other.balance);
    }

    void deposit(int amount) {                  // behaviour
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
    }

    int getBalance() { return balance; }

    @Override
    public String toString() { return owner + ": " + balance; }
}

abstract class Shape {
    abstract double area();
    String name() { return getClass().getSimpleName(); }
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}

class Square extends Shape {
    private final double side;
    Square(double side) { this.side = side; }
    @Override double area() { return side * side; }
}

class Player {
    final String name;
    Player(String name) { this.name = name; }
}

class Team {                                   // aggregation
    private final List<Player> players = new ArrayList<>();
    void add(Player p) { players.add(p); }
    int size() { return players.size(); }
}

class House {                                  // composition
    private final List<Room> rooms = new ArrayList<>();
    House(int n) { for (int i = 0; i < n; i++) rooms.add(new Room()); }
    int roomCount() { return rooms.size(); }
    private static class Room { }
}

record Point(int x, int y) { }
```

## Common mistakes / gotchas
- Thinking the compiler always adds a no-arg constructor — it does **not** once you write any constructor yourself, so `new BankAccount()` would fail above.
- Using `==` to compare objects' contents — it compares identity; use `equals` (and override it properly).
- Using inheritance just to reuse code when there's no "is-a" relationship (e.g. `Stack extends Vector` in the JDK is a famous regret).
- Public mutable fields everywhere — that throws away encapsulation.
- Assuming "interface = 100% abstract" — no longer true since Java 8.

## My doubts / to revisit
- [ ] When should I use a `record` vs a normal class with getters?
- [ ] `sealed` hierarchies + pattern matching `switch` (Java 21) — how they change OOP design
- [ ] Composition vs inheritance: collect real examples where inheritance went wrong
