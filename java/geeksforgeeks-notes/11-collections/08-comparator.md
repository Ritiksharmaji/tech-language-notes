# Comparator Interface in Java

**Source:** https://www.geeksforgeeks.org/java/java-comparator-interface/
**Date studied:** 2026-12-08

## Key points
- `java.util.Comparator<T>` defines an **external** ordering: a separate object that compares two `T`s. Use it when:
  - the class has no natural order, or you can't modify the class,
  - you need **several** orders for the same class (by name, by age, by salary…).
- It's a **functional interface** — one abstract method `int compare(T a, T b)` — so lambdas and method references work.
- Return value of `compare(a, b)`:

| Result | Meaning |
|---|---|
| negative | `a` comes **before** `b` |
| zero | same position in the order (not necessarily `equals`!) |
| positive | `a` comes **after** `b` |

- Ways to write one, oldest → newest:
  1. a named class `implements Comparator<Student>`,
  2. an anonymous inner class,
  3. a lambda `(a, b) -> a.age() - b.age()` (Java 8) — but subtraction can overflow, use `Integer.compare`,
  4. **factory methods** `Comparator.comparing(Student::name)` — the cleanest.
- Where comparators are used: `Collections.sort(list, cmp)`, `list.sort(cmp)`, `Arrays.sort(arr, cmp)`, `stream.sorted(cmp)`, `Collections.max/min(c, cmp)`, `new TreeSet<>(cmp)`, `new TreeMap<>(cmp)`, `new PriorityQueue<>(cmp)`.
- `List.sort` / `Collections.sort` / `Arrays.sort` on objects are **stable**: equal elements keep their original order — so you can sort by a secondary key first, then the primary (but `thenComparing` is clearer).
- Methods (the article's table doesn't mark which are **static**):

| Kind | Method | Use |
|---|---|---|
| static | `comparing(keyExtractor)` | order by a key |
| static | `comparing(keyExtractor, keyComparator)` | key with its own order, e.g. `comparing(Student::name, String.CASE_INSENSITIVE_ORDER)` |
| static | `comparingInt / comparingLong / comparingDouble` | primitive keys, avoids boxing |
| static | `naturalOrder()` / `reverseOrder()` | for `Comparable` types |
| static | `nullsFirst(cmp)` / `nullsLast(cmp)` | handle `null` elements |
| default | `reversed()` | flip this comparator |
| default | `thenComparing(...)`, `thenComparingInt(...)` | tie-breakers |
| abstract | `compare(a, b)` | the actual comparison |
| (from Object) | `equals(obj)` | whether two comparators impose the same order — rarely used |

