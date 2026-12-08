# Loops in Java

**Source:** https://www.geeksforgeeks.org/java/loops-in-java/
**Date studied:** 2026-12-08

## Key points
- A loop repeats a block **while** its condition is `true` and stops when it becomes `false`. (The article phrases it as "until a condition is met" — it's really *while* true.)

### `for` loop — when you know how many times
```java
for (initialization; condition; update) { body }
```
- Order: init (once) → check condition → body → update → check condition → ...
- All three parts are optional: `for (;;)` is an infinite loop.
- Several variables: `for (int i = 0, j = 10; i < j; i++, j--)` (my addition).
- The loop variable's scope is the loop only.

### `while` loop — when you don't know how many times
- Condition checked **before** each pass → body may run **0 times**.
- You update the variable yourself inside the body (forget → infinite loop).

### `do-while` loop — at least once
- Body runs first, condition checked **after** → runs **at least once**. Ends with `while (cond);` — note the semicolon.
- Typical use: menus, "ask again until valid input".

### Enhanced `for` (for-each)
- `for (Type item : arrayOrIterable) { ... }` — no index, can't go out of bounds.
- Limits (my addition): no index available, can't go backwards, can't replace array elements (assigning to `item` changes only the local copy), and **removing from a collection inside for-each throws `ConcurrentModificationException`** — use `Iterator.remove()` or `list.removeIf(...)`.

| Loop | Condition checked | Minimum runs | Update | Best for |
|---|---|---|---|---|
| `for` | before | 0 | in header | known count / index needed |
| `while` | before | 0 | in body | unknown count (read until done) |
| `do-while` | after | 1 | in body | run once, then maybe repeat |
| for-each | — (iterator) | 0 | automatic | visiting every element |

### Beyond the article (my additions)
- **Nested loops**: inner loop runs fully for each outer pass → O(n·m).
- **Labeled `break` / `continue`** to control outer loops — see `13-jump-statements.md`.
- **Iterating a Map**: `for (var e : map.entrySet()) { e.getKey(); e.getValue(); }`.
- **Streams / `forEach`** (Java 8+): `IntStream.range(0, 5).forEach(...)`, `list.forEach(System.out::println)` — an alternative for simple transformations, not a full replacement for loops.
- Variables used inside lambdas in a loop must be effectively final — can't capture the changing `i` directly.

## Example
```java
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        // for: even numbers 2..10
        for (int i = 2; i <= 10; i += 2) {
            System.out.print(i + " ");
        }
        System.out.println();                              // 2 4 6 8 10

        // for with two variables
        for (int lo = 0, hi = 4; lo < hi; lo++, hi--) {
            System.out.print("(" + lo + "," + hi + ")");
        }
        System.out.println();                              // (0,4)(1,3)

        // while: unknown number of steps -> digits of a number
        int n = 9071, digits = 0;
        while (n > 0) {
            n /= 10;
            digits++;
        }
        System.out.println("digits = " + digits);          // digits = 4

        // while may run zero times; do-while runs at least once
        int count = 10;
        while (count < 5) {
            System.out.println("while body");              // (never printed)
        }
        do {
            System.out.println("do-while body ran once");  // do-while body ran once
        } while (count < 5);

        // for-each over an array
        String[] names = {"Asha", "Ravi", "Meera"};
        for (String name : names) {
            System.out.print(name.charAt(0));
        }
        System.out.println();                              // ARM

        // assigning to the for-each variable does NOT change the array
        int[] nums = {1, 2, 3};
        for (int x : nums) {
            x *= 10;
        }
        System.out.println(nums[0]);                       // 1

        // nested loops: small multiplication table
        for (int r = 1; r <= 3; r++) {
            StringBuilder row = new StringBuilder();
            for (int c = 1; c <= 3; c++) {
                row.append(r * c).append('\t');
            }
            System.out.println(row.toString().trim());     // 1	2	3  /  2	4	6  /  3	6	9
        }

        // removing while iterating: use Iterator (or removeIf)
        List<Integer> marks = new ArrayList<>(List.of(35, 80, 20, 90));
        Iterator<Integer> it = marks.iterator();
        while (it.hasNext()) {
            if (it.next() < 40) {
                it.remove();
            }
        }
        System.out.println(marks);                         // [80, 90]
        try {
            for (Integer m : marks) {
                if (m == 90) marks.remove(m);              // modifies list during for-each
            }
        } catch (java.util.ConcurrentModificationException e) {
            System.out.println("ConcurrentModificationException"); // ConcurrentModificationException
        }

        // iterating a map
        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 3, "ink", 1));
        for (var e : stock.entrySet()) {
            System.out.print(e.getKey() + "=" + e.getValue() + " ");
        }
        System.out.println();                              // ink=1 pen=3

        // stream alternative
        int sumOfSquares = IntStream.rangeClosed(1, 4).map(i -> i * i).sum();
        System.out.println(sumOfSquares);                  // 30
    }
}
```

## Common mistakes / gotchas
- **Off-by-one**: `i <= arr.length` → `ArrayIndexOutOfBoundsException`; use `i < arr.length`.
- **Infinite loop**: forgetting the update in `while`, or updating the wrong variable.
- **Stray semicolon**: `for (int i = 0; i < 5; i++);` — empty body, the block below runs once (and `i` isn't in scope there → compile error, which at least catches it).
- Forgetting `;` after `do { } while (cond)` → `error: ';' expected`.
- Changing the loop counter inside a `for` body → skipped/repeated iterations.
- Removing from a list inside for-each → `ConcurrentModificationException` (sometimes it *doesn't* throw, e.g. removing the second-to-last element — don't rely on it).
- `for (int i = 0; i < 10; i += 0.5)` with an int counter: `+= 0.5` casts back, `i` never changes → infinite loop.
- Using `float`/`double` as loop counters → rounding means you may get one iteration more/less than expected.

## My doubts / to revisit
- [ ] Why does removing the second-to-last element in for-each not throw CME? (look at `hasNext` in ArrayList's iterator)
- [ ] When are streams slower than plain loops?
- [ ] Practice loop invariants for binary search.
