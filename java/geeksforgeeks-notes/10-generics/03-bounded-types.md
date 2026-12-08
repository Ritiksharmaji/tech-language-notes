# Bounded Type Parameters in Java

**Source:** https://www.geeksforgeeks.org/java/bounded-types-generics-java/
**Date studied:** 2026-12-08

## Key points
- A **bounded type parameter** restricts which types can be used for `T`: `<T extends Bound>`.
- Two benefits:
  1. The compiler **rejects** wrong type arguments early (compile time).
  2. Inside the generic code you can **call the bound's methods** on `T` without casting (e.g. `t.doubleValue()` when `T extends Number`).
- Syntax: `class Name<T extends UpperBound>` or for a method `static <T extends UpperBound> ... `.
  - `extends` is used for **both** classes and interfaces here (never `implements`).
  - `T` may be the bound itself or any subtype: with `class Bound<T extends Animal>`, `Bound<Animal>`, `Bound<Dog>`, `Bound<Cat>` are all valid.
- Wrong argument → compile error, e.g. `Bound<String>`: *type argument String is not within bounds of type-variable T*.
- **Multiple bounds** with `&`: `<T extends A & B & C>`
  - At most **one class**, and it must come **first**; the rest must be interfaces.
  - The class part is optional (`<T extends Comparable<T> & Serializable>` is fine).
  - The type argument must satisfy **all** bounds.
  - You can call methods from every bound.
- Bounded **type parameter** vs bounded **wildcard** (my addition):

| | `<T extends Number>` | `? extends Number` |
|---|---|---|
| Where | declares a type variable (class / method) | inside a type use (`List<? extends Number>`) |
| Can name and reuse the type | ✅ (`T` can be returned, used for several params) | ❌ |
| Multiple bounds with `&` | ✅ | ❌ |
| Lower bound (`super`) | ❌ not allowed for type parameters | ✅ `? super T` |

- **Recursive bound** (my addition): `<T extends Comparable<T>>` means "T can compare with itself" — the classic signature for `max`/`sort`. The fully general JDK form is `<T extends Comparable<? super T>>` so it also works when a superclass implements `Comparable`.
- **Erasure** of a bounded `T` is its **leftmost** bound — `T extends Number` becomes `Number` in bytecode (see Type Erasure note) (my addition).
- Primitive values still have to be boxed: `<T extends Number>` works with `Integer`, `Double`, not `int`.

## Example
```java
import java.io.Serializable;
import java.util.List;

public class Main {
    // 1. bounded generic method: can call Number methods
    static <T extends Number> double average(List<T> values) {
        double sum = 0;
        for (T v : values) sum += v.doubleValue();
        return values.isEmpty() ? 0 : sum / values.size();
    }

    // 2. recursive bound: T can compare with itself
    static <T extends Comparable<T>> T max(List<T> items) {
        T best = items.get(0);
        for (T item : items) if (item.compareTo(best) > 0) best = item;
        return best;
    }

    // 4. multiple bounds: class first, then interfaces
    static <T extends Vehicle & Electric & Serializable> String report(T v) {
        return v.name() + " " + v.batteryPercent() + "%";
    }

    public static void main(String[] args) {
        System.out.println(average(List.of(10, 20, 40)));      // 23.333333333333332
        System.out.println(average(List.of(1.5, 2.5)));        // 2.0
        // average(List.of("a", "b"));
        // ❌ error: method average in class Main cannot be applied to given types;
        //    reason: inference variable E has incompatible bounds (E = List.of's type, must be a Number)

        System.out.println(max(List.of(3, 9, 4)));             // 9
        System.out.println(max(List.of("Asha", "Ravi", "Meera"))); // Ravi

        // 3. bounded generic class
        Shelter<Dog> dogs = new Shelter<>(new Dog());
        Shelter<Animal> any = new Shelter<>(new Cat());
        System.out.println(dogs.callOut());                    // Woof
        System.out.println(any.callOut());                     // Meow
        // Shelter<String> bad;
        // ❌ error: type argument String is not within bounds of type-variable T

        System.out.println(report(new EScooter()));            // Zippy 80%
        // report(new Dog());
        // ❌ error: method report in class Main cannot be applied to given types;
    }
}

abstract class Animal {
    abstract String sound();
}
class Dog extends Animal { String sound() { return "Woof"; } }
class Cat extends Animal { String sound() { return "Meow"; } }

class Shelter<T extends Animal> {
    private final T resident;
    Shelter(T resident) { this.resident = resident; }
    String callOut() { return resident.sound(); }   // Animal method available via the bound
}

class Vehicle {
    String name() { return "Zippy"; }
}
interface Electric {
    int batteryPercent();
}
class EScooter extends Vehicle implements Electric, Serializable {
    public int batteryPercent() { return 80; }
}
// static <T extends Electric & Vehicle> void x(T t) {}
// ❌ error: interface expected here   (the class bound must come first)
```

## Common mistakes / gotchas
- Writing `<T implements Comparable<T>>` — it's always `extends` in a bound.
- Putting the class after an interface in a multiple bound (`<T extends Runnable & Thread>`) → compile error.
- Trying `<T super Integer>` — lower bounds exist only for wildcards.
- Using `<T extends Comparable>` (raw) — loses type safety; write `Comparable<T>` or `Comparable<? super T>`.
- Thinking a bound lets you pass primitives — still needs wrappers.
- Over-constraining: if you only need to read values, a wildcard parameter (`List<? extends Number>`) is often simpler than a type parameter.

## My doubts / to revisit
- [ ] Work through why `Collections.max` is declared `<T extends Object & Comparable<? super T>>` (erasure compatibility).
- [ ] When is a recursive generic like `class Node<T extends Node<T>>` (self type) useful — builders?
- [ ] Do bounds affect overload resolution?