- **Consistency with equals** (my addition): `TreeSet`/`TreeMap` use the comparator **instead of** `equals`. If `compare` returns 0 for two different objects, the second one is treated as a duplicate and dropped.
- A comparator must be **transitive** and **antisymmetric**; violating this can cause `IllegalArgumentException: Comparison method violates its general contract!` from TimSort (my addition).
- `String.CASE_INSENSITIVE_ORDER` and `Map.Entry.comparingByValue()` / `comparingByKey()` are ready-made comparators (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<Student> students = new ArrayList<>(List.of(
            new Student("Ravi", 22, 78.5),
            new Student("Asha", 20, 91.0),
            new Student("Meena", 22, 85.0),
            new Student("Kiran", 20, 91.0)));

        // 1. Old style: anonymous class
        Collections.sort(students, new Comparator<Student>() {
            @Override
            public int compare(Student a, Student b) {
                return a.name().compareTo(b.name());
            }
        });
        System.out.println(names(students));        // [Asha, Kiran, Meena, Ravi]

        // 2. Lambda with Integer.compare (safe, no overflow)
        students.sort((a, b) -> Integer.compare(a.age(), b.age()));
        System.out.println(names(students));        // [Asha, Kiran, Meena, Ravi]  (stable: name order kept within same age)

        // 3. Factory methods + tie-breakers
        Comparator<Student> byMarksDescThenName =
            Comparator.comparingDouble(Student::marks).reversed()
                      .thenComparing(Student::name);
        students.sort(byMarksDescThenName);
        System.out.println(names(students));        // [Asha, Kiran, Meena, Ravi]

        Comparator<Student> byAgeDescThenNameDesc =
            Comparator.comparingInt(Student::age).reversed()
                      .thenComparing(Student::name, Comparator.reverseOrder());
        students.sort(byAgeDescThenNameDesc);
        System.out.println(names(students));        // [Ravi, Meena, Kiran, Asha]

        // max / min with a comparator
        System.out.println(Collections.max(students, Comparator.comparingDouble(Student::marks)).name()); // Kiran (ties: the first max in list order wins)
        System.out.println(Collections.min(students, Comparator.comparingDouble(Student::marks)).name()); // Ravi

        // Arrays.sort with a comparator; case-insensitive strings
        String[] words = {"banana", "Apple", "cherry"};
        Arrays.sort(words);
        System.out.println(Arrays.toString(words)); // [Apple, banana, cherry]
        Arrays.sort(words, Comparator.comparing(String::length).thenComparing(String.CASE_INSENSITIVE_ORDER));
        System.out.println(Arrays.toString(words)); // [Apple, banana, cherry]
        Arrays.sort(words, Comparator.reverseOrder());
        System.out.println(Arrays.toString(words)); // [cherry, banana, Apple]

        // nulls
        List<String> withNull = new ArrayList<>(Arrays.asList("b", null, "a"));
        withNull.sort(Comparator.nullsFirst(Comparator.naturalOrder()));
        System.out.println(withNull);               // [null, a, b]

        // Streams + map entries
        Map<String, Integer> score = Map.of("Asha", 3, "Ravi", 9, "Meena", 5);
        String ranking = score.entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
            .map(Map.Entry::getKey)
            .collect(Collectors.joining(" > "));
        System.out.println(ranking);                // Ravi > Meena > Asha

        // Gotcha: TreeSet treats compare()==0 as duplicate
        TreeSet<Student> byAge = new TreeSet<>(Comparator.comparingInt(Student::age));
        byAge.addAll(students);
        System.out.println(byAge.size());           // 2  (only one student per age survives!)

        // Overflow with subtraction comparator
        Comparator<Integer> bad = (a, b) -> a - b;
        System.out.println(bad.compare(Integer.MIN_VALUE, 1) > 0); // true  ❌ MIN_VALUE "after" 1
        System.out.println(Integer.compare(Integer.MIN_VALUE, 1) > 0); // false ✅
    }

    static List<String> names(List<Student> list) {
        return list.stream().map(Student::name).toList();
    }
}

record Student(String name, int age, double marks) { }
```

## Common mistakes / gotchas
- `(a, b) -> a - b` overflows for large/negative ints — use `Integer.compare` or `comparingInt`.
- `Comparator.comparing(Student::marks).reversed().thenComparing(...)` — `reversed()` applies to **everything before it** in the chain; put it in the right place.
- Lambda type inference fails in long chains: `Comparator.comparing(s -> s.name()).reversed()` doesn't compile because `s` becomes `Object`:
  `// ❌ error: cannot find symbol  symbol: method name()  location: variable s of type Object`
  → use a method reference `Student::name` or a typed lambda `(Student s) -> s.name()`.
- A comparator that returns 0 for different objects in a `TreeSet`/`TreeMap` silently loses data.
- Comparators that break transitivity (e.g. random results) → "Comparison method violates its general contract!".

## My doubts / to revisit
- [ ] Why exactly does type inference break for `comparing(...).reversed()` with implicit lambdas?
- [ ] Is `comparingDouble` safe with `NaN` (it uses `Double.compare`, so NaN is largest)?
- [ ] Practise `Collectors.maxBy(cmp)` and `groupingBy` + sorting.
