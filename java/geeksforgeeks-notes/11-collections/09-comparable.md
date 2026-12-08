# Comparable Interface in Java

**Source:** https://www.geeksforgeeks.org/java/comparable-interface-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.lang.Comparable<T>` (note: `java.lang`, no import needed) gives a class its **natural ordering** — the "default" way its objects are sorted.
- One method: `int compareTo(T other)` — compares **this** with `other`:

| Result | Meaning |
|---|---|
| negative | `this` < `other` (comes first) |
| zero | same position |
| positive | `this` > `other` |

- Once a class implements `Comparable`, these just work without a comparator: `Collections.sort(list)`, `list.sort(null)`, `Arrays.sort(arr)`, `stream.sorted()`, `Collections.max/min`, `TreeSet`, `TreeMap` keys, `PriorityQueue`, `Comparator.naturalOrder()`.
- Built-in Comparables: `String` (lexicographic, uppercase before lowercase), all wrapper classes (`Integer`, `Double`…), `Character`, `BigDecimal`, `LocalDate`/`LocalDateTime` (chronological), enums (declaration order), `UUID`, `Path`, `File`.
- Use `Integer.compare(a, b)`, `Double.compare(a, b)`, `x.compareTo(y)` inside — never `a - b` (overflow).
- **Limitation**: only **one** natural order per class, and you must own the class. For other orders use a `Comparator`.

| | `Comparable` | `Comparator` |
|---|---|---|
| Package | `java.lang` | `java.util` |
| Method | `compareTo(T o)` | `compare(T a, T b)` |
| Where | inside the class itself | separate object / lambda |
| How many orders | one (natural) | any number |
| Change the class? | yes | no |
| Used by | `Collections.sort(list)`, `TreeSet<>()` | `list.sort(cmp)`, `new TreeSet<>(cmp)` |

- **Contract** (my addition — the article only hints at this):
  - `sgn(a.compareTo(b)) == -sgn(b.compareTo(a))`, transitive, and `a.compareTo(b) == 0` ⇒ same result against any third object.
  - **Strongly recommended**: consistent with equals — `compareTo == 0` ⇔ `equals` is true. `BigDecimal` breaks this: `new BigDecimal("1.0")` and `"1.00"` are `compareTo` 0 but not `equals`, so `HashSet` keeps 2, `TreeSet` keeps 1.
  - `x.compareTo(null)` should throw `NullPointerException`.
- Comparing objects that aren't `Comparable` in a `TreeSet` or `Collections.sort` → **`ClassCastException`** (`... cannot be cast to class java.lang.Comparable`) (my addition).
- Modern style (my addition): implement `compareTo` with a static `Comparator` constant built from `comparing(...)` — readable and handles tie-breakers:

```java
record Version(int major, int minor) implements Comparable<Version> {
    private static final Comparator<Version> ORDER =
        Comparator.comparingInt(Version::major).thenComparingInt(Version::minor);
    public int compareTo(Version o) { return ORDER.compare(this, o); }
}
```

## Example
```java
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        List<Employee> staff = new ArrayList<>(List.of(
            new Employee(103, "Ravi", 52000),
            new Employee(101, "Asha", 61000),
            new Employee(102, "Meena", 48000)));

        // Natural order (by id) — no comparator needed
        Collections.sort(staff);
        System.out.println(staff);   // [101:Asha, 102:Meena, 103:Ravi]

        // Comparable objects work in TreeSet and with max/min
        TreeSet<Employee> sorted = new TreeSet<>(staff);
        System.out.println(sorted.first() + " " + sorted.last()); // 101:Asha 103:Ravi
        System.out.println(Collections.max(staff));               // 103:Ravi

        // Other orders still need a Comparator
        staff.sort(Comparator.comparingDouble(Employee::getSalary).reversed());
        System.out.println(staff);   // [101:Asha, 103:Ravi, 102:Meena]
        staff.sort(Comparator.reverseOrder());                    // reverse of natural order
        System.out.println(staff);   // [103:Ravi, 102:Meena, 101:Asha]

        // compareTo results
        Employee a = new Employee(101, "Asha", 0);
        Employee b = new Employee(105, "Kiran", 0);
        System.out.println(a.compareTo(b) < 0);   // true
        System.out.println(b.compareTo(a) > 0);   // true

        // Built-in natural orders
        String[] words = {"pear", "Apple", "apple"};
        Arrays.sort(words);
        System.out.println(Arrays.toString(words));               // [Apple, apple, pear]
        System.out.println("apple".compareTo("banana"));          // -1
        List<LocalDate> dates = new ArrayList<>(List.of(
            LocalDate.of(2026, 12, 8), LocalDate.of(2025, 1, 1)));
        Collections.sort(dates);
        System.out.println(dates);                                // [2025-01-01, 2026-12-08]

        // Records implementing Comparable with a Comparator inside
        List<Version> versions = new ArrayList<>(List.of(
            new Version(1, 10), new Version(1, 2), new Version(0, 9)));
        Collections.sort(versions);
        System.out.println(versions);  // [Version[major=0, minor=9], Version[major=1, minor=2], Version[major=1, minor=10]]

        // compareTo inconsistent with equals: BigDecimal
        Set<BigDecimal> hash = new HashSet<>(List.of(new BigDecimal("1.0"), new BigDecimal("1.00")));
        Set<BigDecimal> tree = new TreeSet<>(List.of(new BigDecimal("1.0"), new BigDecimal("1.00")));
        System.out.println(hash.size() + " " + tree.size());      // 2 1

        // Non-Comparable class in a TreeSet → ClassCastException at runtime
        try {
            new TreeSet<Object>().add(new Object());
        } catch (ClassCastException e) {
            System.out.println("not Comparable -> ClassCastException"); // not Comparable -> ClassCastException
        }
    }
}

class Employee implements Comparable<Employee> {
    private final int id;
    private final String name;
    private final double salary;

    Employee(int id, String name, double salary) {
        this.id = id;
        this.name = name;
        this.salary = salary;
    }

    double getSalary() { return salary; }

    @Override
    public int compareTo(Employee other) {
        return Integer.compare(this.id, other.id);   // natural order: by id
    }

    @Override
    public String toString() {
        return id + ":" + name;
    }
}

record Version(int major, int minor) implements Comparable<Version> {
    private static final Comparator<Version> ORDER =
        Comparator.comparingInt(Version::major).thenComparingInt(Version::minor);

    @Override
    public int compareTo(Version o) {
        return ORDER.compare(this, o);
    }
}
```

## Common mistakes / gotchas
- Implementing raw `Comparable` (no `<T>`) → `compareTo(Object o)` with casts; always use `Comparable<Employee>`.
- `return this.id - other.id;` — overflow risk for large/negative values.
- Comparing strings as version numbers: `"1.10".compareTo("1.2") < 0` — lexicographic, not numeric.
- Sorting a list of a non-Comparable class with `Collections.sort(list)` → compile error:
  `// ❌ error: no suitable method found for sort(List<Object>) ... (inference variable T#1 has incompatible bounds ... lower bounds: Comparable<? super T#1>)`
- `compareTo` that is inconsistent with `equals` makes `TreeSet` and `HashSet` disagree about duplicates.
- Mutating a field used by `compareTo` while the object is in a `TreeSet`/`TreeMap` corrupts the tree order.

## My doubts / to revisit
- [ ] Why does `Comparable` live in `java.lang` but `Comparator` in `java.util`?
- [ ] Generic bound `<T extends Comparable<? super T>>` in `Collections.sort` — why `? super T`?
- [ ] Should records implement `Comparable` by default, or keep ordering outside?
