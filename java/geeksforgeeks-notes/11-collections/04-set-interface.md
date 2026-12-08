# Set Interface in Java

**Source:** https://www.geeksforgeeks.org/java/set-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Set<E>` extends `Collection<E>` and models a mathematical set: **no duplicate elements**. "Duplicate" means `a.equals(b)` (hash-based sets also use `hashCode()`; `TreeSet` uses `compareTo`/`compare`).
- **No index access** — no `get(i)`. Iterate with for-each / iterator / streams.
- Adding a duplicate does **not** throw — `add` just returns `false`.
- Implementations:

| Class | Order | `null` | Time for add/contains/remove | Backed by |
|---|---|---|---|---|
| `HashSet` | none guaranteed | one `null` | O(1) average | `HashMap` |
| `LinkedHashSet` | insertion order | one `null` | O(1) | `LinkedHashMap` |
| `TreeSet` | sorted (natural or `Comparator`) | ❌ with natural order (`NullPointerException`) | O(log n) | red-black tree (`TreeMap`) |
| `EnumSet` | enum declaration order | ❌ | O(1), super compact bit vector | bits |
| `CopyOnWriteArraySet` / `ConcurrentSkipListSet` | insertion / sorted | ❌ | thread-safe (my addition) | |

- Methods: `add`, `addAll`, `remove`, `removeAll`, `retainAll`, `contains`, `containsAll`, `size`, `isEmpty`, `clear`, `iterator`, `toArray`, `hashCode`, `equals`.
- **Set algebra** with bulk methods (my addition — the article lists the methods but not this use):

| Operation | Code (on a copy!) |
|---|---|
| union A ∪ B | `a.addAll(b)` |
| intersection A ∩ B | `a.retainAll(b)` |
| difference A − B | `a.removeAll(b)` |
| subset A ⊆ B | `b.containsAll(a)` |

- Set equality: two sets are `equals` if they contain the same elements, whatever the implementation (`HashSet.equals(TreeSet)` can be `true`).
- `TreeSet` also implements `SortedSet` / `NavigableSet`: `first`, `last`, `floor`, `ceiling`, `lower`, `higher`, `headSet`, `tailSet`, `subSet`, `descendingSet`, `pollFirst`.
- Modern creation (my addition): `Set.of(...)` (Java 9) — immutable, **throws `IllegalArgumentException` on duplicate arguments**, rejects `null`, iteration order unspecified (and may change between runs!). `Set.copyOf(c)` makes an immutable copy (duplicates allowed in the source).
- `EnumSet.of`, `EnumSet.range`, `EnumSet.allOf`, `EnumSet.noneOf`, `EnumSet.complementOf` — always prefer it for sets of enums.
- Never **mutate** an object while it's inside a `HashSet`/`TreeSet` if that changes its hash/comparison — it gets "lost" (my addition).

## Example
```java
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

    public static void main(String[] args) {
        List<String> input = List.of("mango", "apple", "kiwi", "apple", "banana", "mango");

        Set<String> hash = new HashSet<>(input);
        Set<String> linked = new LinkedHashSet<>(input);
        Set<String> tree = new TreeSet<>(input);

        System.out.println(hash.size());          // 4 (order of HashSet itself is not guaranteed)
        System.out.println(linked);               // [mango, apple, kiwi, banana]  insertion order
        System.out.println(tree);                 // [apple, banana, kiwi, mango]  sorted

        // add returns false for duplicates, no exception
        System.out.println(linked.add("kiwi"));   // false
        System.out.println(linked.add("grape"));  // true
        System.out.println(linked.contains("grape")); // true
        linked.remove("mango");
        System.out.println(linked);               // [apple, kiwi, banana, grape]

        // Set algebra (always on copies)
        Set<Integer> a = Set.of(1, 2, 3, 4);
        Set<Integer> b = Set.of(3, 4, 5);
        Set<Integer> union = new TreeSet<>(a);  union.addAll(b);
        Set<Integer> inter = new TreeSet<>(a);  inter.retainAll(b);
        Set<Integer> diff  = new TreeSet<>(a);  diff.removeAll(b);
        System.out.println(union + " " + inter + " " + diff);  // [1, 2, 3, 4, 5] [3, 4] [1, 2]
        System.out.println(a.containsAll(Set.of(1, 2)));       // true (subset)

        // Equality ignores the implementation
        System.out.println(new HashSet<>(List.of(1, 2)).equals(new TreeSet<>(List.of(2, 1)))); // true

        // TreeSet with a custom Comparator (by length, then alphabetically)
        TreeSet<String> byLen = new TreeSet<>(Comparator.comparing(String::length).thenComparing(s -> s));
        byLen.addAll(input);
        System.out.println(byLen);                         // [kiwi, apple, mango, banana]
        System.out.println(byLen.first() + " " + byLen.last()); // kiwi banana
        System.out.println(byLen.descendingSet());         // [banana, mango, apple, kiwi]

        // Uniqueness uses equals/hashCode → records work out of the box
        Set<Student> students = new HashSet<>();
        students.add(new Student("Asha", 1));
        students.add(new Student("Asha", 1));
        System.out.println(students.size());               // 1

        // EnumSet
        Set<Day> weekend = EnumSet.of(Day.SAT, Day.SUN);
        Set<Day> weekdays = EnumSet.complementOf(EnumSet.copyOf(weekend));
        System.out.println(weekdays);                      // [MON, TUE, WED, THU, FRI]
        System.out.println(EnumSet.range(Day.TUE, Day.THU)); // [TUE, WED, THU]

        // null handling differs
        Set<String> h = new HashSet<>();
        h.add(null);
        System.out.println(h.contains(null));              // true
        try {
            new TreeSet<String>().add(null);
        } catch (NullPointerException e) {
            System.out.println("TreeSet rejects null");    // TreeSet rejects null
        }

        // Set.of rejects duplicate arguments
        try {
            Set.of("x", "x");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());            // duplicate element: x
        }
    }
}

record Student(String name, int roll) { }
```

## Common mistakes / gotchas
- Relying on `HashSet` iteration order — it can change when the set grows or between JDK versions. Use `LinkedHashSet` or `TreeSet` if order matters.
- Custom class without `equals`/`hashCode` in a `HashSet` → "duplicates" appear.
- `TreeSet` treats elements as duplicates when `compare(a, b) == 0`, even if `equals` is false — a comparator on length alone would drop `"kiwi"` vs `"pear"`.
- `Set.of` iteration order is randomised per JVM run — don't print it in tests and expect a fixed order.
- `retainAll`/`removeAll` modify the set in place — copy first if you need the original.

## My doubts / to revisit
- [ ] How does `HashSet` handle collisions (tree bins after 8 entries in a bucket)?
- [ ] When would `ConcurrentSkipListSet` beat `Collections.synchronizedSet(new TreeSet<>())`?
- [ ] Look at `BitSet` for dense sets of ints.
