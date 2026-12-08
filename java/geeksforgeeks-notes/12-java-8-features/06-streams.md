# Streams in Java

**Source:** https://www.geeksforgeeks.org/java/java-8-stream-tutorial/
**Date studied:** 2026-12-08

## Key points
- The **Stream API** (`java.util.stream`, Java 8) processes data in a declarative, functional style: you say *what* (filter, map, sort, reduce, collect), not *how* (loops, indexes).
- A stream **does not store data** — it pulls elements from a source (collection, array, generator, file, ...) and pushes them through a pipeline. The source is not modified.
- **Pipeline = source → zero or more intermediate ops → exactly one terminal op.**
- Creating streams:

| Source | Code |
|---|---|
| Collection | `list.stream()`, `list.parallelStream()` |
| Array | `Arrays.stream(arr)`, `Arrays.stream(arr, from, to)` |
| Fixed values | `Stream.of("a", "b")` |
| Infinite | `Stream.iterate(1, n -> n * 2)`, `Stream.generate(supplier)` → need `limit` |
| Bounded iterate (my addition, Java 9) | `Stream.iterate(1, n -> n <= 100, n -> n * 2)` |
| Numeric range | `IntStream.range(0, 5)` (end exclusive), `rangeClosed(1, 5)` |
| Lines of a file | `Files.lines(path)` (must be closed → try-with-resources) |
| Characters | `"text".chars()` → `IntStream` |
| Nullable single value (my addition, Java 9) | `Stream.ofNullable(x)` |

- **Intermediate operations** return a new stream and are **lazy** — nothing runs until a terminal op is called:
  - stateless: `filter`, `map`, `flatMap`, `peek`, `mapToInt/Obj`
  - stateful: `distinct`, `sorted`, `skip`, `limit`
  - Java 9+: `takeWhile`, `dropWhile`; Java 16: `mapMulti` (my addition)
- **Terminal operations** trigger the work and close the stream:
  - `forEach`, `forEachOrdered`, `collect`, `toList()` (**Java 16**, returns an unmodifiable list), `toArray`
  - `reduce`, `count`, `min`, `max`, `sum`/`average` (primitive streams)
  - `anyMatch`, `allMatch`, `noneMatch`, `findFirst`, `findAny` (return `Optional` for the find ones)
- **Short-circuiting**: `limit`, `findFirst`, `anyMatch` etc. can stop early — which is why infinite streams work at all.
- **Laziness + vertical processing** (my addition): elements go through the whole pipeline one by one (`filter → map → ...` for element 1, then element 2), not stage by stage. Shown in the example with `peek`.
- Stream types:

| Type | Notes |
|---|---|
| Sequential | default, one thread, encounter order kept |
| Parallel | `parallel()` / `parallelStream()`, uses the common `ForkJoinPool`; `forEach` order is **not** deterministic |
| Infinite | `iterate` / `generate`, bound with `limit`/`takeWhile` |
| Primitive | `IntStream`, `LongStream`, `DoubleStream` → no boxing, extra `sum()`, `average()`, `summaryStatistics()`, `boxed()` |

- Stream vs Collection:

| Collection | Stream |
|---|---|
| stores elements in memory | computes elements on demand |
| can be iterated many times | **single use** — reusing throws `IllegalStateException` |
| external iteration (for loop) | internal iteration |
| eager | lazy |
| can be modified (add/remove) | source must not be modified during the pipeline |

- **Parallel is not automatically faster** (the article oversells it): it has splitting/merging overhead; good for large, CPU-heavy, easily splittable data (arrays, `ArrayList`, ranges), bad for small lists, `LinkedList`, I/O, or ordered/stateful operations. The article's parallel output looks fixed but actually varies per run.
- Side effects in lambdas (modifying external lists, counters) break with parallel streams — use `collect`/`reduce` instead (my addition).
- `reduce(identity, accumulator)`: identity must be a true neutral value (0 for sum, 1 for product, "" for concat).
- Files: `Files.lines` returns a stream backed by an open file → always `try (Stream<String> lines = Files.lines(p)) { ... }`. For writing, `Files.write(path, list)` is simpler than a `PrintWriter` loop (my addition).

