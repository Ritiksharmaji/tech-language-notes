# Collections Class in Java

**Source:** https://www.geeksforgeeks.org/java/collections-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Collections` (with an **s**) is a **utility class**: only `static` methods, private constructor → can't be instantiated. Don't confuse with the `Collection` **interface**.
- It works on any `Collection` / `List` / `Set` / `Map` — sorting, searching, building special collections, and wrapping collections in **views**.
- Method groups:

| Group | Methods |
|---|---|
| Sorting / ordering | `sort(list)`, `sort(list, cmp)`, `reverse`, `reverseOrder()`, `reverseOrder(cmp)`, `shuffle(list)`, `shuffle(list, rnd)`, `rotate(list, d)`, `swap(list, i, j)` |
| Searching / comparing | `binarySearch(list, key[, cmp])`, `min`, `max` (with optional comparator), `frequency(c, o)`, `disjoint(c1, c2)`, `indexOfSubList`, `lastIndexOfSubList` |
| Modifying | `addAll(c, elems...)`, `copy(dest, src)`, `fill(list, v)`, `replaceAll(list, old, new)` |
| Creating | `emptyList/Set/Map` (+ Sorted/Navigable variants), `singleton`, `singletonList`, `singletonMap`, `nCopies(n, v)`, `newSetFromMap(map)` |
| Conversion / legacy | `asLifoQueue(deque)`, `enumeration(c)`, `list(enumeration)`, `emptyEnumeration`, `emptyIterator`, `emptyListIterator` |
| Synchronized views | `synchronizedCollection/List/Set/Map/SortedSet/SortedMap/NavigableSet/NavigableMap` |
| Unmodifiable views | `unmodifiableCollection/List/Set/Map/SortedSet/SortedMap/NavigableSet/NavigableMap` |
| Type-checked views | `checkedCollection/List/Set/Map/Queue/SortedSet/...` |

- **`binarySearch`** requires the list to be **sorted** (by the same ordering). If not found it returns `-(insertionPoint) - 1` — always negative. On an unsorted list the result is undefined.
- `Collections.sort(list)` is a **stable** merge sort (TimSort). Since Java 8 it just calls `list.sort(null)` — prefer `list.sort(...)` directly (my addition).
- `copy(dest, src)` needs `dest.size() >= src.size()` (size, not capacity) — else `IndexOutOfBoundsException`.
- `nCopies` and `singletonList` return **immutable** lists.
- **Views vs copies** (my addition):
  - `unmodifiableList(list)` is a read-only **view** — changes to the original show through it.
  - `List.copyOf(list)` (Java 10+) is a true immutable **copy**.
  - `List.of(...)`, `Set.of(...)`, `Map.of(...)` (Java 9+) are the modern replacement for `emptyList()`, `singletonList()`, `Arrays.asList` in many cases. They reject `null`.
- **Synchronized views** lock on every method call, but **iteration is not atomic** — wrap loops in `synchronized (syncList) { ... }`. For real concurrent code prefer `ConcurrentHashMap`, `CopyOnWriteArrayList` (my addition).
- `checkedList` catches wrong-type inserts through raw types at insert time instead of a later `ClassCastException`.
- The enumeration methods exist for legacy APIs (`Vector`, `Hashtable`) — rarely needed now.

