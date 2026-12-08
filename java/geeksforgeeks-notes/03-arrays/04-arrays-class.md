# Arrays Class in Java

**Source:** https://www.geeksforgeeks.org/java/array-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Arrays` is a **utility class**: only `static` methods for sorting, searching, comparing, filling, copying, hashing, printing and converting arrays. It has a **private constructor** — you never write `new Arrays()`.
- Needs `import java.util.Arrays;` (it's not in `java.lang`).
- Most methods are **overloaded** for every primitive type + `Object[]`/`T[]`.
- **Ranges** follow the usual Java rule: `fromIndex` **inclusive**, `toIndex` **exclusive**.
- Main methods, grouped:

| Group | Methods | Notes |
|---|---|---|
| Printing | `toString`, `deepToString` | `deep*` for nested arrays |
| Sorting | `sort(a)`, `sort(a, from, to)`, `sort(a, comparator)`, `parallelSort` | primitives: dual-pivot quicksort; objects: stable TimSort |
| Searching | `binarySearch(a, key)`, `binarySearch(a, from, to, key)` | array **must be sorted** |
| Comparing | `equals`, `deepEquals`, `compare` (9+), `mismatch` (9+), `compareUnsigned` (9+) | `compare` is lexicographic |
| Filling | `fill(a, v)`, `fill(a, from, to, v)`, `setAll`, `parallelSetAll` | `setAll` uses index → value function |
| Copying | `copyOf(a, newLength)`, `copyOfRange(a, from, to)` | pads with defaults if longer |
| Hashing | `hashCode`, `deepHashCode` | content-based |
| Converting | `asList`, `stream` (8+), `spliterator` | |
| Other | `parallelPrefix` | running "prefix" combine, e.g. cumulative sums |

- **`binarySearch`** returns the index if found; otherwise `-(insertionPoint) - 1` (always negative). On an **unsorted** array the result is undefined. With duplicates, any matching index may be returned.
- **`asList`**:
  - returns a **fixed-size** list **backed by** the array: `set` works and writes through to the array; `add`/`remove` throw `UnsupportedOperationException`.
  - with a primitive array (`int[]`) you get a `List<int[]>` of **one** element — use `Integer[]` or `Arrays.stream(...).boxed()`.
  - (my addition) `List.of(...)` (Java 9+) is fully **immutable** and rejects `null`s — different from `asList`.
- **`copyOf`** truncates or pads (with `0`/`false`/`null`) — a handy way to "grow" an array (my addition).
- **`equals` vs `==`** (my addition): `Arrays.equals(a, b)` compares contents; `a.equals(b)` is just `==`.
- **`sort` with a comparator** works only on object arrays — `int[]` can't be sorted descending directly; box it or sort then reverse (my addition).
- **`fill` with objects** (my addition): `Arrays.fill(rows, new int[3])` puts the **same** array object in every slot.
- **Streams** (my addition): `Arrays.stream(nums).sum()/max()/average()` — often cleaner than a manual loop.
- `System.arraycopy(src, srcPos, dest, destPos, len)` is the low-level copy used by `copyOf` (my addition).

## Example
```java
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int[] nums = {42, 7, 19, 3, 25};

        // print + sort
        System.out.println(Arrays.toString(nums));            // [42, 7, 19, 3, 25]
        Arrays.sort(nums);
        System.out.println(Arrays.toString(nums));            // [3, 7, 19, 25, 42]

        // binary search (sorted!)
        System.out.println(Arrays.binarySearch(nums, 19));    // 2
        System.out.println(Arrays.binarySearch(nums, 20));    // -4  (insertion point 3 → -3-1)
        System.out.println(Arrays.binarySearch(nums, 1, 3, 7)); // 1 (search only indices 1..2)

        // partial sort: indices 1 to 3 (exclusive end)
        int[] part = {9, 8, 7, 6, 5};
        Arrays.sort(part, 1, 4);
        System.out.println(Arrays.toString(part));            // [9, 6, 7, 8, 5]

        // sort objects with a comparator (stable)
        String[] names = {"Ravi", "Asha", "Meera", "Om"};
        Arrays.sort(names, Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));
        System.out.println(Arrays.toString(names));           // [Om, Asha, Ravi, Meera]

        // fill, setAll
        int[] zeros = new int[4];
        Arrays.fill(zeros, 7);
        System.out.println(Arrays.toString(zeros));           // [7, 7, 7, 7]
        Arrays.fill(zeros, 1, 3, 0);
        System.out.println(Arrays.toString(zeros));           // [7, 0, 0, 7]
        int[] evens = new int[5];
        Arrays.setAll(evens, i -> i * 2);
        System.out.println(Arrays.toString(evens));           // [0, 2, 4, 6, 8]

        // copyOf / copyOfRange
        System.out.println(Arrays.toString(Arrays.copyOf(nums, 7)));        // [3, 7, 19, 25, 42, 0, 0]
        System.out.println(Arrays.toString(Arrays.copyOfRange(nums, 1, 3))); // [7, 19]

        // compare / equals / mismatch
        int[] a = {1, 2, 3};
        int[] b = {1, 2, 4};
        System.out.println(Arrays.equals(a, new int[]{1, 2, 3}));  // true
        System.out.println(a.equals(new int[]{1, 2, 3}));          // false
        System.out.println(Arrays.compare(a, b));                  // -1
        System.out.println(Arrays.mismatch(a, b));                 // 2

        // prefix sums
        int[] running = {1, 2, 3, 4};
        Arrays.parallelPrefix(running, Integer::sum);
        System.out.println(Arrays.toString(running));         // [1, 3, 6, 10]

        // streams
        System.out.println(Arrays.stream(nums).sum());        // 96
        System.out.println(Arrays.stream(nums).max().getAsInt()); // 42

        // asList: fixed-size, backed by the array
        String[] cities = {"Pune", "Delhi", "Goa"};
        List<String> list = Arrays.asList(cities);
        list.set(0, "Mumbai");
        System.out.println(cities[0]);                        // Mumbai (write-through)
        try {
            list.add("Agra");
        } catch (UnsupportedOperationException e) {
            System.out.println("add() not supported");        // add() not supported
        }
        System.out.println(Arrays.asList(new int[]{1, 2}).size());       // 1  (List<int[]>!)
        System.out.println(Arrays.asList(new Integer[]{1, 2}).size());   // 2

        // 2D helpers
        int[][] grid = {{1, 2}, {3, 4}};
        System.out.println(Arrays.deepToString(grid));        // [[1, 2], [3, 4]]
        System.out.println(Arrays.deepEquals(grid, new int[][]{{1, 2}, {3, 4}})); // true

        // ❌ new Arrays();
        //    error: Arrays() has private access in Arrays
        // ❌ Arrays.sort(nums, Comparator.reverseOrder());
        //    error: no suitable method found for sort(int[],Comparator<T#1>)
    }
}
```

## Common mistakes / gotchas
- `binarySearch` on an unsorted array — returns garbage, no exception.
- Treating `Arrays.asList` as a normal `ArrayList` (`add` throws). Wrap it: `new ArrayList<>(Arrays.asList(...))`.
- `Arrays.asList(intArray)` — one element, not many.
- `Arrays.toString` on 2D arrays — use `deepToString`.
- Reverse-sorting an `int[]` with a comparator — not possible directly.
- `Arrays.fill` with one mutable object shares it in every slot.
- Using `a.equals(b)` or `a == b` to compare contents.

## My doubts / to revisit
- [ ] When is `parallelSort` actually faster than `sort` (array size threshold)?
- [ ] Why is object sorting stable (TimSort) but primitive sorting not guaranteed to be?
- [ ] `Arrays.compare` vs `mismatch` — real use cases?
