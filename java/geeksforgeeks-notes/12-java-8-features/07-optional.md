# Optional in Java

**Source:** https://www.geeksforgeeks.org/java/java-8-optional-class/
**Date studied:** 2026-12-08

## Key points
- `java.util.Optional<T>` (Java 8) is a container that holds **either one non-null value or nothing**. It makes "this might be missing" visible in a method's return type, instead of silently returning `null`.
- Why: dereferencing `null` → `NullPointerException`. With Optional, the caller is pushed to handle the empty case (`orElse`, `map`, `ifPresent`, ...).
- Optional does **not** make NPEs impossible: `get()` on an empty Optional throws `NoSuchElementException("No value present")`.
- Creating:

| Factory | null input | Use |
|---|---|---|
| `Optional.empty()` | — | explicit "no value" |
| `Optional.of(v)` | ❌ throws NPE | when `v` is known non-null |
| `Optional.ofNullable(v)` | → empty | wrapping a maybe-null value (e.g. `map.get(key)`) |

- Methods by purpose (with versions):

| Purpose | Methods |
|---|---|
| Check | `isPresent()` (8), `isEmpty()` (**11**) |
| Act | `ifPresent(Consumer)` (8), `ifPresentOrElse(Consumer, Runnable)` (**9**) |
| Transform | `map(Function)`, `flatMap(Function<T, Optional<U>>)`, `filter(Predicate)` (8) |
| Defaults | `orElse(value)` — always evaluated; `orElseGet(Supplier)` — lazy |
| Throw | `orElseThrow(Supplier<X>)` (8), `orElseThrow()` no-arg (**10**, preferred over `get()`) |
| Fallback Optional | `or(Supplier<Optional>)` (**9**, my addition) |
| Stream | `stream()` (**9**) → 0 or 1 elements; great with `flatMap` |
| Get | `get()` — avoid; same as no-arg `orElseThrow()` but less honest name |

- `map` vs `flatMap`: if the function itself returns an `Optional`, `map` would give `Optional<Optional<U>>`; `flatMap` flattens it.
- Primitive versions: `OptionalInt`, `OptionalLong`, `OptionalDouble` (`getAsInt()`, ...) — returned by `IntStream.max()` etc. (my addition).
- Article notes: the article's NPE output text ("because ... is null") is from **helpful NullPointerExceptions** (Java 14+, default on since 15), not Java 8. It also uses no-arg `orElseThrow()` (Java 10) in an example without flagging it.
- Design guidelines the article skips (my addition):
  - Use Optional mainly as a **return type**. Don't use it for fields, method parameters, or collection elements.
  - Never return `null` from a method whose return type is `Optional`.
  - Return an empty collection, not `Optional<List<...>>`.
  - Optional is not `Serializable`; it's a value-based class — don't use `==` or synchronize on it.
  - `if (opt.isPresent()) { x = opt.get(); }` is just a verbose null check — prefer `map`/`orElse`/`ifPresent`.

