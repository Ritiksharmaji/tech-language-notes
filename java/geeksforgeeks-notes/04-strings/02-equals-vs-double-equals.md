# .equals() vs == in Java

**Source:** https://www.geeksforgeeks.org/java/difference-between-and-equals-method-in-java/
**Date studied:** 2026-12-08

## Key points
- **`==` is an operator.**
  - On **primitives** → compares **values** (`5 == 5.0` is `true` — numeric promotion; `'A' == 65` is `true`).
  - On **booleans** → checks both are the same value.
  - On **references** → checks **identity**: do both point to the **same object**?
  - Comparing two **unrelated** reference types (e.g. `Thread` and `String`) doesn't compile: `incomparable types`.
- **`equals()` is a method** from `Object`:
  - Default `Object.equals` is identity — exactly `==`.
  - Classes **override** it for **logical/content** equality: `String`, wrapper classes (`Integer`...), `List`, `Set`, `Map`, `LocalDate`, records...
  - Classes that don't override it (e.g. `Thread`, `StringBuilder`, arrays) still compare identity.
- **Strings:**

| Expression | Result | Why |
|---|---|---|
| `"hi" == "hi"` | `true` | both literals → same pooled object |
| `new String("hi") == "hi"` | `false` | `new` makes a separate object |
| `new String("hi").equals("hi")` | `true` | same characters |
| `("h" + "i") == "hi"` | `true` | compile-time constant → pooled (my addition) |
| `(h + "i") == "hi"` with `String h = "h"` | `false` | computed at run time → new object (my addition) |

- **Rule:** use `==` for primitives and enums (and `null` checks); use `equals` for everything else.
- **Null safety** (my addition): `x.equals(y)` throws `NullPointerException` if `x` is null. Use `"constant".equals(x)` or `Objects.equals(a, b)` (null-safe both sides). `anything.equals(null)` must return `false`, not throw.
- **Integer cache trap** (my addition): `Integer a = 127, b = 127; a == b` → `true` (cached −128..127), but `Integer c = 128, d = 128; c == d` → `false`. Always `equals` for wrappers.
- **`equals` across types** (my addition): `Integer.valueOf(1).equals(Long.valueOf(1))` → `false` (different classes), while `1 == 1L` → `true`.
- **Overriding `equals`** (my addition) — contract: reflexive, symmetric, transitive, consistent, `x.equals(null) == false`. **Always override `hashCode` too**, or `HashSet`/`HashMap` break. Records generate both for you.
- Parameter type must be `Object`: `public boolean equals(Student s)` is an **overload**, not an override — collections won't call it (my addition).
- **Other comparisons** (my addition): `equalsIgnoreCase`, `compareTo` (ordering), `Arrays.equals` (array contents), `contentEquals` (String vs StringBuilder).

## Example
```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        // primitives: values
        System.out.println(5 == 5.0);                 // true
        System.out.println('A' == 65);                // true

        // strings
        String s1 = "hi";
        String s2 = "hi";
        String s3 = new String("hi");
        String h = "h";
        System.out.println(s1 == s2);                 // true
        System.out.println(s1 == s3);                 // false
        System.out.println(s1.equals(s3));            // true
        System.out.println(("h" + "i") == s1);        // true  (constant folded)
        System.out.println((h + "i") == s1);          // false (built at run time)

        // wrapper cache trap
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println(a == b);                   // true
        System.out.println(c == d);                   // false
        System.out.println(c.equals(d));              // true
        System.out.println(Integer.valueOf(1).equals(Long.valueOf(1))); // false

        // classes without equals override → identity
        StringBuilder sb1 = new StringBuilder("x");
        StringBuilder sb2 = new StringBuilder("x");
        System.out.println(sb1.equals(sb2));          // false
        System.out.println("x".contentEquals(sb1));   // true

        // null-safe comparison
        String input = null;
        System.out.println("yes".equals(input));      // false (no NPE)
        System.out.println(Objects.equals(input, null)); // true

        // custom class: with and without equals/hashCode
        Set<Point> points = new HashSet<>();
        points.add(new Point(1, 2));
        System.out.println(points.contains(new Point(1, 2)));     // true
        Set<RawPoint> raw = new HashSet<>();
        raw.add(new RawPoint(1, 2));
        System.out.println(raw.contains(new RawPoint(1, 2)));     // false

        // record: equals/hashCode generated
        System.out.println(new Pair("Asha", 1).equals(new Pair("Asha", 1)));  // true

        // ❌ Thread t = new Thread(); System.out.println(t == "x");
        //    error: incomparable types: Thread and String
    }
}

class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Point)) return false;
        Point p = (Point) o;
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() {
        return Objects.hash(x, y);
    }
}

class RawPoint {             // no equals/hashCode → identity only
    final int x, y;
    RawPoint(int x, int y) { this.x = x; this.y = y; }
}

record Pair(String name, int n) { }
```

## Common mistakes / gotchas
- `if (name == "Asha")` — may "work" with literals and then fail with user input or `substring` results.
- Overriding `equals` but not `hashCode`.
- Writing `equals(MyType o)` instead of `equals(Object o)`.
- Comparing `Integer`/`Long` objects with `==`.
- Calling `.equals` on a possibly-null variable.
- Using `equals` on arrays — it's identity; use `Arrays.equals`.

## My doubts / to revisit
- [ ] `instanceof` vs `getClass()` in `equals` — which breaks symmetry with subclasses?
- [ ] Pattern matching `if (o instanceof Point p)` (Java 16) to shorten `equals`.
- [ ] Can the Integer cache range be changed (`-XX:AutoBoxCacheMax`)?
