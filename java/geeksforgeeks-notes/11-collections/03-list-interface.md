# List Interface in Java

**Source:** https://www.geeksforgeeks.org/java/list-interface-java-examples/
**Date studied:** 2026-12-08

## Key points
- `java.util.List<E>` = an **ordered** collection (a sequence):
  - keeps **insertion order** (until you sort/reorder),
  - allows **duplicates** (and `null` in `ArrayList`/`LinkedList`),
  - **index-based** access (0-based),
  - `ListIterator` can move **both directions**.
- Hierarchy: `Iterable → Collection → List`. In **Java 21+** it's `Collection → SequencedCollection → List` (the article states the 21+ version without saying so; on Java 17 there's no `SequencedCollection`).
- Implementations:

| Class | Backed by | `get(i)` | add/remove at end | add/remove in middle | Notes |
|---|---|---|---|---|---|
| `ArrayList` | resizable array | O(1) | amortised O(1) | O(n) shift | default choice; grows ~1.5× |
| `LinkedList` | doubly linked list | O(n) | O(1) | O(1) **once you're at the position** (finding it is O(n)) | also a `Deque`; more memory per element |
| `Vector` | synchronized array | O(1) | O(1) | O(n) | legacy |
| `Stack` | extends `Vector` | | | | legacy LIFO — use `ArrayDeque` |
| `CopyOnWriteArrayList` | copy on every write | O(1) | O(n) | O(n) | thread-safe, read-heavy (my addition) |

- Key methods:

| Method | Does |
|---|---|
| `add(e)` / `add(i, e)` | append / insert (valid `i`: `0..size()`) |
| `addAll(c)` / `addAll(i, c)` | append / insert many |
| `get(i)` | read by index |
| `set(i, e)` | replace, **returns old value** |
| `remove(int i)` | remove by index, returns element |
| `remove(Object o)` | remove first equal element, returns boolean |
| `indexOf(o)` / `lastIndexOf(o)` | first/last index or `-1` |
| `contains`, `size`, `isEmpty`, `clear` | usual |
| `subList(from, to)` | **view** of `[from, to)` |
| `sort(cmp)` | sort in place (`null` = natural order) |
| `replaceAll(op)` | transform each element (Java 8) |
| `listIterator()` | bidirectional iterator with `add`/`set` |
| `equals` / `hashCode` | same elements in same order ⇒ equal, regardless of class |

- Bad index → `IndexOutOfBoundsException`.
- Creating lists (my addition):
  - `new ArrayList<>()` — mutable.
  - `List.of(a, b)` (Java 9) — **immutable**, no `null`s.
  - `Arrays.asList(a, b)` — **fixed-size** view over an array: `set` works, `add`/`remove` throw.
  - `List.copyOf(list)` (Java 10) — immutable copy.
  - `stream.toList()` (Java 16) — immutable list.
- Java 21 adds `getFirst()`, `getLast()`, `reversed()`, `addFirst()`… — on Java 17 use `get(0)` and `get(size()-1)` (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedList;
import java.util.List;
import java.util.ListIterator;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("Ravi");
        names.add("Asha");
        names.add(0, "Meena");                 // insert at index 0
        names.add("Asha");                     // duplicates allowed
        System.out.println(names);             // [Meena, Ravi, Asha, Asha]

        // Access / update
        System.out.println(names.get(1));      // Ravi
        String old = names.set(1, "Kiran");
        System.out.println(old + " -> " + names); // Ravi -> [Meena, Kiran, Asha, Asha]

        // Search
        System.out.println(names.indexOf("Asha"));     // 2
        System.out.println(names.lastIndexOf("Asha")); // 3
        System.out.println(names.indexOf("Zoya"));     // -1
        System.out.println(names.contains("Meena"));   // true

        // Remove by index vs by object
        names.remove(0);                       // index
        names.remove("Asha");                  // first matching object
        System.out.println(names);             // [Kiran, Asha]

        // Integer overload trap
        List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));
        nums.remove(1);                        // removes INDEX 1 (20)
        nums.remove(Integer.valueOf(10));      // removes VALUE 10
        System.out.println(nums);              // [30]

        // Sorting and transforming
        List<String> cities = new ArrayList<>(List.of("Pune", "Delhi", "Agra", "Chennai"));
        cities.sort(null);                     // natural order
        System.out.println(cities);            // [Agra, Chennai, Delhi, Pune]
        cities.sort(Comparator.comparing(String::length).thenComparing(Comparator.reverseOrder()));
        System.out.println(cities);            // [Pune, Agra, Delhi, Chennai]
        cities.replaceAll(String::toUpperCase);
        System.out.println(cities);            // [PUNE, AGRA, DELHI, CHENNAI]

        // subList is a VIEW
        List<Integer> data = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        data.subList(1, 3).clear();            // removes elements at index 1 and 2
        System.out.println(data);              // [1, 4, 5]

        // ListIterator: both directions + modify while iterating
        List<String> letters = new LinkedList<>(List.of("a", "b", "c"));
        ListIterator<String> it = letters.listIterator();
        while (it.hasNext()) {
            String s = it.next();
            if (s.equals("b")) it.add("b2");   // insert after "b"
        }
        StringBuilder back = new StringBuilder();
        while (it.hasPrevious()) back.append(it.previous());
        System.out.println(letters + " backwards: " + back); // [a, b, b2, c] backwards: cb2ba

        // Fixed-size vs immutable lists
        List<String> fixed = Arrays.asList("x", "y");
        fixed.set(0, "z");                     // allowed
        System.out.println(fixed);             // [z, y]
        try {
            fixed.add("w");
        } catch (UnsupportedOperationException e) {
            System.out.println("Arrays.asList is fixed-size"); // Arrays.asList is fixed-size
        }
        try {
            List.of("x").set(0, "y");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");        // List.of is immutable
        }

        // equals compares elements in order, not the class
        System.out.println(new ArrayList<>(List.of(1, 2)).equals(new LinkedList<>(List.of(1, 2)))); // true

        // Bad index
        try {
            data.get(10);
        } catch (IndexOutOfBoundsException e) {
            System.out.println(e.getMessage()); // Index 10 out of bounds for length 3
        }
    }
}
```

## Common mistakes / gotchas
- `list.remove(1)` on `List<Integer>` removes **index** 1, not the value 1.
- Removing inside a for-each → `ConcurrentModificationException`; use `removeIf` or an `Iterator`.
- Using `LinkedList` for "faster inserts" — in practice `ArrayList` is faster for almost everything (cache-friendly); `LinkedList.get(i)` in a loop is O(n²).
- `Arrays.asList(int[])` gives `List<int[]>` with one element, not a list of ints.
- Modifying the parent list structurally after creating a `subList` makes the sublist throw `ConcurrentModificationException`.
- `new ArrayList<>(100)` sets **capacity**, not size — `get(0)` still throws.

## My doubts / to revisit
- [ ] Benchmark `ArrayList` vs `LinkedList` inserting at the middle (JMH).
- [ ] How does `ArrayList` grow exactly (`oldCapacity + (oldCapacity >> 1)`)?
- [ ] Practise Java 21 `reversed()` / `getFirst()` once I move to 21.
