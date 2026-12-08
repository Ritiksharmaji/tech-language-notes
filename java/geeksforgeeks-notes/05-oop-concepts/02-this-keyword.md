# this Keyword in Java

**Source:** https://www.geeksforgeeks.org/java/java-this-keyword/
**Date studied:** 2026-12-08

## Key points
- `this` is a **reference to the current object** — the object whose method or constructor is running.
- It only exists in **instance** contexts (instance methods, constructors, instance initialiser blocks, instance field initialisers). Not in `static` code.
- Uses of `this`:

| Use | Syntax | Why |
|---|---|---|
| Field vs parameter with same name | `this.name = name;` | the parameter **shadows** the field; `this.` picks the field |
| Call another constructor of the same class | `this(...)` | constructor chaining, avoid duplicated init code |
| Call an instance method | `this.save()` | optional; just makes it explicit |
| Return the current object | `return this;` | fluent / method chaining (builders) |
| Pass current object to a method | `logger.log(this)` | let another object work with you |
| Pass current object to another constructor | `new Engine(this)` | back-reference (child knows parent) |

- **Rules for `this(...)`:**
  - Must be the **first statement** in a constructor.
  - A constructor can have `this(...)` **or** `super(...)` as first statement, not both.
  - No recursive chains — `A() { this(1); }  A(int x) { this(); }` → compile error *recursive constructor invocation*.
- `this` is **final** — you can't assign to it (`this = other;` → compile error).
- Writing `this.` when there's no shadowing is optional; many teams only use it when needed.
- **Don't leak `this` from a constructor** (passing it to other threads/listeners before construction finishes) — they could see a half-initialised object.
- (my addition) **Inner classes:** inside an inner (non-static nested) class, `this` is the inner object; the outer one is `Outer.this`.
- (my addition) **Lambdas vs anonymous classes:** in a lambda, `this` means the enclosing object; in an anonymous class, `this` is the anonymous class instance.
- (my addition) In a **record's compact constructor** you assign parameters, not `this.x` — fields are assigned automatically afterwards.

## Example
```java
import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) {
        // 1. shadowing + constructor chaining
        Student s1 = new Student("Asha");
        Student s2 = new Student("Ravi", 21);
        System.out.println(s1);               // Asha (18)
        System.out.println(s2);               // Ravi (21)

        // 2. return this -> method chaining
        Order o = new Order().add("pen").add("book").add("bag");
        System.out.println(o.items);           // pen, book, bag

        // 3. passing this to another object / constructor
        Car car = new Car("Swift");
        System.out.println(car.engine.describe()); // engine of Swift

        // 4. Outer.this inside an inner class
        Counter c = new Counter();
        Counter.Step step = c.new Step();
        step.bump();
        step.bump();
        System.out.println(c.count);           // 2

        // 5. this in lambda vs anonymous class
        new Demo().show();
        // lambda this  -> Demo
        // anon this    -> Demo$1   (the anonymous class itself)
    }
}

class Student {
    private final String name;
    private final int age;

    Student(String name) {
        this(name, 18);              // must be first statement
    }

    Student(String name, int age) {
        this.name = name;            // field = parameter
        this.age = age;
    }

    @Override
    public String toString() { return name + " (" + age + ")"; }
}

class Order {
    String items = "";

    Order add(String item) {
        items = items.isEmpty() ? item : items + ", " + item;
        return this;                 // enables chaining
    }
}

class Car {
    final String model;
    final Engine engine;

    Car(String model) {
        this.model = model;
        this.engine = new Engine(this);   // back-reference (safe: model already set)
    }
}

class Engine {
    private final Car owner;
    Engine(Car owner) { this.owner = owner; }
    String describe() { return "engine of " + owner.model; }
}

class Counter {
    int count;

    class Step {
        void bump() { Counter.this.count++; }   // outer object's field
    }
}

class Demo {
    void show() {
        Supplier<String> lambda = () -> this.getClass().getName();
        Supplier<String> anon = new Supplier<>() {
            public String get() { return this.getClass().getName(); }  // compiler-generated name
        };
        System.out.println("lambda this  -> " + lambda.get());
        System.out.println("anon this    -> " + anon.get());
    }

    // static void broken() { System.out.println(this); }
    // ❌ error: non-static variable this cannot be referenced from a static context
}
```

## Common mistakes / gotchas
- Forgetting `this.` in a constructor: `name = name;` just assigns the parameter to itself — the field stays `null`. Compiles fine, silent bug.
- Putting `this(...)` anywhere other than the first line → `error: call to this must be first statement in constructor`.
- Using `this` in `main` or any `static` method → compile error (no current object).
- Leaking `this` during construction (registering listeners, starting a thread in the constructor).
- Expecting `this` inside an anonymous class to be the outer object — it isn't; use `Outer.this`.

## My doubts / to revisit
- [ ] Exactly what can go wrong when `this` escapes a constructor (JMM / final field guarantees)
- [ ] Builder pattern in depth — returning `this` vs returning a new immutable object
