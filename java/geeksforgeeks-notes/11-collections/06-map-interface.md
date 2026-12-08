# Map Interface in Java

**Source:** https://www.geeksforgeeks.org/java/map-interface-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Map<K, V>` stores **key → value** pairs. **Keys are unique**, values can repeat. Putting an existing key **replaces** the value.
- `Map` does **not** extend `Collection`, but it's part of the Collections Framework. Get collection **views** with `keySet()`, `values()`, `entrySet()` — views write through (removing from `keySet()` removes the entry).
- Hierarchy: `Map → SortedMap → NavigableMap → TreeMap`. Java 21 adds `SequencedMap` (`firstEntry()`, `lastEntry()`, `reversed()`) for `LinkedHashMap`/`TreeMap`.
- Implementations:

| Class | Order | `null` key / values | Time | Notes |
|---|---|---|---|---|
| `HashMap` | none guaranteed | 1 null key, null values ✅ | O(1) avg | default choice |
| `LinkedHashMap` | insertion order (or access order → LRU) | ✅ | O(1) | |
| `TreeMap` | sorted by key (natural / `Comparator`) | null key ❌ | O(log n) | `NavigableMap`: `floorKey`, `ceilingKey`, `headMap`, `tailMap`, `firstKey`… |
| `Hashtable` | none | ❌ / ❌ | O(1) | legacy, synchronized |
| `ConcurrentHashMap` | none | ❌ / ❌ | O(1) | thread-safe, use instead of `Hashtable` (my addition) |
| `EnumMap`, `WeakHashMap`, `IdentityHashMap` | special purpose | | | (my addition) |

- Core methods: `put`, `get` (returns `null` if absent), `remove`, `containsKey`, `containsValue` (O(n)!), `size`, `isEmpty`, `clear`, `putAll`, `keySet`, `values`, `entrySet`.
- Java 8 **default methods** — the article lists only a few; the full useful set (my addition):

| Method | Does |
|---|---|
| `getOrDefault(k, def)` | value or default |
| `putIfAbsent(k, v)` | put only if missing (or mapped to null) |
| `computeIfAbsent(k, k -> new …)` | create value lazily — perfect for `Map<K, List<V>>` grouping |
| `computeIfPresent(k, (k, v) -> …)` | update if present; return `null` to remove |
| `compute(k, (k, v) -> …)` | always recompute (v may be null) |
| `merge(k, v, Integer::sum)` | insert v, or combine with existing — perfect for counting |
| `forEach((k, v) -> …)` | iterate pairs |
| `replaceAll((k, v) -> …)` | transform all values |
| `remove(k, v)` / `replace(k, old, new)` | conditional update |

