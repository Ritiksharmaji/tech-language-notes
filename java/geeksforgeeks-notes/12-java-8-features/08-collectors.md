# Collectors in Java

**Source:** https://www.geeksforgeeks.org/java/java-collectors/
**Date studied:** 2026-12-08

## Key points
- A `Collector<T, A, R>` describes how `stream.collect(...)` accumulates elements of type `T` (using a mutable container `A`) into a final result `R`. `java.util.stream.Collectors` is the utility class of ready-made collectors (Java 8).
- Collectors covered by the article:

| Collector | Result | Notes |
|---|---|---|
| `toList()` | `List<T>` | keeps order + duplicates; type/mutability **not guaranteed** |
| `toSet()` | `Set<T>` | removes duplicates; no order guarantee |
| `toCollection(Supplier)` | any collection | `toCollection(TreeSet::new)`, `toCollection(ArrayDeque::new)` |
| `toMap(keyFn, valueFn)` | `Map<K,V>` | **throws `IllegalStateException` on duplicate keys** without a merge function |
| `toMap(keyFn, valueFn, mergeFn)` | `Map<K,V>` | `mergeFn` decides on collisions, e.g. `(a, b) -> a` keep first, `Integer::sum` add |
| `collectingAndThen(downstream, finisher)` | anything | post-process, e.g. make unmodifiable, `Long` → `int` |
| `counting()` | `Long` | usually as a downstream of `groupingBy` |
| `groupingBy(classifier)` | `Map<K, List<T>>` | default value collector = `toList()`, map = `HashMap` |
| `joining()`, `joining(delim)`, `joining(delim, prefix, suffix)` | `String` | only for `CharSequence` elements |
| `mapping(fn, downstream)` | depends | transform before collecting, mostly inside `groupingBy` |

- Important ones the article skips (my addition):

| Collector | Purpose |
|---|---|
| `partitioningBy(predicate[, downstream])` | split into `{false=..., true=...}` — always has both keys |
| `groupingBy(classifier, mapFactory, downstream)` | choose map type, e.g. `TreeMap::new` for sorted keys |
| `summingInt/Long/Double`, `averagingInt/...` | totals / averages |
| `summarizingInt` | count, sum, min, max, average in one go |
| `minBy(comparator)`, `maxBy(comparator)` | return `Optional<T>` |
| `reducing(...)` | general reduction as a downstream |
| `filtering(pred, downstream)` (Java 9), `flatMapping` (Java 9) | filter/flat-map inside a group |
| `toUnmodifiableList/Set/Map` (Java 10) | immutable results, reject nulls |
| `teeing(c1, c2, merger)` (Java 12) | run two collectors and combine results |

- `toMap` also rejects **null values** (NPE from `HashMap.merge`) — a common surprise (my addition).
- Java 16 added `stream.toList()` as a shortcut — returns an unmodifiable list (different from `Collectors.toList()`).
- Groups from `groupingBy` are in `HashMap` order (looks random); pass `TreeMap::new` or `LinkedHashMap::new` when output order matters.
- Article issues: the `counting()` section's description actually describes `joining()` (copy-paste slip), and a sentence in `toSet()` is cut off — the table above has the correct meaning.

