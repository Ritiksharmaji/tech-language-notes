# Functional Interface in Java

**Source:** https://www.geeksforgeeks.org/java/java-functional-interfaces/
**Date studied:** 2026-12-08

## Key points
- A **functional interface** has **exactly one abstract method** (a "SAM" — single abstract method). That makes it the **target type** for a **lambda** or **method reference** (Java 8+).
  ```java
  @FunctionalInterface
  interface Square { int calc(int x); }
  Square sq = x -> x * x;          // lambda implements calc
  ```
- **Rules:**
  - exactly one abstract method;
  - any number of `default` and `static` (and `private`) methods are fine;
  - abstract methods that match **public `Object` methods** (`equals`, `hashCode`, `toString`) **don't count** — that's why `Comparator` (declares `equals`) is still functional;
  - may extend another interface, as long as the total stays at one abstract method (or an override of the same one).
- **`@FunctionalInterface`** is optional but recommended: the compiler errors if the interface stops being functional (e.g. someone adds a second abstract method).
- Before Java 8 you used **anonymous inner classes** for the same job — lambdas are shorter, and `this` inside a lambda means the enclosing object (unlike anonymous classes).
- Old interfaces that are functional: `Runnable` (`run()`), `Callable<V>` (`call()`), `Comparator<T>` (`compare`), `Comparable<T>` (`compareTo` — technically SAM, but normally implemented by the class itself, not a lambda), `ActionListener`.
- **`java.util.function`** — ready-made ones (don't write your own if one fits):

| Interface | Method | Input → output | Example use |
|---|---|---|---|
| `Supplier<T>` | `get()` | () → T | lazy defaults, factories |
| `Consumer<T>` | `accept(t)` | T → void | `forEach` |
| `BiConsumer<T,U>` | `accept(t,u)` | (T,U) → void | `Map.forEach` |
| `Predicate<T>` | `test(t)` | T → boolean | `filter`, `removeIf` |
| `BiPredicate<T,U>` | `test(t,u)` | (T,U) → boolean | |
| `Function<T,R>` | `apply(t)` | T → R | `map` |
| `BiFunction<T,U,R>` | `apply(t,u)` | (T,U) → R | `Map.merge`, `compute` |
| `UnaryOperator<T>` | `apply(t)` | T → T | `List.replaceAll` |
| `BinaryOperator<T>` | `apply(t1,t2)` | (T,T) → T | `reduce` |

- (my addition) **Primitive specialisations** avoid boxing: `IntPredicate`, `IntFunction<R>`, `ToIntFunction<T>`, `IntUnaryOperator`, `IntBinaryOperator`, `LongSupplier`, `DoubleConsumer`, …
- (my addition) **Composition helpers** (default methods): `Predicate.and/or/negate`, `Predicate.not(...)` (Java 11), `Function.andThen/compose`, `Function.identity()`, `Consumer.andThen`, `Comparator.comparing(...).thenComparing(...)`.
- (my addition) **Method references** are shorthand lambdas: `String::length`, `System.out::println`, `Integer::parseInt`, `ArrayList::new`.
- (my addition) Lambdas can only capture local variables that are **effectively final**.
- (my addition) None of the standard ones throw checked exceptions — for that you need your own functional interface (`ThrowingFunction`) or wrap the exception.

## Example
```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.function.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // custom functional interface: lambda vs anonymous class
        Square sq = x -> x * x;
        Square old = new Square() {                     // pre-Java 8 style
            @Override public int calc(int x) { return x * x; }
        };
        System.out.println(sq.calc(5) + " " + old.calc(6)); // 25 36
        System.out.println(sq.describe(4));             // 4 -> 16   (default method)

        // Runnable / Callable / Thread
        Runnable task = () -> System.out.println("running in " + Thread.currentThread().getName());
        Thread t = new Thread(task, "worker-1");
        t.start();
        t.join();                                       // running in worker-1
        Callable<String> job = () -> "callable result";
        System.out.println(job.call());                 // callable result

        // java.util.function basics
        Supplier<List<String>> newList = ArrayList::new;
        Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");
        Predicate<String> isLong = s -> s.length() > 4;
        Function<String, Integer> len = String::length;
        BiFunction<Integer, Integer, Integer> add = Integer::sum;
        UnaryOperator<String> trim = String::strip;
        BinaryOperator<Integer> max = BinaryOperator.maxBy(Comparator.naturalOrder());

        List<String> names = newList.get();
        names.addAll(List.of("Asha", "Ravikumar", "Meena", "Om"));
        shout.accept("hello");                          // HELLO!
        System.out.println(isLong.test("Asha"));        // false
        System.out.println(len.apply("Ravikumar"));     // 9
        System.out.println(add.apply(2, 3));            // 5
        System.out.println(trim.apply("  hi  "));       // hi
        System.out.println(max.apply(7, 3));            // 7

        // composition
        Predicate<String> startsWithM = s -> s.startsWith("M");
        System.out.println(names.stream().filter(isLong.and(startsWithM)).toList());   // [Meena]
        System.out.println(names.stream().filter(Predicate.not(isLong)).toList());     // [Asha, Om]
        Function<String, String> greet = s -> "Hi " + s;
        System.out.println(len.compose(greet).apply("Om"));                            // 5
        System.out.println(greet.andThen(String::toUpperCase).apply("Asha"));          // HI ASHA

        // BiConsumer, BiPredicate, primitive specialisations
        BiConsumer<String, Integer> show = (k, v) -> System.out.println(k + "=" + v);
        show.accept("age", 21);                         // age=21
        BiPredicate<String, Integer> hasLen = (s, n) -> s.length() == n;
        System.out.println(hasLen.test("Om", 2));       // true
        IntBinaryOperator mul = (a, b) -> a * b;        // no boxing
        System.out.println(mul.applyAsInt(6, 7));       // 42

        // Comparator is functional even though it declares equals()
        names.sort(Comparator.comparing(String::length).thenComparing(Comparator.reverseOrder()));
        System.out.println(names);                      // [Om, Asha, Meena, Ravikumar]

        // effectively final capture
        int bonus = 10;
        IntUnaryOperator addBonus = x -> x + bonus;
        System.out.println(addBonus.applyAsInt(90));    // 100
        // bonus++;
        // ❌ error: local variables referenced from a lambda expression must be final or effectively final
    }
}

@FunctionalInterface
interface Square {
    int calc(int x);                                    // the one abstract method

    default String describe(int x) { return x + " -> " + calc(x); }  // allowed
    static Square identity() { return x -> x; }        // allowed
    boolean equals(Object o);                           // Object method: doesn't count
    // int cube(int x);
    // ❌ error: Unexpected @FunctionalInterface annotation
    //    Square is not a functional interface
    //    multiple non-overriding abstract methods found in interface Square
}
```

## Common mistakes / gotchas
- Adding a second abstract method to an interface used with lambdas — `@FunctionalInterface` catches it at compile time.
- Writing a custom interface when `Function`/`Predicate`/`Supplier` already fits — reuse the standard ones.
- Using `Function<Integer,Integer>` in hot loops — boxing; prefer `IntUnaryOperator` etc.
- Modifying a captured local inside/after the lambda → "must be final or effectively final".
- Expecting lambdas to throw checked exceptions through `Function` — `apply` doesn't declare any.
- Confusing `andThen` vs `compose` order: `f.andThen(g)` = g(f(x)); `f.compose(g)` = f(g(x)).

## My doubts / to revisit
- [ ] How lambdas compile (`invokedynamic`, `LambdaMetafactory`) vs anonymous classes
- [ ] Checked exceptions in lambdas — clean patterns
- [ ] Deep dive in [../12-java-8-features/](../12-java-8-features/) (Predicate, Consumer, Supplier, method references)