## Example
```java
import java.util.*;
import java.util.stream.*;

public class Main {
    record Address(String city) {}
    record User(String name, Address address, String email) {}

    static final Map<Integer, User> USERS = Map.of(
            1, new User("Asha", new Address("Pune"), "asha@example.com"),
            2, new User("Ravi", null, null));

    // Optional as a RETURN type: "maybe no user"
    static Optional<User> findUser(int id) {
        return Optional.ofNullable(USERS.get(id));
    }

    static Optional<String> emailOf(User u) {
        return Optional.ofNullable(u.email());
    }

    public static void main(String[] args) {
        // 1. creating
        Optional<String> some = Optional.of("java");
        Optional<String> none = Optional.empty();
        Optional<String> fromNull = Optional.ofNullable(null);
        System.out.println(some + " " + none + " " + fromNull);   // Optional[java] Optional.empty Optional.empty
        try {
            Optional.of(null);
        } catch (NullPointerException e) {
            System.out.println("of(null) -> NPE");                // of(null) -> NPE
        }

        // 2. checking and acting
        System.out.println(some.isPresent() + " " + none.isEmpty());  // true true
        some.ifPresent(v -> System.out.println("got " + v));          // got java
        none.ifPresentOrElse(v -> System.out.println(v),
                () -> System.out.println("nothing here"));            // nothing here

        // 3. map chain instead of nested null checks
        String city1 = findUser(1).map(User::address).map(Address::city).orElse("unknown");
        String city2 = findUser(2).map(User::address).map(Address::city).orElse("unknown");
        String city3 = findUser(9).map(User::address).map(Address::city).orElse("unknown");
        System.out.println(city1 + ", " + city2 + ", " + city3);      // Pune, unknown, unknown

        // 4. flatMap when the function already returns Optional
        Optional<Optional<String>> nested = findUser(1).map(Main::emailOf);
        Optional<String> flat = findUser(1).flatMap(Main::emailOf);
        System.out.println(nested);                                   // Optional[Optional[asha@example.com]]
        System.out.println(flat);                                     // Optional[asha@example.com]

        // 5. filter
        System.out.println(some.filter(s -> s.startsWith("j")).isPresent());  // true
        System.out.println(some.filter(s -> s.length() > 10).isPresent());    // false

        // 6. defaults: orElse is eager, orElseGet is lazy
        System.out.println(some.orElse(fallback("orElse")));                  // (computing orElse) then: java
        System.out.println(some.orElseGet(() -> fallback("orElseGet")));      // java  (fallback not called)

        // 7. or() (Java 9): fallback Optional
        System.out.println(findUser(2).flatMap(Main::emailOf)
                .or(() -> Optional.of("no-reply@example.com")).get());       // no-reply@example.com

        // 8. throwing
        try {
            none.get();
        } catch (NoSuchElementException e) {
            System.out.println("get(): " + e.getMessage());           // get(): No value present
        }
        try {
            findUser(9).orElseThrow(() -> new IllegalArgumentException("user 9 not found"));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());                       // user 9 not found
        }

        // 9. stream(): drop empties from a list of Optionals
        List<String> emails = Stream.of(1, 2, 9)
                .map(Main::findUser)
                .flatMap(Optional::stream)          // Optional<User> -> 0 or 1 User
                .map(User::email)
                .map(e -> e == null ? "-" : e)
                .collect(Collectors.toList());
        System.out.println(emails);                                   // [asha@example.com, -]

        // 10. primitive OptionalInt from a stream
        OptionalInt maxLen = Stream.of("Ravi", "Meera").mapToInt(String::length).max();
        System.out.println(maxLen.getAsInt());                        // 5
        System.out.println(IntStream.empty().max());                  // OptionalInt.empty
    }

    static String fallback(String who) {
        System.out.print("(computing " + who + ") then: ");
        return "default";
    }
}
```

## Common mistakes / gotchas
- Calling `get()` without checking → `NoSuchElementException`. Prefer `orElse*` / `map` / no-arg `orElseThrow()`.
- `Optional.of(maybeNull)` → NPE; use `ofNullable`.
- `orElse(expensive())` always runs `expensive()`; use `orElseGet`.
- Returning `null` from an Optional-returning method defeats the whole point.
- Optional fields/parameters: extra allocation and awkward APIs — use overloading or `@Nullable` instead.
- `map` with a function returning `null` gives an empty Optional (not an NPE) — sometimes surprising.
- `orElseThrow()` no-arg is Java 10, `isEmpty()` Java 11, `ifPresentOrElse`/`or`/`stream` Java 9 — not available on Java 8.

## My doubts / to revisit
- [ ] Will Optional become a true value class (Project Valhalla), and what changes then?
- [ ] JPA/Jackson support for `Optional` getters — is it fine in DTOs?
