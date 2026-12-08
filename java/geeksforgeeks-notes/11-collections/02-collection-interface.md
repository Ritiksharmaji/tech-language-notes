# Collection Interface in Java

**Source:** https://www.geeksforgeeks.org/java/collection-interface-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.util.Collection<E>` is the **root interface** of the collections hierarchy for "a group of elements". It **extends `Iterable<E>`**, so every collection works in a for-each loop.
- `Map` is part of the Collections Framework but **does not extend `Collection`** (it stores key–value pairs, not single elements).
- It's an interface → can't do `new Collection<>()`. Program to the interface: `Collection<String> c = new ArrayList<>();`.
- Hierarchy (Java 17):

```
Iterable
 └─ Collection
     ├─ List        → ArrayList, LinkedList, (Vector, Stack — legacy)
     ├─ Set         → HashSet, LinkedHashSet
     │   └─ SortedSet
     │       └─ NavigableSet → TreeSet
     └─ Queue       → PriorityQueue
         └─ Deque   → ArrayDeque, LinkedList
```

- Sub-interfaces:

| Interface | Order | Duplicates | Special |
|---|---|---|---|
| `List` | insertion order, index-based | ✅ | `get(i)`, `set`, `add(i, e)` |
| `Set` | depends on impl | ❌ | `HashSet` (none), `LinkedHashSet` (insertion), `TreeSet` (sorted) |
| `SortedSet` | sorted | ❌ | `first`, `last`, `headSet`, `tailSet`, `subSet` |
| `NavigableSet` | sorted | ❌ | `lower` (<), `floor` (≤), `ceiling` (≥), `higher` (>), `pollFirst`, `descendingSet` |
| `Queue` | usually FIFO (or priority) | ✅ | `offer`, `poll`, `peek` |
| `Deque` | both ends | ✅ | `addFirst/Last`, `pollFirst/Last`, `push/pop` — use as queue **or** stack |

- **Java 21** adds `SequencedCollection` / `SequencedSet` (`getFirst()`, `getLast()`, `reversed()` …) between `Collection` and `List`/`Deque`/`LinkedHashSet`. Not available in Java 17.
- Main methods:

| Category | Methods |
|---|---|
| Add | `add(e)`, `addAll(c)` — return `true` if the collection changed |
| Remove | `remove(o)`, `removeAll(c)`, `retainAll(c)` (keep only common = intersection), `removeIf(pred)` (Java 8), `clear()` |
| Query | `contains(o)`, `containsAll(c)`, `size()`, `isEmpty()` |
| Traverse | `iterator()`, for-each, `forEach(action)` (from `Iterable`), `stream()`, `parallelStream()`, `spliterator()` |
| Convert | `toArray()`, `toArray(T[])`, `toArray(IntFunction)` (Java 11) |
| Object | `equals`, `hashCode` |

- No index access on `Collection` itself — only `List` has `get(i)`.
- `contains` and `remove(Object)` use **`equals()`** (and hashing collections also `hashCode()`), so element classes must implement them correctly.
- Mutating methods are "optional operations": immutable collections (`List.of`, `Collections.unmodifiable…`) throw `UnsupportedOperationException` (my addition).
- Legacy classes `Vector`, `Stack` still appear in the article's hierarchy; prefer `ArrayList` and `ArrayDeque` (my addition).
- Accept the most general type you need in method parameters (`Collection<? extends Number>`), return specific-but-interface types (my addition).

## Example
```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        // Same interface, different implementations
        Collection<String> list = new ArrayList<>();
        Collection<String> set = new HashSet<>();
        Collection<String> queue = new ArrayDeque<>();

        for (Collection<String> c : List.of(list, set, queue)) {
            c.add("Asha");
            c.add("Ravi");
            c.add("Asha");                 // duplicate
        }
        System.out.println(list.size() + " " + set.size() + " " + queue.size()); // 3 2 3

        // add returns whether the collection changed
        System.out.println(set.add("Ravi"));                  // false (already there)

        // Querying
        System.out.println(list.contains("Ravi"));            // true
        System.out.println(list.containsAll(List.of("Asha", "Meena"))); // false
        System.out.println(list.isEmpty());                   // false

        // Bulk operations
        Collection<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        nums.removeIf(n -> n % 2 == 0);
        System.out.println(nums);                             // [1, 3, 5]
        nums.addAll(List.of(7, 9));
        nums.retainAll(List.of(3, 7, 100));                   // keep only common elements
        System.out.println(nums);                             // [3, 7]
        nums.removeAll(List.of(3));
        System.out.println(nums);                             // [7]

        // Iterating: for-each, Iterator, forEach
        Collection<String> fruits = new ArrayList<>(List.of("mango", "apple", "kiwi"));
        for (String f : fruits) System.out.print(f + " ");    // mango apple kiwi
        System.out.println();
        Iterator<String> it = fruits.iterator();
        while (it.hasNext()) {
            if (it.next().startsWith("a")) it.remove();       // safe removal
        }
        fruits.forEach(f -> System.out.print(f.toUpperCase() + " ")); // MANGO KIWI
        System.out.println();

        // Streams and arrays
        System.out.println(fruits.stream().mapToInt(String::length).sum()); // 9
        String[] arr = fruits.toArray(String[]::new);
        System.out.println(arr.length);                       // 2

        // NavigableSet (TreeSet) extras
        TreeSet<Integer> scores = new TreeSet<>(List.of(40, 10, 30, 20));
        System.out.println(scores);                           // [10, 20, 30, 40]
        System.out.println(scores.floor(25) + " " + scores.ceiling(25)); // 20 30
        System.out.println(scores.lower(10) + " " + scores.higher(40));  // null null
        System.out.println(scores.headSet(30));               // [10, 20]

        // contains() relies on equals(): records get it for free
        Collection<Point> pts = new HashSet<>();
        pts.add(new Point(1, 2));
        System.out.println(pts.contains(new Point(1, 2)));    // true

        // Immutable collections throw on mutation
        Collection<String> fixed = List.of("x");
        try {
            fixed.add("y");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");       // List.of is immutable
        }
    }
}

record Point(int x, int y) { }
```

## Common mistakes / gotchas
- Expecting `Map` to be a `Collection` — use `map.keySet()`, `map.values()`, `map.entrySet()` to get collection views.
- Modifying a collection inside a for-each loop → `ConcurrentModificationException`; use `iterator.remove()` or `removeIf`.
- On a `Collection<Integer>`, `remove(1)` removes the **element** 1; on a `List<Integer>` it removes **index** 1 — overload trap.
- Element classes without `equals`/`hashCode` → `contains` and `remove` don't find "equal" objects.
- `toArray()` returns `Object[]`; use `toArray(new String[0])` or `toArray(String[]::new)` for a typed array.

## My doubts / to revisit
- [ ] Study Java 21 `SequencedCollection` and how `reversed()` views work.
- [ ] When do `spliterator()` characteristics (SIZED, ORDERED…) matter for parallel streams?
- [ ] Look at `AbstractCollection` — what's the minimum needed to write my own collection?