## Example
```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    record City(String name, String state, double temp) {}

    public static void main(String[] args) {
        List<City> readings = List.of(
                new City("Pune", "MH", 31.5),
                new City("Mumbai", "MH", 33.0),
                new City("Pune", "MH", 29.0),
                new City("Jaipur", "RJ", 38.5),
                new City("Udaipur", "RJ", 34.0),
                new City("Mumbai", "MH", 32.0));

        // toList / toSet / toCollection
        List<String> names = readings.stream().map(City::name).collect(Collectors.toList());
        System.out.println(names);                       // [Pune, Mumbai, Pune, Jaipur, Udaipur, Mumbai]
        Set<String> unique = readings.stream().map(City::name)
                .collect(Collectors.toCollection(TreeSet::new));
        System.out.println(unique);                      // [Jaipur, Mumbai, Pune, Udaipur]
        System.out.println(readings.stream().map(City::state).collect(Collectors.toSet()).size()); // 2

        // toMap: duplicate keys without merge -> exception
        try {
            readings.stream().collect(Collectors.toMap(City::name, City::temp));
        } catch (IllegalStateException e) {
            System.out.println("toMap failed: " + e.getMessage().startsWith("Duplicate key")); // toMap failed: true
        }
        // toMap with merge (keep max) into a sorted map
        Map<String, Double> maxTemp = readings.stream().collect(
                Collectors.toMap(City::name, City::temp, Math::max, TreeMap::new));
        System.out.println(maxTemp);                     // {Jaipur=38.5, Mumbai=33.0, Pune=31.5, Udaipur=34.0}

        // groupingBy + counting (TreeMap for stable output)
        Map<String, Long> countByCity = readings.stream().collect(
                Collectors.groupingBy(City::name, TreeMap::new, Collectors.counting()));
        System.out.println(countByCity);                 // {Jaipur=1, Mumbai=2, Pune=2, Udaipur=1}

        // groupingBy + mapping
        Map<String, List<Double>> tempsByCity = readings.stream().collect(
                Collectors.groupingBy(City::name, TreeMap::new,
                        Collectors.mapping(City::temp, Collectors.toList())));
        System.out.println(tempsByCity);                 // {Jaipur=[38.5], Mumbai=[33.0, 32.0], Pune=[31.5, 29.0], Udaipur=[34.0]}

        // collectingAndThen: count as int / unmodifiable list
        int total = readings.stream().collect(Collectors.collectingAndThen(Collectors.counting(), Long::intValue));
        System.out.println(total);                       // 6
        List<String> locked = readings.stream().map(City::state).distinct()
                .collect(Collectors.collectingAndThen(Collectors.toList(), Collections::unmodifiableList));
        System.out.println(locked);                      // [MH, RJ]

        // joining (three forms)
        Stream<String> s1 = Stream.of("a", "b", "c");
        System.out.println(s1.collect(Collectors.joining()));                    // abc
        System.out.println(unique.stream().collect(Collectors.joining(" | "))); // Jaipur | Mumbai | Pune | Udaipur
        System.out.println(unique.stream().collect(Collectors.joining(", ", "{", "}"))); // {Jaipur, Mumbai, Pune, Udaipur}

        // (my addition) partitioningBy, averaging, summarizing, maxBy
        Map<Boolean, List<String>> hot = readings.stream().collect(
                Collectors.partitioningBy(c -> c.temp() >= 33,
                        Collectors.mapping(City::name, Collectors.toList())));
        System.out.println(hot);                         // {false=[Pune, Pune, Mumbai], true=[Mumbai, Jaipur, Udaipur]}

        Map<String, Double> avgByState = readings.stream().collect(
                Collectors.groupingBy(City::state, TreeMap::new, Collectors.averagingDouble(City::temp)));
        System.out.println(avgByState);                  // {MH=31.375, RJ=36.25}

        DoubleSummaryStatistics stats = readings.stream().collect(Collectors.summarizingDouble(City::temp));
        System.out.println(stats.getMin() + " " + stats.getMax() + " " + stats.getSum()); // 29.0 38.5 198.0

        Optional<City> hottest = readings.stream().collect(Collectors.maxBy(Comparator.comparingDouble(City::temp)));
        System.out.println(hottest.map(City::name).orElse("-")); // Jaipur

        // teeing (Java 12): min and max in one pass
        String range = readings.stream().map(City::temp).collect(Collectors.teeing(
                Collectors.minBy(Comparator.<Double>naturalOrder()),
                Collectors.maxBy(Comparator.<Double>naturalOrder()),
                (mn, mx) -> mn.get() + ".." + mx.get()));
        System.out.println(range);                       // 29.0..38.5

        // toUnmodifiableList rejects changes
        List<String> fixed = names.stream().collect(Collectors.toUnmodifiableList());
        try {
            fixed.add("Delhi");
        } catch (UnsupportedOperationException e) {
            System.out.println("unmodifiable");          // unmodifiable
        }
    }
}
```

## Common mistakes / gotchas
- `toMap` without a merge function on data with duplicate keys → `IllegalStateException: Duplicate key ...`.
- `toMap` with a `null` value → `NullPointerException`.
- Relying on `HashMap` iteration order from `groupingBy` / `toMap` — pass a map factory if order matters.
- Mutating the list from `Collectors.toList()` works today but isn't promised; use `toCollection(ArrayList::new)` if you need mutability.
- `joining` only works on `CharSequence` streams — `map(String::valueOf)` first for numbers.
- `counting()` returns `Long`, not `int`/`Integer`.
- `partitioningBy` always returns both `true` and `false` keys (even when empty), `groupingBy` only has keys that occurred.

## My doubts / to revisit
- [ ] Write a custom collector with `Collector.of(supplier, accumulator, combiner, finisher)`.
- [ ] How do `groupingByConcurrent` and parallel streams interact?
