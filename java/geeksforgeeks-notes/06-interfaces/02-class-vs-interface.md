# Class vs Interface in Java

**Source:** https://www.geeksforgeeks.org/java/differences-between-interface-and-class-in-java/
**Date studied:** 2026-12-08

## Key points
- **Class** = a blueprint that holds **state** (fields), **behaviour** (methods) and **constructors**; you create objects from it.
- **Interface** = a **contract** of capabilities; it has no per-object state and can't be instantiated. Since Java 8/9 it can also carry `default`, `static` and `private` method bodies.
- Fields in a class get default values if not initialised (`0`, `false`, `null`); interface fields are constants and **must** be initialised.
- **Comparison:**

| Aspect | Class | Interface |
|---|---|---|
| Keyword | `class` | `interface` |
| Instantiate with `new` | ✅ (unless `abstract`) | ❌ (only via implementing class / anonymous class / lambda) |
| Inherit from | `extends` **one** class | `extends` **many** interfaces |
| A class can … | be extended by many classes | be implemented by many classes; one class implements many |
| Constructors | ✅ | ❌ |
| Instance fields / state | ✅ | ❌ — only `public static final` constants |
| Methods | any: concrete, abstract (if abstract class), static, final | abstract; `default` + `static` (Java 8); `private` (Java 9) |
| Member access modifiers | `public`, `protected`, package-private, `private` | members are implicitly `public`; methods may be `private` (Java 9); no `protected` |
| `final` / `synchronized` methods | ✅ | ❌ |
| Initializer blocks | ✅ static + instance | ❌ |
| Can be `final` | ✅ | ❌ (makes no sense) |
| Can be `sealed` (Java 17) | ✅ | ✅ |
| Purpose | model an entity with data + behaviour | define a role/capability that unrelated classes can share |
| Relationship | IS-A (via `extends`) | CAN-DO / IS-A type (via `implements`) |

- The article's "access modifiers" row is vague — the precise rule: every interface member is `public` unless it's a `private` method (my clarification above).
- **Use a class** when you need state, constructors, invariants (encapsulation), or a single shared implementation.
- **Use an interface** when several unrelated classes should be usable through one type (`Comparable`, `AutoCloseable`, `Runnable`), when you want multiple "types" on one class, or to decouple callers from implementations (dependency injection, testing with fakes).
- (my addition) **Abstract class** is the middle ground: has state + constructors **and** can leave methods abstract — but you can extend only one.
- (my addition) **Records and enums** are special classes and can implement interfaces too: `record Point(int x, int y) implements Comparable<Point>`; `enum Op implements IntBinaryOperator`.

## Example
```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // class: state, constructors, default field values
        Counter c = new Counter();
        System.out.println(c.count + " " + c.label + " " + c.active); // 0 null false
        c.increment();
        c.increment();
        System.out.println(c.count);                        // 2

        // interface: a capability shared by unrelated classes
        List<Describable> things = List.of(new Book("Clean Code"), new Planet("Mars"), new Point(1, 2));
        for (Describable d : things) {
            System.out.println(d.describe());
        }
        // Book: Clean Code
        // Planet: Mars
        // Point at (1, 2)

        // one class, several types (extends 1 class + implements many interfaces)
        Robot r = new Robot("R2");
        Machine m = r;
        Describable d = r;
        Comparable<Robot> cmp = r;
        System.out.println(m.serial + " | " + d.describe() + " | " + cmp.compareTo(new Robot("R1"))); // R2 | robot R2 | 1

        // interface constants are static final, accessed via the interface
        System.out.println(Describable.PREFIX);             // >>

        // record and enum implementing an interface
        List<Point> pts = new ArrayList<>(List.of(new Point(3, 1), new Point(1, 5)));
        Collections.sort(pts);
        System.out.println(pts);                            // [Point[x=1, y=5], Point[x=3, y=1]]
        System.out.println(Level.HIGH.describe());          // level HIGH

        // Describable x = new Describable();
        // ❌ error: Describable is abstract; cannot be instantiated
    }
}

class Counter {
    int count;          // default 0
    String label;       // default null
    boolean active;     // default false

    void increment() { count++; }
}

interface Describable {
    String PREFIX = ">>";             // must be initialised
    String describe();
    // int size;
    // ❌ error: = expected
}

class Book implements Describable {
    private final String title;
    Book(String title) { this.title = title; }
    public String describe() { return "Book: " + title; }
}

class Planet implements Describable {
    private final String name;
    Planet(String name) { this.name = name; }
    public String describe() { return "Planet: " + name; }
}

class Machine {
    final String serial;
    Machine(String serial) { this.serial = serial; }
}

class Robot extends Machine implements Describable, Comparable<Robot> {
    Robot(String serial) { super(serial); }
    public String describe() { return "robot " + serial; }
    public int compareTo(Robot o) { return serial.compareTo(o.serial); }
}

record Point(int x, int y) implements Describable, Comparable<Point> {
    public String describe() { return "Point at (" + x + ", " + y + ")"; }
    public int compareTo(Point o) { return Integer.compare(x, o.x); }
}

enum Level implements Describable {
    LOW, HIGH;
    public String describe() { return "level " + name(); }
}
```

## Common mistakes / gotchas
- Declaring an interface field without a value (`int size;`) → compile error; interface fields are constants.
- Expecting `protected` members in interfaces — not allowed.
- Using an interface where you really need shared state — that's a class / abstract class job.
- Thinking "interface = no code" — default/static/private methods have bodies since Java 8/9.
- Forgetting a class can `extends` only one class but `implements` many — order matters too: `extends` comes **before** `implements`.

## My doubts / to revisit
- [ ] Interface vs abstract class decision checklist with real JDK examples (`AbstractList`, `List`)
- [ ] How records/enums interact with sealed interfaces in pattern matching