## Example
```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>();
        Collections.addAll(nums, 42, 7, 19, 7, 3);
        System.out.println(nums);                                   // [42, 7, 19, 7, 3]

        // Sorting / ordering
        Collections.sort(nums);
        System.out.println(nums);                                   // [3, 7, 7, 19, 42]
        nums.sort(Collections.reverseOrder());
        System.out.println(nums);                                   // [42, 19, 7, 7, 3]
        Collections.reverse(nums);
        System.out.println(nums);                                   // [3, 7, 7, 19, 42]
        Collections.rotate(nums, 2);
        System.out.println(nums);                                   // [19, 42, 3, 7, 7]
        Collections.swap(nums, 0, 4);
        System.out.println(nums);                                   // [7, 42, 3, 7, 19]
        Collections.shuffle(nums, new Random(1));                   // fixed seed → same order every run
        System.out.println(nums.size());                            // 5

        // Searching (binarySearch needs a sorted list)
        Collections.sort(nums);                                     // [3, 7, 7, 19, 42]
        System.out.println(Collections.binarySearch(nums, 19));     // 3
        System.out.println(Collections.binarySearch(nums, 20));     // -5  (-(4) - 1: would go at index 4)
        System.out.println(Collections.max(nums) + " " + Collections.min(nums)); // 42 3
        System.out.println(Collections.frequency(nums, 7));         // 2
        System.out.println(Collections.disjoint(nums, List.of(1, 2))); // true
        System.out.println(Collections.indexOfSubList(nums, List.of(7, 19))); // 2

        // Modifying
        Collections.replaceAll(nums, 7, 8);
        System.out.println(nums);                                   // [3, 8, 8, 19, 42]
        List<String> slots = new ArrayList<>(Collections.nCopies(3, "free"));
        Collections.fill(slots, "taken");
        System.out.println(slots);                                  // [taken, taken, taken]
        List<String> dest = new ArrayList<>(Arrays.asList("a", "b", "c", "d"));
        Collections.copy(dest, List.of("x", "y"));
        System.out.println(dest);                                   // [x, y, c, d]

        // Creating special collections
        System.out.println(Collections.emptyList());                // []
        System.out.println(Collections.singletonMap("Asha", 90));   // {Asha=90}
        System.out.println(Collections.nCopies(3, "ha"));           // [ha, ha, ha]

        // Unmodifiable VIEW vs immutable COPY
        List<String> names = new ArrayList<>(List.of("Asha", "Ravi"));
        List<String> view = Collections.unmodifiableList(names);
        List<String> copy = List.copyOf(names);
        names.add("Meena");
        System.out.println(view);                                   // [Asha, Ravi, Meena]  (view sees changes)
        System.out.println(copy);                                   // [Asha, Ravi]          (copy doesn't)
        try {
            view.add("Kiran");
        } catch (UnsupportedOperationException e) {
            System.out.println("view is read-only");                // view is read-only
        }

        // Synchronized view: iterate inside a synchronized block
        List<Integer> sync = Collections.synchronizedList(new ArrayList<>(List.of(1, 2, 3)));
        int sum = 0;
        synchronized (sync) {
            for (int n : sync) sum += n;
        }
        System.out.println(sum);                                    // 6

        // Checked view catches wrong types early (via raw type)
        List<String> checked = Collections.checkedList(new ArrayList<>(), String.class);
        @SuppressWarnings({"rawtypes", "unchecked"})
        List raw = checked;
        try {
            raw.add(123);
        } catch (ClassCastException e) {
            System.out.println("checkedList rejected Integer");      // checkedList rejected Integer
        }
    }
}
```

## Common mistakes / gotchas
- `Collection` (interface) vs `Collections` (utility class) vs `Arrays` (utility class for arrays).
- `binarySearch` on an unsorted list → wrong answers, no exception.
- `Collections.copy` into an empty `ArrayList` with big capacity → `IndexOutOfBoundsException: Source does not fit in dest` (size matters, not capacity).
- Trying to `add` to `emptyList()`, `singletonList()`, `nCopies()` → `UnsupportedOperationException`.
- Treating `unmodifiableList` as a snapshot — it's a live view of the original.
- `shuffle` without a seeded `Random` gives a different order each run (use a seed in tests).

## My doubts / to revisit
- [ ] When is `newSetFromMap` useful (e.g. a concurrent set from `ConcurrentHashMap`)?
- [ ] Compare `synchronizedMap` vs `ConcurrentHashMap` performance under contention.
- [ ] Java 21 adds `Collections.unmodifiableSequencedCollection` etc. — look at these later.
