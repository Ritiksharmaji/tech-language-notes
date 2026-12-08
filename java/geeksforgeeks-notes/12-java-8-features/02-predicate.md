# Predicate in Java

**Source:** https://www.geeksforgeeks.org/java/java-8-predicate-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.util.function.Predicate<T>` (Java 8) is a functional interface for a **yes/no check**: takes one `T`, returns `boolean`.
- Single abstract method: `boolean test(T t)`. Implement with a lambda (`n -> n > 0`) or method reference (`String::isEmpty`).
- Methods:

| Method | Kind | Meaning |
|---|---|---|
| `test(T)` | abstract | evaluate the condition |
| `and(other)` | default | true only if both true (short-circuit: `other` skipped if first is false) |
| `or(other)` | default | true if at least one true (short-circuit: `other` skipped if first is true) |
| `negate()` | default | flip the result |
| `Predicate.isEqual(target)` | static | `x -> Objects.equals(target, x)` — null-safe equality |
| `Predicate.not(p)` | static, **Java 11** | same as `p.negate()` but works nicely with method refs: `not(String::isBlank)` |

- Combining builds a **new** predicate; the originals are unchanged (they're just functions).
- `and`/`or` pass `null` → `NullPointerException` immediately (my addition).
- Where Predicates show up in the JDK:
  - `stream.filter(p)`, `anyMatch` / `allMatch` / `noneMatch`, `takeWhile` / `dropWhile` (Java 9)
  - `collection.removeIf(p)`
  - `Collectors.partitioningBy(p)` (my addition)
  - `Optional.filter(p)` (my addition)
  - `Pattern.asPredicate()` / `asMatchPredicate()` (regex → predicate, my addition)
- Related interfaces (my addition):

| Interface | Method | Use when |
|---|---|---|
| `BiPredicate<T,U>` | `test(T,U)` | check two inputs |
| `IntPredicate`, `LongPredicate`, `DoublePredicate` | `test(int)` ... | avoid boxing primitives |

- Good practice: keep reusable rules as named constants/fields (`static final Predicate<User> IS_ADMIN = ...`) and compose them, instead of giant inline `&&` conditions.
- Edge cases for `allMatch` / `noneMatch` on an **empty** stream: both return `true` (vacuous truth); `anyMatch` returns `false` (my addition).

## Example
```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    record Student(String name, int marks, String city) {}

    public static void main(String[] args) {
        // 1. test()
        Predicate<Integer> isEven = n -> n % 2 == 0;
        System.out.println(isEven.test(8));                 // true
        System.out.println(isEven.test(7));                 // false

        // 2. and / or / negate
        Predicate<Integer> isPositive = n -> n > 0;
        System.out.println(isEven.and(isPositive).test(-4)); // false
        System.out.println(isEven.or(isPositive).test(-4));  // true
        System.out.println(isEven.negate().test(7));         // true

        // 3. short-circuit: second predicate is not evaluated
        Predicate<String> noisy = s -> { System.out.println("  noisy checked " + s); return true; };
        Predicate<String> longer3 = s -> s.length() > 3;
        System.out.println(longer3.and(noisy).test("ab"));  // false   (noisy never printed)

        // 4. isEqual (null-safe) and not (Java 11)
        Predicate<String> isAsha = Predicate.isEqual("Asha");
        System.out.println(isAsha.test("Asha"));            // true
        System.out.println(isAsha.test(null));              // false  (no NPE)
        List<String> words = List.of("java", "", "  ", "time");
        System.out.println(words.stream()
                .filter(Predicate.not(String::isBlank))
                .collect(Collectors.toList()));             // [java, time]

        // 5. reusable rules + streams
        List<Student> students = List.of(
                new Student("Asha", 91, "Pune"),
                new Student("Ravi", 58, "Delhi"),
                new Student("Meera", 77, "Pune"),
                new Student("Dev", 35, "Delhi"));
        Predicate<Student> passed = s -> s.marks() >= 40;
        Predicate<Student> fromPune = s -> s.city().equals("Pune");

        System.out.println(students.stream().filter(passed.and(fromPune))
                .map(Student::name).collect(Collectors.toList()));          // [Asha, Meera]
        System.out.println(students.stream().anyMatch(passed.negate()));    // true
        System.out.println(students.stream().allMatch(s -> s.marks() > 30)); // true
        System.out.println(Stream.<Student>empty().allMatch(passed));       // true  (empty stream!)

        // 6. partitioningBy and removeIf
        Map<Boolean, List<String>> split = students.stream().collect(
                Collectors.partitioningBy(passed,
                        Collectors.mapping(Student::name, Collectors.toList())));
        System.out.println(split);                          // {false=[Dev], true=[Asha, Ravi, Meera]}

        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        nums.removeIf(isEven);
        System.out.println(nums);                           // [1, 3, 5]

        // 7. BiPredicate and IntPredicate
        BiPredicate<String, Integer> hasLength = (s, n) -> s.length() == n;
        IntPredicate isDigitCount3 = n -> String.valueOf(n).length() == 3;
        System.out.println(hasLength.test("Ravi", 4));      // true
        System.out.println(isDigitCount3.test(512));        // true
    }
}
```

## Common mistakes / gotchas
- `pred.negate` without `()` is a method reference attempt, not a call — use `pred.negate()`.
- `Predicate.not(...)` doesn't exist before Java 11.
- `and(null)` throws NPE at combine time, not at test time.
- `allMatch` on an empty stream is `true` — can surprise validation code.
- A `Predicate<Object>` can't be passed where `Predicate<String>` is expected in some generic APIs without `? super T` — JDK methods use `Predicate<? super T>` for that reason.
- Side effects inside predicates (like the `noisy` one above) run an unpredictable number of times because of short-circuiting and laziness — keep predicates pure.

## My doubts / to revisit
- [ ] Why does `Predicate.isEqual` return a `Predicate<T>` and not `Predicate<Object>`?
- [ ] Compose predicates dynamically from a list of rules with `reduce(Predicate::and)`.
