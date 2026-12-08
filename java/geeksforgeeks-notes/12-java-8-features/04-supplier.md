# Supplier in Java

**Source:** https://www.geeksforgeeks.org/java/supplier-interface-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.util.function.Supplier<T>` (Java 8): takes **nothing**, returns a `T`. Single abstract method: `T get()`. No default methods.
- Think "factory" or "value on demand". Each `get()` may return the same value, a new object, or a different value — that's up to the implementation.
- Main ideas:
  - **Lazy / deferred evaluation** — the work happens only when `get()` is called (or never, if nobody calls it).
  - **Object creation** — constructor references: `Supplier<List<String>> s = ArrayList::new;` gives a fresh list every call.
  - **Fallbacks** — `Optional.orElseGet(supplier)` only calls the supplier when the Optional is empty (unlike `orElse(value)`, which always evaluates its argument).
  - **Generating streams** — `Stream.generate(supplier)` is **infinite**; bound it with `limit(n)` (my addition: the article doesn't stress this).
- Primitive specializations (no boxing):

| Interface | Method |
|---|---|
| `IntSupplier` | `getAsInt()` |
| `LongSupplier` | `getAsLong()` |
| `DoubleSupplier` | `getAsDouble()` |
| `BooleanSupplier` | `getAsBoolean()` |

- Supplier vs Function:

| | `Supplier<T>` | `Function<T,R>` |
|---|---|---|
| Input | none | one |
| Method | `get()` | `apply(T)` |
| Purpose | produce / generate | transform |

- Other JDK places that take a Supplier (my addition):
  - `Objects.requireNonNull(obj, Supplier<String> msg)` — message built only on failure
  - `Optional.orElseThrow(Supplier<X>)`, `Optional.or(Supplier<Optional>)` (Java 9)
  - `Collectors.toCollection(TreeSet::new)`, `Collectors.toMap(..., ..., ..., TreeMap::new)`
  - `ThreadLocal.withInitial(supplier)`, `CompletableFuture.supplyAsync(supplier)`
  - `Logger.info(Supplier<String>)` in `java.util.logging` — avoids building log strings when logging is off
- (my addition) A plain Supplier does **not** cache. For "compute once, reuse", write a small memoizing wrapper (shown below) — and note that a simple one is not thread-safe.
- The article's `Math::random` output is random every run — not a fixed value.

## Example
```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    static int expensiveCalls = 0;

    static String loadDefaultName() {          // pretend this is slow
        expensiveCalls++;
        return "Guest";
    }

    // memoize: compute once, then reuse (NOT thread-safe, demo only)
    static <T> Supplier<T> memoize(Supplier<T> source) {
        return new Supplier<>() {
            private T value;
            private boolean done;
            public T get() {
                if (!done) { value = source.get(); done = true; }
                return value;
            }
        };
    }

    public static void main(String[] args) {
        // 1. basic get()
        Supplier<String> greeting = () -> "Namaste";
        System.out.println(greeting.get());                         // Namaste

        // 2. constructor reference: a NEW object each call
        Supplier<StringBuilder> sbFactory = StringBuilder::new;
        StringBuilder a = sbFactory.get(), b = sbFactory.get();
        System.out.println(a == b);                                 // false

        // 3. orElse (eager) vs orElseGet (lazy)
        Optional<String> name = Optional.of("Asha");
        System.out.println(name.orElse(loadDefaultName()));         // Asha
        System.out.println("calls after orElse: " + expensiveCalls);    // calls after orElse: 1
        System.out.println(name.orElseGet(Main::loadDefaultName));  // Asha
        System.out.println("calls after orElseGet: " + expensiveCalls); // calls after orElseGet: 1
        System.out.println(Optional.<String>empty().orElseGet(Main::loadDefaultName)); // Guest

        // 4. a stateful supplier + Stream.generate (infinite -> limit!)
        int[] counter = {0};
        Supplier<String> ticket = () -> "T" + (++counter[0]);
        System.out.println(Stream.generate(ticket).limit(3).collect(Collectors.toList())); // [T1, T2, T3]

        // 5. primitive suppliers
        IntSupplier dice = () -> 4;            // fixed for a deterministic demo
        BooleanSupplier ready = () -> counter[0] >= 3;
        System.out.println(dice.getAsInt() + " " + ready.getAsBoolean());   // 4 true

        // 6. Supplier as a factory for collections
        TreeSet<String> sorted = Stream.of("Ravi", "Dev", "Meera")
                .collect(Collectors.toCollection(TreeSet::new));
        System.out.println(sorted);                                 // [Dev, Meera, Ravi]

        // 7. lazy error message
        try {
            Objects.requireNonNull(null, () -> "city must not be null");
        } catch (NullPointerException e) {
            System.out.println(e.getMessage());                     // city must not be null
        }

        // 8. memoized supplier
        Supplier<String> once = memoize(Main::loadDefaultName);
        once.get(); once.get(); once.get();
        System.out.println("total calls: " + expensiveCalls);       // total calls: 3

        // 9. random output varies per run (shown only as a range check)
        Supplier<Double> rnd = Math::random;
        double r = rnd.get();
        System.out.println(r >= 0.0 && r < 1.0);                    // true
    }
}
```

## Common mistakes / gotchas
- `orElse(expensiveCall())` evaluates the call even when the Optional has a value — use `orElseGet`.
- `Stream.generate(...)` without `limit` never ends.
- Thinking a Supplier caches its value — it re-runs every `get()`.
- `Supplier<List<String>> s = new ArrayList<>();` ❌ doesn't compile — it needs a lambda/method ref: `ArrayList::new`.
- Stateful suppliers (like the counter) break with parallel streams.

## My doubts / to revisit
- [ ] How to write a thread-safe memoizing Supplier (double-checked locking / holder idiom)?
- [ ] Difference between `Supplier<T>` and `Callable<T>` (checked exceptions, executor usage).
