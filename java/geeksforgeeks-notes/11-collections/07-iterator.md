# Iterator in Java

**Source:** https://www.geeksforgeeks.org/java/iterators-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Iterator<E>` is a **cursor** that walks a collection one element at a time, **forward only**. Works for every `Collection` (`List`, `Set`, `Queue`) and for map views (`map.entrySet().iterator()`).
- Get one with `collection.iterator()`. The method comes from **`Iterable<T>`**, which `Collection` **extends** (the article says classes "implement" Iterable — more precisely, `Collection extends Iterable`).
- Methods:

| Method | Does | Throws |
|---|---|---|
| `hasNext()` | `true` if more elements remain | — |
| `next()` | returns next element and moves the cursor | `NoSuchElementException` when none left |
| `remove()` | removes the element **last returned by `next()`** (optional) | `IllegalStateException` if `next()` wasn't called / called `remove()` twice; `UnsupportedOperationException` if not supported |
| `forEachRemaining(action)` | runs the action on the rest (Java 8) | — |

- **Cursor model**: starts **before** the first element; each `next()` jumps over one element; when it's after the last, `hasNext()` is `false`.
- **Safe removal while iterating**: only `iterator.remove()` is allowed. Calling `list.remove(...)` inside a loop over the same list → `ConcurrentModificationException` (**fail-fast**, based on an internal `modCount`) (my addition on modCount).
- Since Java 8, `collection.removeIf(predicate)` is the simpler way to filter in place (my addition).
- The **for-each loop** is syntactic sugar for an `Iterator` — any class implementing `Iterable<T>` can be used in `for (T x : obj)` (my addition).
- Cursor family:

| | `Enumeration` | `Iterator` | `ListIterator` |
|---|---|---|---|
| Since | 1.0 (legacy) | 1.2 | 1.2 |
| Works on | `Vector`, `Hashtable` | all collections | `List` only |
| Direction | forward | forward | **both** (`hasPrevious`, `previous`) |
| Modify | ❌ | `remove` | `remove`, `set`, `add` |
| Index | ❌ | ❌ | `nextIndex`, `previousIndex` |

- **Fail-fast vs fail-safe** (my addition): `ArrayList`/`HashMap` iterators are fail-fast (throw CME). Concurrent collections (`CopyOnWriteArrayList`, `ConcurrentHashMap`) are **weakly consistent / fail-safe**: they iterate over a snapshot or tolerate changes, never throw CME.
- `Spliterator` (Java 8) is the "splittable iterator" used by parallel streams (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.ListIterator;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.concurrent.CopyOnWriteArrayList;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7));

        // Basic loop + safe removal of odd numbers
        Iterator<Integer> it = nums.iterator();
        while (it.hasNext()) {
            int n = it.next();
            if (n % 2 != 0) it.remove();
        }
        System.out.println(nums);                         // [2, 4, 6]

        // next() past the end
        Iterator<Integer> done = List.of(1).iterator();
        done.next();
        try {
            done.next();
        } catch (NoSuchElementException e) {
            System.out.println("no more elements");       // no more elements
        }

        // remove() without next() → IllegalStateException
        try {
            nums.iterator().remove();
        } catch (IllegalStateException e) {
            System.out.println("call next() before remove()"); // call next() before remove()
        }

        // Modifying the list directly during for-each → fail-fast
        try {
            for (Integer n : nums) {
                if (n == 2) nums.remove(n);          // remove(Object), not remove(index)
            }
        } catch (java.util.ConcurrentModificationException e) {
            System.out.println("ConcurrentModificationException"); // ConcurrentModificationException
        }

        // forEachRemaining
        Iterator<String> names = List.of("Asha", "Ravi", "Meena").iterator();
        System.out.println("first: " + names.next());     // first: Asha
        names.forEachRemaining(n -> System.out.print(n + " ")); // Ravi Meena
        System.out.println();

        // ListIterator: indexes, set, add, and going backwards
        List<String> words = new ArrayList<>(List.of("a", "b", "c"));
        ListIterator<String> li = words.listIterator();
        while (li.hasNext()) {
            int idx = li.nextIndex();
            String w = li.next();
            li.set(w.toUpperCase() + idx);                // replace current
        }
        li.add("END");                                    // insert at cursor
        System.out.println(words);                        // [A0, B1, C2, END]
        StringBuilder back = new StringBuilder();
        while (li.hasPrevious()) back.append(li.previous()).append(' ');
        System.out.println(back.toString().trim());       // END C2 B1 A0

        // Iterating and removing map entries
        Map<String, Integer> stock = new HashMap<>(Map.of("pen", 0, "book", 3, "bag", 0));
        stock.entrySet().removeIf(e -> e.getValue() == 0);
        System.out.println(stock);                        // {book=3}

        // Fail-safe iterator: works on a snapshot, no exception
        List<String> cow = new CopyOnWriteArrayList<>(List.of("x", "y"));
        for (String s : cow) cow.add(s + "!");
        System.out.println(cow);                          // [x, y, x!, y!]

        // Custom Iterable → usable in for-each
        for (int n : new Countdown(3)) System.out.print(n + " "); // 3 2 1
        System.out.println();
    }
}

class Countdown implements Iterable<Integer> {
    private final int start;
    Countdown(int start) { this.start = start; }

    @Override
    public Iterator<Integer> iterator() {
        return new Iterator<>() {
            private int current = start;
            @Override public boolean hasNext() { return current > 0; }
            @Override public Integer next() {
                if (!hasNext()) throw new NoSuchElementException();
                return current--;
            }
        };
    }
}
```

## Common mistakes / gotchas
- Calling `next()` twice in one loop iteration (e.g. `if (it.next() > 2) print(it.next())`) — skips elements and can throw.
- Removing via the collection instead of the iterator → `ConcurrentModificationException`. (Funny edge case: removing the **second-to-last** element may not throw, because `hasNext()` returns false early — don't rely on it.)
- `Iterator.remove()` on immutable collections (`List.of`) → `UnsupportedOperationException`.
- CME is not a threading guarantee — it's "best effort" detection; use concurrent collections for multi-threaded code.
- Writing a custom `next()` that doesn't throw `NoSuchElementException` at the end breaks the contract.

## My doubts / to revisit
- [ ] Look at `ArrayList.Itr` source to see `expectedModCount` checks.
- [ ] How does `Spliterator.trySplit()` divide work for parallel streams?
- [ ] Is `Iterator` still worth using vs streams for filtering in place?
