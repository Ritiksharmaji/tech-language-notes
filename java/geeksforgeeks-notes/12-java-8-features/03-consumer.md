# Consumer in Java

**Source:** https://www.geeksforgeeks.org/java/java-8-consumer-interface-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.util.function.Consumer<T>` (Java 8) represents an **action**: takes one `T`, returns nothing (`void`). It exists for its *side effect* (print, log, save, mutate).
- Methods:

| Method | Kind | Meaning |
|---|---|---|
| `void accept(T t)` | abstract | perform the action |
| `andThen(Consumer<? super T> after)` | default | returns a consumer that runs `this` then `after` on the **same** input |

- `andThen(null)` → `NullPointerException`. If the first consumer throws, the second never runs (the exception propagates).
- Because the input is the same object for both steps, if the first consumer **mutates** it, the second sees the mutated value.
- Common JDK uses:
  - `Iterable.forEach(Consumer)` / `stream.forEach` / `forEachOrdered`
  - `Optional.ifPresent(Consumer)` and `ifPresentOrElse` (Java 9) (my addition)
  - `stream.peek(Consumer)` for debugging (my addition)
  - `Map.forEach(BiConsumer)` (my addition)
- Family (my addition):

| Interface | Method | Input |
|---|---|---|
| `BiConsumer<T,U>` | `accept(T,U)` | two values (e.g. map key + value) |
| `IntConsumer`, `LongConsumer`, `DoubleConsumer` | `accept(int)` ... | primitive, no boxing |
| `ObjIntConsumer<T>` | `accept(T,int)` | object + int |

- Comparison with the other core interfaces:

| Interface | Input | Output | Method |
|---|---|---|---|
| `Consumer<T>` | T | void | `accept` |
| `Supplier<T>` | none | T | `get` |
| `Function<T,R>` | T | R | `apply` |
| `Predicate<T>` | T | boolean | `test` |

- (my addition) Prefer **not** mutating shared state from a stream's `forEach` — collecting into a new list (`collect`/`toList`) is safer, especially with parallel streams.

## Example
```java
import java.util.*;
import java.util.function.*;

public class Main {
    public static void main(String[] args) {
        // 1. accept()
        Consumer<String> greet = name -> System.out.println("Hello, " + name);
        greet.accept("Asha");                               // Hello, Asha

        // 2. a consumer that mutates its input (a list)
        Consumer<List<Integer>> doubleAll = list -> list.replaceAll(x -> x * 2);
        Consumer<List<Integer>> show = list -> System.out.println("list = " + list);
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3));
        doubleAll.andThen(show).accept(nums);               // list = [2, 4, 6]   (show sees the mutation)

        // 3. chaining several steps
        StringBuilder log = new StringBuilder();
        Consumer<String> step1 = s -> log.append("[trim:").append(s.trim()).append("]");
        Consumer<String> step2 = s -> log.append("[len:").append(s.length()).append("]");
        step1.andThen(step2).accept("  Ravi ");
        System.out.println(log);                            // [trim:Ravi][len:7]

        // 4. if the first consumer throws, the second never runs
        Consumer<String> fail = s -> { throw new IllegalStateException("boom"); };
        try {
            fail.andThen(greet).accept("Meera");
        } catch (IllegalStateException e) {
            System.out.println("caught " + e.getMessage()); // caught boom
        }

        // 5. forEach with a method reference (System.out::println is a Consumer)
        List.of("x", "y").forEach(System.out::println);     // x
                                                            // y

        // 6. Optional.ifPresent / ifPresentOrElse
        Optional.of("Dev").ifPresent(greet);                // Hello, Dev
        Optional.<String>empty().ifPresentOrElse(greet,
                () -> System.out.println("nobody"));        // nobody

        // 7. BiConsumer with Map.forEach, IntConsumer for primitives
        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 12, "ink", 3));
        BiConsumer<String, Integer> row = (item, qty) -> System.out.println(item + " -> " + qty);
        stock.forEach(row);                                 // ink -> 3
                                                            // pen -> 12
        IntConsumer square = n -> System.out.print(n * n + " ");
        for (int i = 1; i <= 4; i++) square.accept(i);      // 1 4 9 16
        System.out.println();

        // 8. andThen(null) fails immediately
        try {
            greet.andThen(null);
        } catch (NullPointerException e) {
            System.out.println("NPE from andThen(null)");   // NPE from andThen(null)
        }
    }
}
```

## Common mistakes / gotchas
- Expecting a return value from a Consumer — use `Function` if you need a result.
- Using `forEach` + external list `add` to build results; use `collect` instead.
- `peek` is for debugging only — it may not run at all if the terminal operation can skip elements (e.g. `count()` on a sized stream in Java 9+).
- Order matters in `a.andThen(b)`: `a` first, then `b`.
- Exceptions inside `accept` stop the whole chain/loop; checked exceptions can't be thrown at all without wrapping.

## My doubts / to revisit
- [ ] Why is there no `Consumer.compose` (like `Function.compose`)?
- [ ] When is `forEachOrdered` needed over `forEach` on a parallel stream?
