# Collection Framework Overview in Java

**Source:** https://www.geeksforgeeks.org/java/java-collection-tutorial/
**Date studied:** 2026-12-08

## Key points
- The **Java Collections Framework (JCF)** (`java.util`, since Java 1.2) = a set of **interfaces** (what a structure can do), **implementations** (how it's stored), and **algorithms** (`Collections`, `Arrays` utility methods) for groups of objects.
- Why use it instead of arrays: dynamic size, ready-made data structures, common interfaces (swap `ArrayList` for `LinkedList` without changing callers), built-in sort/search, less code, well-tested and fast.
- Collections hold **objects only** — primitives are autoboxed (`List<Integer>`, not `List<int>`).
- **Big picture**:

```
Iterable
 └─ Collection
     ├─ List   : ArrayList, LinkedList, (Vector, Stack)
     ├─ Set    : HashSet, LinkedHashSet, EnumSet
     │    └─ SortedSet → NavigableSet : TreeSet, ConcurrentSkipListSet
     └─ Queue  : PriorityQueue, ConcurrentLinkedQueue, BlockingQueue impls
          └─ Deque : ArrayDeque, LinkedList
Map (separate hierarchy)
 ├─ HashMap, LinkedHashMap, IdentityHashMap, WeakHashMap, EnumMap, (Hashtable)
 └─ SortedMap → NavigableMap : TreeMap, ConcurrentSkipListMap
```

- **Choosing a collection** (my addition — the most useful table to remember):

| Need | Use |
|---|---|
| ordered list, index access | `ArrayList` |
| queue / stack / both ends | `ArrayDeque` |
| priority (smallest/largest first) | `PriorityQueue` |
| unique elements, fast lookup | `HashSet` |
| unique + insertion order | `LinkedHashSet` |
| unique + sorted / range queries | `TreeSet` |
| key → value, fast | `HashMap` |
| key → value, insertion order / LRU | `LinkedHashMap` |
| key → value, sorted keys | `TreeMap` |
| enum keys / elements | `EnumMap` / `EnumSet` |
| thread-safe map | `ConcurrentHashMap` |
| thread-safe list, mostly reads | `CopyOnWriteArrayList` |
| producer–consumer | `ArrayBlockingQueue` / `LinkedBlockingQueue` |
| fixed constants | `List.of`, `Set.of`, `Map.of` (immutable) |

- **Big-O cheat sheet** (my addition):

| | get/contains | add | remove |
|---|---|---|---|
| `ArrayList` | `get(i)` O(1), `contains` O(n) | O(1) amortised at end | O(n) |
| `LinkedList` | O(n) | O(1) at ends | O(1) at ends, O(n) by index/value |
| `HashSet`/`HashMap` | O(1) avg | O(1) avg | O(1) avg |
| `TreeSet`/`TreeMap` | O(log n) | O(log n) | O(log n) |
| `PriorityQueue` | `peek` O(1), `contains` O(n) | O(log n) | `poll` O(log n) |
| `ArrayDeque` | — | O(1) at ends | O(1) at ends |

- **Legacy classes** the article lists without warning (my addition): `Vector`, `Stack`, `Hashtable`, `Enumeration` — synchronized on every call, older API. Prefer `ArrayList`, `ArrayDeque`, `HashMap`/`ConcurrentHashMap`, `Iterator`.
- Abstract skeletons `AbstractList`, `AbstractSequentialList`, `AbstractSet`, `AbstractMap` make writing your own collection easy.
- Supporting pieces: `Iterator`/`ListIterator` (traversal), `Comparable`/`Comparator` (ordering), `Collections`/`Arrays` (algorithms).
- **Concurrent collections** (`java.util.concurrent`): `ConcurrentHashMap`, `CopyOnWriteArrayList`, `ConcurrentLinkedQueue`, `BlockingQueue` (`ArrayBlockingQueue`, `LinkedBlockingQueue`), `ConcurrentSkipListMap/Set`.
- **Modern Java additions** the overview skips (my addition):
  - Java 5: generics, for-each, autoboxing.
  - Java 7: diamond `new ArrayList<>()`.
  - Java 8: `forEach`, `removeIf`, `Map.merge/compute…`, **streams** (`list.stream().filter(...).map(...).toList()`), `Comparator.comparing`.
  - Java 9/10: `List.of`, `Set.of`, `Map.of`, `copyOf`.
  - Java 16: `Stream.toList()`.
  - Java 21: `SequencedCollection`, `SequencedSet`, `SequencedMap` (`getFirst`, `getLast`, `reversed`).
- Program to interfaces: `List<String> names = new ArrayList<>();` not `ArrayList<String> names = …`.

## Example
```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import java.util.Queue;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

public class Main {
    enum Status { PENDING, SHIPPED, DELIVERED }

    record Order(int id, String customer, double amount, Status status) { }

    public static void main(String[] args) throws InterruptedException {
        // List: ordered, duplicates allowed
        List<Order> orders = new ArrayList<>(List.of(
            new Order(1, "Asha", 250.0, Status.SHIPPED),
            new Order(2, "Ravi", 120.0, Status.PENDING),
            new Order(3, "Asha", 560.0, Status.DELIVERED),
            new Order(4, "Meena", 90.0, Status.PENDING),
            new Order(5, "Ravi", 310.0, Status.SHIPPED)));
        System.out.println("orders: " + orders.size());                // orders: 5

        // Set: unique customers in first-seen order
        Set<String> customers = new LinkedHashSet<>();
        for (Order o : orders) customers.add(o.customer());
        System.out.println(customers);                                 // [Asha, Ravi, Meena]

        // Map: total per customer, sorted by name
        Map<String, Double> totals = new TreeMap<>();
        for (Order o : orders) totals.merge(o.customer(), o.amount(), Double::sum);
        System.out.println(totals);                                    // {Asha=810.0, Meena=90.0, Ravi=430.0}

        // EnumMap: count per status
        Map<Status, Integer> byStatus = new EnumMap<>(Status.class);
        for (Order o : orders) byStatus.merge(o.status(), 1, Integer::sum);
        System.out.println(byStatus);                                  // {PENDING=2, SHIPPED=2, DELIVERED=1}

        // Queue (FIFO): process pending orders in arrival order
        Queue<Order> pending = new ArrayDeque<>();
        for (Order o : orders) if (o.status() == Status.PENDING) pending.offer(o);
        System.out.println("next pending: " + pending.poll().id());    // next pending: 2

        // PriorityQueue: biggest order first
        Queue<Order> big = new PriorityQueue<>((a, b) -> Double.compare(b.amount(), a.amount()));
        big.addAll(orders);
        System.out.println("largest: " + big.poll().id());             // largest: 3

        // Deque as undo stack
        Deque<String> undo = new ArrayDeque<>();
        undo.push("add item"); undo.push("apply coupon");
        System.out.println("undo: " + undo.pop());                     // undo: apply coupon

        // Streams (Java 8+) over collections
        List<Integer> bigIds = orders.stream()
            .filter(o -> o.amount() > 200)
            .map(Order::id)
            .toList();
        System.out.println(bigIds);                                    // [1, 3, 5]
        Map<String, List<Integer>> idsByCustomer = orders.stream()
            .collect(Collectors.groupingBy(Order::customer, TreeMap::new,
                     Collectors.mapping(Order::id, Collectors.toList())));
        System.out.println(idsByCustomer);                             // {Asha=[1, 3], Meena=[4], Ravi=[2, 5]}

        // Thread-safe map updated from several threads
        Map<String, Integer> hits = new ConcurrentHashMap<>();
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 0; i < 1000; i++) {
            pool.submit(() -> hits.merge("home", 1, Integer::sum));
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);
        System.out.println(hits);                                      // {home=1000}

        // A plain HashMap would lose updates under the same load (result varies), so don't share it

        // Immutable factory collections
        Map<String, Integer> limits = Map.of("free", 3, "pro", 50);
        System.out.println(limits.get("pro"));                         // 50
        Map<String, Integer> copy = new HashMap<>(limits);             // mutable copy when needed
        copy.put("team", 200);
        System.out.println(copy.size());                               // 3
    }
}
```

## Common mistakes / gotchas
- Using the wrong collection type: `List.contains` in a loop (O(n²)) when a `HashSet` gives O(1).
- Reaching for `Vector`/`Hashtable`/`Stack` from old tutorials.
- Sharing `HashMap`/`ArrayList` between threads without synchronisation — lost updates or corrupted state; use concurrent collections.
- Assuming `List.of`/`Map.of` are mutable, or that they accept `null`.
- Storing primitives in huge collections → boxing overhead (each `Integer` ~16 bytes + reference); consider `int[]` or primitive streams.
- Declaring variables with the implementation type (`ArrayList<String> x`) — makes swapping implementations harder.

## My doubts / to revisit
- [ ] Draw the full hierarchy including Java 21 Sequenced* interfaces.
- [ ] Learn when primitive-collection libraries (Eclipse Collections, fastutil) are worth it.
- [ ] Compare `Collections.synchronizedList` vs `CopyOnWriteArrayList` for a read-heavy cache.
