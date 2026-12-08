# Method References in Java

**Source:** https://www.geeksforgeeks.org/java/java-method-references/
**Date studied:** 2026-12-08

## Key points
- A **method reference** (Java 8, operator `::`) names an existing method/constructor *without calling it*. It's shorthand for a lambda that only forwards its arguments to that one method.
- Like lambdas, it needs a **functional interface** target type; the referenced method's parameters/return must fit that interface's abstract method.
- The four kinds:

| Kind | Syntax | Equivalent lambda |
|---|---|---|
| Static method | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| Instance method of a **particular** object (bound) | `greeter::greet`, `System.out::println` | `x -> greeter.greet(x)` |
| Instance method of an **arbitrary** object of a type (unbound) | `String::toUpperCase` | `s -> s.toUpperCase()` |
| Constructor | `ArrayList::new`, `int[]::new` | `() -> new ArrayList<>()`, `n -> new int[n]` |

- **Unbound** refs: the *first* lambda parameter becomes the receiver. So `String::compareToIgnoreCase` fits `Comparator<String>` → `(a, b) -> a.compareToIgnoreCase(b)`.
- `System.out::println` is a **bound** reference (the object is `System.out`) — not "arbitrary object" (the article's example placement could confuse this).
- Bound receiver is evaluated **once**, when the reference is created (my addition). `obj::m` with `obj == null` throws NPE immediately, whereas `x -> obj.m(x)` would throw only when called.
- Also allowed (my addition): `this::helper`, `super::method`, array constructor `String[]::new` (used by `stream.toArray(String[]::new)`).
- **Overload resolution**: the target interface decides which overload/constructor is picked. `Integer::toString` is ambiguous for `Function<Integer,String>` (static `toString(int)` vs instance `toString()`) → compile error (my addition).
- Same constructor ref, different targets: `Supplier<Box> s = Box::new` uses the no-arg constructor, `Function<String,Box> f = Box::new` uses `Box(String)`.
- When to use: when the lambda only calls one method with the same args — it reads better. When you need extra logic, args in a different order, or a constant, keep the lambda.

## Example
```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    static boolean isShort(String s) {              // static helper
        return s.length() <= 4;
    }

    public static void main(String[] args) {
        List<String> names = List.of("ravi", "Asha", "meera", "Dev");

        // 1. static method reference
        Predicate<String> shortName = Main::isShort;
        Function<String, Integer> parse = Integer::parseInt;
        System.out.println(names.stream().filter(shortName).collect(Collectors.toList())); // [ravi, Asha, Dev]
        System.out.println(parse.apply("42") + 1);                 // 43

        // 2. bound: instance method of a particular object
        Greeter hindi = new Greeter("Namaste");
        Consumer<String> sayIt = hindi::greet;
        sayIt.accept("Asha");                                      // Namaste, Asha
        names.stream().limit(1).forEach(System.out::println);     // ravi

        // 3. unbound: instance method of an arbitrary object (receiver = first arg)
        Function<String, String> upper = String::toUpperCase;
        System.out.println(upper.apply("meera"));                  // MEERA
        List<String> sorted = new ArrayList<>(names);
        sorted.sort(String::compareToIgnoreCase);                  // (a, b) -> a.compareToIgnoreCase(b)
        System.out.println(sorted);                                // [Asha, Dev, meera, ravi]
        BiFunction<String, String, Boolean> starts = String::startsWith;
        System.out.println(starts.apply("Ravi", "Ra"));            // true

        // 4. constructor references: overload chosen by the target type
        Supplier<Box> empty = Box::new;
        Function<String, Box> labelled = Box::new;
        System.out.println(empty.get());                           // Box[?]
        System.out.println(labelled.apply("books"));               // Box[books]
        List<Box> boxes = Stream.of("pens", "cups").map(Box::new).collect(Collectors.toList());
        System.out.println(boxes);                                 // [Box[pens], Box[cups]]

        // 5. array constructor reference
        String[] arr = names.stream().map(String::toUpperCase).toArray(String[]::new);
        System.out.println(Arrays.toString(arr));                  // [RAVI, ASHA, MEERA, DEV]
        IntFunction<int[]> makeArr = int[]::new;
        System.out.println(makeArr.apply(3).length);               // 3

        // 6. bound receiver is evaluated eagerly
        Greeter nobody = null;
        try {
            Consumer<String> c = nobody::greet;                    // NPE right here
        } catch (NullPointerException e) {
            System.out.println("NPE when creating nobody::greet"); // NPE when creating nobody::greet
        }
        Consumer<String> lazy = s -> nobody.greet(s);              // fine until called
        System.out.println("lambda created ok");                   // lambda created ok

        // ❌ Function<Integer, String> f = Integer::toString;
        //    error: incompatible types: invalid method reference
        //    (reference to toString is ambiguous: toString(int) and toString() both match)
        Function<Integer, String> f = String::valueOf;             // unambiguous alternative
        System.out.println(f.apply(7) + "!");                      // 7!
    }
}

class Greeter {
    private final String word;
    Greeter(String word) { this.word = word; }
    void greet(String name) { System.out.println(word + ", " + name); }
}

class Box {
    private final String label;
    Box() { this("?"); }
    Box(String label) { this.label = label; }
    @Override public String toString() { return "Box[" + label + "]"; }
}
```

## Common mistakes / gotchas
- Writing `String::toUpperCase()` with parentheses ❌ — no parentheses in a method reference.
- Confusing bound (`obj::m`) and unbound (`Type::m`) instance refs — the parameter count differs by one.
- Ambiguity with overloaded methods (`Integer::toString`, `println` with some targets) — switch to a lambda or a different method.
- Bound refs evaluate the receiver immediately, so `null` fails early.
- Method references can't pass extra fixed arguments — `s -> s.substring(1)` can't be written as a method ref.

## My doubts / to revisit
- [ ] Is a method reference compiled exactly like the equivalent lambda (`invokedynamic`)?
- [ ] Why is `String[]::new` accepted by `toArray(IntFunction<A[]>)` but generics arrays like `List<String>[]::new` are not?
