# NullPointerException in Java

**Source:** https://www.geeksforgeeks.org/java/null-pointer-exception-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.lang.NullPointerException` (NPE) is an **unchecked** `RuntimeException`, thrown when code uses a `null` reference where a real object is needed.
- Common causes:
  - calling a method or reading/writing a field on `null` (`name.length()`)
  - using a `null` array: `arr.length`, `arr[0]`
  - **auto-unboxing** a `null` wrapper: `Integer count = null; int c = count;`
  - using the `null` result of a method (`map.get("missing").trim()`)
  - (my additions) `throw null;`, `synchronized (null)`, `switch` on a `null` String/enum, `for (x : nullList)`, `Map.of(...)`/`List.of(...)` with a null element, `Optional.of(null)`
- **Helpful NPE messages** (my addition, JEP 358): since Java 14 (default on from 15) the message names exactly what was null, e.g. `Cannot invoke "String.length()" because "this.name" is null`. Old articles show NPEs with **no message** — that's outdated.
- Ways to prevent / handle:

| Technique | Idea | Note |
|---|---|---|
| Null check | `if (s != null) ...` | simple, but clutters code |
| `Objects.requireNonNull(x, "msg")` | fail fast at the method entry with a clear message | still throws NPE — just earlier and clearer |
| Ternary / default | `s == null ? "" : s` | or `Objects.requireNonNullElse(s, "")` (Java 9, my addition) |
| `Optional` (Java 8) | `Optional.ofNullable(x).map(...).orElse(...)` | for **return values** that may be absent; `get()` on empty still throws |
| Constant first | `"yes".equals(input)` instead of `input.equals("yes")` | (my addition) |
| Return empty collections | `List.of()` instead of `null` | (my addition) |
| `Objects.equals(a, b)`, `String.valueOf(x)`, `Objects.toString(x, "def")` | null-safe helpers | (my addition) |

- Best practices: initialize references, validate arguments where null isn't allowed, return `Optional` or empty collections instead of `null`, use meaningful defaults, avoid assigning `null` without a reason.
- **Catching NPE is a smell** — it usually means a bug; fix the cause instead. (The example below catches only to demonstrate.)
- `instanceof` is null-safe: `null instanceof String` is `false` (my addition).
- String concatenation is null-safe: `"x" + null` → `"xnull"`.

## Example
```java
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

public class Main {
    static String name;            // fields default to null
    static int[] scores;
    static Integer bonus;

    public static void main(String[] args) {
        // 1. method call on null -> helpful message (Java 14+)
        try {
            System.out.println(name.length());
        } catch (NullPointerException e) {
            System.out.println("1: " + e.getMessage());  // 1: Cannot invoke "String.length()" because "Main.name" is null
        }

        // 2. null array
        try {
            System.out.println(scores.length);
        } catch (NullPointerException e) {
            System.out.println("2: " + e.getMessage());  // 2: Cannot read the array length because "Main.scores" is null
        }

        // 3. auto-unboxing null
        try {
            int total = 10 + bonus;
            System.out.println(total);
        } catch (NullPointerException e) {
            System.out.println("3: " + e.getMessage());  // 3: Cannot invoke "java.lang.Integer.intValue()" because "Main.bonus" is null
        }

        // 4. null returned by a method
        Map<String, String> cities = new HashMap<>();
        cities.put("Asha", "Pune");
        try {
            System.out.println(cities.get("Ravi").toUpperCase());
        } catch (NullPointerException e) {
            System.out.println("4: NPE from map.get");    // 4: NPE from map.get
        }

        // ---- prevention ----
        System.out.println("5: " + safeLength(null));                            // 5: 0
        System.out.println("6: " + "yes".equals(name));                          // 6: false
        System.out.println("7: " + Objects.requireNonNullElse(name, "guest"));   // 7: guest
        System.out.println("8: " + Optional.ofNullable(cities.get("Ravi"))
                .map(String::toUpperCase).orElse("unknown"));                    // 8: unknown
        System.out.println("9: " + cities.getOrDefault("Ravi", "n/a"));          // 9: n/a
        System.out.println("10: " + (name instanceof String));                   // 10: false

        // fail fast with a clear message
        try {
            greet(null);
        } catch (NullPointerException e) {
            System.out.println("11: " + e.getMessage());  // 11: user must not be null
        }
    }

    static int safeLength(String s) {
        return s == null ? 0 : s.length();
    }

    static void greet(String user) {
        Objects.requireNonNull(user, "user must not be null");
        System.out.println("Hi " + user);
    }
}
```

## Common mistakes / gotchas
- `Integer` fields default to `null`, not `0` — unboxing them throws NPE.
- `Optional.of(null)` throws NPE; use `Optional.ofNullable`.
- `optional.get()` without checking is just a delayed NPE (well, `NoSuchElementException`).
- Returning `null` from a method that returns a collection forces every caller to null-check — return an empty one.
- `list.contains(null)` / `map.get(null)` on `List.of`/`Map.of` collections throws NPE (they reject nulls).
- `switch (str)` with `str == null` throws NPE (before Java 21's `case null`).
- Catching `NullPointerException` instead of fixing the null.

## My doubts / to revisit
- [ ] How do nullability annotations (`@Nullable`, `@NonNull`) and tools like NullAway/JSpecify help?
- [ ] Why do helpful NPE messages show `<local1>` instead of variable names in some builds (`-g` flag)?
- [ ] Should `Optional` ever be used as a field or method parameter?
