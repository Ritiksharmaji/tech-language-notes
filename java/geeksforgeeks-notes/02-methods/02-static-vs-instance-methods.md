# Static Methods vs Instance Methods in Java

**Source:** https://www.geeksforgeeks.org/java/static-methods-vs-instance-methods-in-java/
**Date studied:** 2026-12-08

## Key points
- **Static method** — declared with `static`, belongs to the **class**. Call it as `ClassName.method()` (or just `method()` from inside the same class). No object is needed.
- **Instance method** — no `static`, belongs to an **object**. You need `new` first, then `obj.method()`. It works on that object's own data.
- What each can touch directly:

| | Static method | Instance method |
|---|---|---|
| Belongs to | the class | an object |
| How to call | `ClassName.m()` | `obj.m()` |
| Static fields / methods | ✅ | ✅ |
| Instance fields / methods | ❌ (only through an object reference) | ✅ |
| `this` / `super` | ❌ not available | ✅ |
| Overriding | ❌ — a subclass method with the same signature **hides** it | ✅ — runtime polymorphism |
| Binding | compile time (static type of the reference) | run time (actual object type) |
| Typical use | utilities, factories, `main` | behaviour that depends on object state |

- A static method *can* use instance members if it has an object reference: `static void print(Student s) { System.out.println(s.name); }` — the rule is "no **implicit** `this`".
- `main` is static so the JVM can call it without creating an object first.
- **Hiding vs overriding** (my addition): if `Parent.describe()` and `Child.describe()` are both static, `Parent p = new Child(); p.describe()` calls **Parent's** version — chosen by the declared type, not the object. Instance methods pick the object's version.
- Calling a static method through an instance (`obj.staticMethod()`) compiles, but it's misleading — it even works when `obj` is `null` (my addition). IDEs warn about it.
- **Static factory methods** (my addition) are a common modern pattern: `List.of(...)`, `LocalDate.now()`, `Integer.valueOf(...)`.
- **When to choose static** (my addition): the method doesn't read or write any instance state → make it static. If it needs object state, or you want subclasses to override it / mock it in tests → instance.
- Interfaces can have `static` methods (Java 8+) — called only via the interface name, never through an implementing class (my addition).
- Memory myth (my addition): methods' code isn't duplicated per object either way; the difference is only whether a `this` reference is passed.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // static: no object needed
        System.out.println(Temperature.toFahrenheit(25));   // 77.0
        System.out.println(Student.getCount());            // 0

        // instance: needs objects, each with its own state
        Student asha = new Student("Asha", 82);
        Student ravi = new Student("Ravi", 67);
        System.out.println(asha.describe());               // Asha scored 82 (pass)
        System.out.println(ravi.describe());               // Ravi scored 67 (pass)
        ravi.addBonus(5);
        System.out.println(ravi.describe());               // Ravi scored 72 (pass)
        System.out.println(Student.getCount());            // 2  (shared static field)

        // static method using an object passed in
        System.out.println(Student.topper(asha, ravi));    // Asha

        // overriding (instance) vs hiding (static)
        Animal a = new Dog();
        System.out.println(a.sound());                     // Woof   (object's type wins)
        System.out.println(a.kingdom());                   // Animalia (declared type wins)
        System.out.println(Dog.kingdom());                 // Dog-kingdom

        // ❌ inside a static method:  System.out.println(name);
        //    error: non-static variable name cannot be referenced from a static context
        // ❌ inside a static method:  this.score = 0;
        //    error: non-static variable this cannot be referenced from a static context
    }
}

class Temperature {
    static double toFahrenheit(double celsius) {   // pure utility → static
        return celsius * 9 / 5 + 32;
    }
}

class Student {
    private static int count = 0;   // one copy for the whole class
    private final String name;      // one copy per object
    private int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
        count++;
    }

    static int getCount() {
        return count;
    }

    static String topper(Student x, Student y) {   // static, but works on objects passed in
        return x.score >= y.score ? x.name : y.name;
    }

    void addBonus(int points) {
        this.score += points;
    }

    String describe() {
        return name + " scored " + score + (score >= 40 ? " (pass)" : " (fail)");
    }
}

class Animal {
    String sound() { return "..."; }
    static String kingdom() { return "Animalia"; }
}

class Dog extends Animal {
    @Override
    String sound() { return "Woof"; }
    static String kingdom() { return "Dog-kingdom"; }   // hides, does not override
    // ❌ adding @Override on kingdom():
    //    error: static methods cannot be annotated with @Override
}
```

## Common mistakes / gotchas
- Writing helper methods in the `Main` class without `static` and then calling them from `main` → "cannot be referenced from a static context". Either make them static or create an object.
- Expecting static methods to be polymorphic — they're resolved by the declared type.
- Making everything static to "avoid creating objects" — you lose polymorphism, testability, and per-object state.
- Mutable static fields are shared by every object and every thread — a common source of bugs.
- `obj.staticMethod()` reads like it depends on `obj`, but it doesn't.

## My doubts / to revisit
- [ ] How do mocking frameworks deal with static methods (Mockito `mockStatic`)?
- [ ] Static nested classes vs inner classes — same "no implicit this" idea?
- [ ] When does the JVM initialise static fields (class loading order)?