- **Iterating**: `for (Map.Entry<K, V> e : map.entrySet())` is the efficient way (no extra lookup per key). `map.forEach(...)` is shortest.
- Creating (my addition): `Map.of("a", 1, "b", 2)` (up to 10 pairs), `Map.ofEntries(Map.entry(...), ...)`, `Map.copyOf(m)` — immutable, no `null`s, order unspecified.
- **Keys must have correct `equals`/`hashCode`** (hash maps) or `compareTo` (tree maps), and should be **immutable**. Strings, boxed numbers, enums, records are good keys.
- `HashMap` internals in one line: array of buckets, index = `hash(key) & (n-1)`, collisions chained (turned into a red-black tree when a bucket holds > 8), resizes ×2 when size > capacity × 0.75 (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> marks = new LinkedHashMap<>();   // keeps insertion order for predictable output
        marks.put("Asha", 85);
        marks.put("Ravi", 72);
        marks.put("Meena", 91);
        Integer previous = marks.put("Ravi", 78);              // same key → replaces
        System.out.println(previous + " " + marks);            // 72 {Asha=85, Ravi=78, Meena=91}

        System.out.println(marks.get("Asha"));                 // 85
        System.out.println(marks.get("Zoya"));                 // null
        System.out.println(marks.getOrDefault("Zoya", 0));     // 0
        System.out.println(marks.containsKey("Meena") + " " + marks.containsValue(100)); // true false

        // Iterating
        for (Map.Entry<String, Integer> e : marks.entrySet()) {
            System.out.print(e.getKey() + ":" + e.getValue() + " ");  // Asha:85 Ravi:78 Meena:91
        }
        System.out.println();
        marks.forEach((name, m) -> { if (m > 80) System.out.print(name + " "); }); // Asha Meena
        System.out.println();

        // Counting with merge
        Map<String, Integer> freq = new TreeMap<>();
        for (String w : "to be or not to be".split(" ")) {
            freq.merge(w, 1, Integer::sum);
        }
        System.out.println(freq);                              // {be=2, not=1, or=1, to=2}

        // Grouping with computeIfAbsent
        Map<Integer, List<String>> byLength = new TreeMap<>();
        for (String city : List.of("Pune", "Agra", "Delhi", "Goa", "Surat")) {
            byLength.computeIfAbsent(city.length(), k -> new ArrayList<>()).add(city);
        }
        System.out.println(byLength);                          // {3=[Goa], 4=[Pune, Agra], 5=[Delhi, Surat]}

        // putIfAbsent, computeIfPresent, replaceAll, remove
        marks.putIfAbsent("Asha", 0);                          // no change
        marks.putIfAbsent("Kiran", 60);
        marks.computeIfPresent("Ravi", (k, v) -> v + 5);
        marks.replaceAll((k, v) -> Math.min(v, 90));           // cap at 90
        marks.remove("Kiran");
        System.out.println(marks);                             // {Asha=85, Ravi=83, Meena=90}

        // Views write through
        marks.keySet().remove("Asha");
        System.out.println(marks + " values=" + marks.values()); // {Ravi=83, Meena=90} values=[83, 90]

        // TreeMap navigation
        TreeMap<Integer, String> grades = new TreeMap<>(Map.of(90, "A", 75, "B", 60, "C", 0, "F"));
        System.out.println(grades.floorEntry(82).getValue());  // B  (largest key <= 82)
        System.out.println(grades.firstKey() + " " + grades.lastKey()); // 0 90
        System.out.println(grades.headMap(75));                // {0=F, 60=C}

        // HashMap allows one null key; TreeMap doesn't
        Map<String, String> hm = new HashMap<>();
        hm.put(null, "no key");
        System.out.println(hm.get(null));                      // no key
        try {
            new TreeMap<String, String>().put(null, "x");
        } catch (NullPointerException e) {
            System.out.println("TreeMap rejects null key");    // TreeMap rejects null key
        }

        // Immutable factory
        Map<String, Integer> fixed = Map.of("x", 1);
        try {
            fixed.put("y", 2);
        } catch (UnsupportedOperationException e) {
            System.out.println("Map.of is immutable");         // Map.of is immutable
        }
    }
}
```

## Common mistakes / gotchas
- `get()` returning `null` is ambiguous (missing key vs. null value) — use `containsKey` or `getOrDefault`.
- Unboxing a missing value: `int m = marks.get("Zoya");` → `NullPointerException`.
- Iterating `keySet()` then calling `get(key)` for each — double lookup; iterate `entrySet()`.
- Modifying the map (put/remove) while iterating its views → `ConcurrentModificationException`; use `iterator.remove()`, `entrySet().removeIf(...)`, or `replaceAll`.
- Expecting `HashMap` / `Map.of` to keep order — use `LinkedHashMap` or `TreeMap`.
- Mutable keys (e.g. a `List` key you later modify) → entry becomes unreachable.
- `computeIfAbsent` mapping function that modifies the same map → `ConcurrentModificationException` (Java 9+ detects it).

## My doubts / to revisit
- [ ] How does `ConcurrentHashMap` lock per bin, and why can't it hold `null`?
- [ ] Build an LRU cache with `LinkedHashMap(accessOrder = true)` + `removeEldestEntry`.
- [ ] Java 21 `SequencedMap` methods: `pollFirstEntry`, `putFirst` on `LinkedHashMap`.
