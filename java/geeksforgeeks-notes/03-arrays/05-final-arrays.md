# Final Arrays in Java

**Source:** https://www.geeksforgeeks.org/java/final-arrays-in-java/
**Date studied:** 2026-12-08

## Key points
- `final` on an array variable freezes the **reference**, not the **contents**.
  - ✅ `days[0] = "Mon";` — changing elements is allowed.
  - ❌ `days = new String[7];` — pointing the variable at another array is a **compile-time error**.
- Same rule as any `final` object reference: `final StringBuilder sb` can still `append`; `final Student s` can still have `s.name` changed — only `s = new Student()` is blocked.
- A `final` variable must be assigned **exactly once**: at the declaration, or (for fields) in every constructor / an initializer block; `static final` fields in a static block (my addition).
- **`final` ≠ immutable** (my addition, the article's "safety" claim oversells it). There is no way to make a Java array's elements read-only. Options:

| Want | Use |
|---|---|
| Read-only view | `Collections.unmodifiableList(Arrays.asList(arr))` — but still reflects later array changes |
| Truly immutable list | `List.of(...)` / `List.copyOf(...)` (Java 9/10+) |
| Give callers data without letting them change yours | return `arr.clone()` (defensive copy) |
| Constant table | `private static final` array + a getter returning a copy |

- **Classic security bug** (my addition): `public static final String[] ROLES = {...};` — anyone can do `ROLES[0] = "admin"`. Make it `private` and expose a copy or `List.of`.
- **Defensive copies in constructors** (my addition): if a class stores an array passed in, copy it, or the caller can still mutate your internal state.
- **Records** (my addition): a record with an `int[]` component is *not* deeply immutable — `final` field, mutable array. Copy in the compact constructor and in the accessor.
- `final` local arrays (and *effectively final* ones) can be used inside lambdas and anonymous classes — and lambdas can change their elements (an old trick: `int[] counter = {0};` to count inside a lambda) (my addition).
- `final` parameters (`void m(final int[] a)`) just stop the method from reassigning `a` (my addition).

## Example
```java
import java.util.Arrays;
import java.util.List;
import java.util.function.Consumer;

public class Main {
    public static void main(String[] args) {
        final int[] scores = {10, 20, 30};
        scores[0] = 99;                                  // ✅ element change
        System.out.println(Arrays.toString(scores));     // [99, 20, 30]
        // ❌ scores = new int[]{1, 2, 3};
        //    error: cannot assign a value to final variable scores

        // same rule for any final object reference
        final StringBuilder sb = new StringBuilder("Hi");
        sb.append(", Asha");
        System.out.println(sb);                          // Hi, Asha

        // "public static final" array is NOT a constant
        Config.ROLES[0] = "admin";
        System.out.println(Arrays.toString(Config.ROLES)); // [admin, editor]

        // safer alternatives
        List<String> safe = Config.safeRoles();
        try {
            safe.set(0, "admin");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");  // List.of is immutable
        }
        String[] copy = Config.rolesCopy();
        copy[0] = "admin";
        System.out.println(Config.rolesCopy()[0]);       // viewer (internal array untouched)

        // defensive copy in a class that stores an array
        int[] input = {5, 6, 7};
        Team team = new Team(input);
        input[0] = -1;                                   // caller changes its own array
        System.out.println(team.first());                // 5

        // final array mutated inside a lambda (counter trick)
        final int[] counter = {0};
        Consumer<String> count = s -> counter[0]++;
        List.of("a", "b", "c").forEach(count);
        System.out.println(counter[0]);                  // 3
        // ❌ int n = 0;  Consumer<String> c = s -> n++;
        //    error: local variables referenced from a lambda expression must be final or effectively final

        // blank final: assigned once later
        final String[] days;
        days = new String[]{"Mon", "Tue"};
        System.out.println(days.length);                 // 2
        // ❌ days = new String[3];  (second assignment)
        //    error: variable days might already have been assigned
    }
}

class Config {
    public static final String[] ROLES = {"viewer", "editor"};      // exposed & mutable ⚠️
    private static final String[] INTERNAL = {"viewer", "editor"};
    private static final List<String> SAFE = List.of("viewer", "editor");

    static List<String> safeRoles() { return SAFE; }
    static String[] rolesCopy()     { return INTERNAL.clone(); }
}

class Team {
    private final int[] ids;
    Team(int[] ids) { this.ids = ids.clone(); }     // defensive copy
    int first()     { return ids[0]; }
}
```

## Common mistakes / gotchas
- Believing `final int[]` makes the array read-only.
- `public static final` arrays as "constants" — they're mutable global state.
- Returning a `private final` array directly from a getter — callers can modify it.
- `Collections.unmodifiableList(Arrays.asList(arr))` still changes when `arr` changes (it's a view).
- Forgetting a `final` field must be assigned in **every** constructor path.

## My doubts / to revisit
- [ ] Does `final` on fields give any thread-safety guarantees (JMM "final field semantics")?
- [ ] How do records with array components behave in `equals` (reference vs content)?
- [ ] Is there any JDK proposal for frozen/immutable arrays?