## Example
```java
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    record Txn(int id, String type, int value) {}

    public static void main(String[] args) throws IOException {
        List<Integer> nums = List.of(5, 3, 8, 1, 8, 6, 2);

        // 1. a classic pipeline: source -> intermediate -> terminal
        List<Integer> result = nums.stream()
                .filter(n -> n % 2 == 0)        // 8, 8, 6, 2
                .distinct()                     // 8, 6, 2
                .sorted()                       // 2, 6, 8
                .map(n -> n * 10)               // 20, 60, 80
                .collect(Collectors.toList());
        System.out.println(result);                                   // [20, 60, 80]
        System.out.println(nums);                                     // [5, 3, 8, 1, 8, 6, 2]  (source unchanged)

        // 2. laziness: nothing runs without a terminal operation
        Stream<Integer> notRun = nums.stream().peek(n -> System.out.println("never printed"));
        // 3. vertical processing + short-circuit
        Optional<Integer> firstBig = nums.stream()
                .peek(n -> System.out.print("see " + n + "; "))
                .filter(n -> n > 4)
                .findFirst();
        System.out.println("-> " + firstBig.get());                   // see 5; -> 5

        // 4. creating streams in different ways
        System.out.println(Stream.iterate(1, n -> n * 2).limit(5).collect(Collectors.toList()));       // [1, 2, 4, 8, 16]
        System.out.println(Stream.iterate(1, n -> n < 50, n -> n * 3).collect(Collectors.toList()));   // [1, 3, 9, 27]
        System.out.println(IntStream.rangeClosed(1, 5).sum());        // 15
        System.out.println(Arrays.stream(new int[]{4, 9, 1}).max().getAsInt()); // 9
        System.out.println("banana".chars().filter(c -> c == 'a').count());      // 3

        // 5. reduce, count, match
        int product = nums.stream().reduce(1, (a, b) -> a * b);
        System.out.println(product);                                  // 11520
        System.out.println(nums.stream().anyMatch(n -> n > 7));       // true
        System.out.println(nums.stream().noneMatch(n -> n < 0));      // true

        // 6. flatMap: list of lists -> one stream
        List<List<String>> teams = List.of(List.of("Asha", "Ravi"), List.of("Meera"));
        System.out.println(teams.stream().flatMap(List::stream).map(String::toUpperCase)
                .collect(Collectors.joining(", ")));                  // ASHA, RAVI, MEERA

        // 7. primitive stream statistics
        IntSummaryStatistics st = nums.stream().mapToInt(Integer::intValue).summaryStatistics();
        System.out.println(st.getMin() + " " + st.getMax() + " " + st.getAverage()); // 1 8 4.714285714285714

        // 8. takeWhile / dropWhile (Java 9) on ordered data
        List<Integer> sortedNums = List.of(1, 2, 3, 10, 4);
        System.out.println(sortedNums.stream().takeWhile(n -> n < 5).collect(Collectors.toList())); // [1, 2, 3]
        System.out.println(sortedNums.stream().dropWhile(n -> n < 5).collect(Collectors.toList())); // [10, 4]

        // 9. real-world: grocery transactions sorted by value desc -> ids
        List<Txn> txns = List.of(new Txn(1, "GROCERY", 300), new Txn(2, "FUEL", 900),
                new Txn(3, "GROCERY", 150), new Txn(4, "GROCERY", 700));
        List<Integer> ids = txns.stream()
                .filter(t -> t.type().equals("GROCERY"))
                .sorted(Comparator.comparingInt(Txn::value).reversed())
                .map(Txn::id)
                .toList();                                            // Java 16+, unmodifiable
        System.out.println(ids);                                      // [4, 1, 3]

        // 10. streams are single-use
        Stream<String> once = Stream.of("a", "b");
        once.count();
        try {
            once.count();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());   // stream has already been operated upon or closed
        }

        // 11. parallel: sum is deterministic, forEach ORDER is not
        System.out.println(IntStream.rangeClosed(1, 1000).parallel().sum()); // 500500
        // IntStream.range(0, 5).parallel().forEach(System.out::print);   // output order varies, e.g. 24301

        // 12. files: write, then read with try-with-resources (temp dir, cleaned up)
        Path dir = Files.createTempDirectory("streams-demo");
        Path file = dir.resolve("notes.txt");
        Files.write(file, List.of("java", "streams are lazy", "ok", "collectors"));
        try (Stream<String> lines = Files.lines(file)) {
            System.out.println(lines.filter(l -> l.length() > 3).map(String::toUpperCase).toList());
            // [JAVA, STREAMS ARE LAZY, COLLECTORS]
        }
        Files.delete(file);
        Files.delete(dir);
    }
}
```

## Common mistakes / gotchas
- Reusing a stream → `IllegalStateException: stream has already been operated upon or closed`.
- Forgetting the terminal operation, then wondering why `peek`/`map` "didn't run".
- Infinite `iterate`/`generate` without `limit`; also `distinct()`/`sorted()` on an infinite stream never finish.
- `stream.toList()` (Java 16) returns an **unmodifiable** list; `Collectors.toList()` makes no guarantee (currently an `ArrayList`).
- `Files.lines` without try-with-resources leaks a file handle.
- `parallel()` + shared mutable state = race conditions. `forEach` on parallel streams is unordered; use `forEachOrdered` if order matters.
- `Stream<int[]>` from `Stream.of(intArray)` — `Stream.of` on a primitive array gives a stream of *one* array; use `Arrays.stream` / `IntStream.of`.
- Checked exceptions inside `map` lambdas must be caught/wrapped.

## My doubts / to revisit
- [ ] How do spliterator characteristics (SIZED, ORDERED, ...) affect `count()` skipping `peek`?
- [ ] Benchmark parallel vs sequential with JMH for a realistic workload.
- [ ] When to use `mapMulti` (Java 16) instead of `flatMap`?
