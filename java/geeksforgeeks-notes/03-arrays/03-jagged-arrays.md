# Jagged Arrays in Java

**Source:** https://www.geeksforgeeks.org/java/jagged-array-in-java/
**Date studied:** 2026-12-08

## Key points
- A **jagged (ragged) array** is a 2D (or higher) array whose **rows have different lengths**. Possible because a Java 2D array is an array of separate row arrays.
- Good for irregular data: marks per student when each took a different number of tests, Pascal's triangle, triangular matrices, adjacency lists, items per order.
- **Creating** — give only the row count, then allocate each row:
  ```java
  int[][] j = new int[3][];   // 3 rows, all null for now
  j[0] = new int[2];
  j[1] = new int[4];
  j[2] = new int[1];
  ```
- **Three ways to initialize:**
  1. `new int[3][]` then `j[i] = new int[size]` (sizes can come from runtime input).
  2. `int[][] j = { new int[]{1, 2}, new int[]{3, 4, 5} };` — inner arrays created explicitly.
  3. `int[][] j = { {1, 2}, {3, 4, 5}, {6} };` — plain nested initializer.
- `j.length` = number of rows; `j[i].length` = length of **that** row → always loop with `j[i].length`.
- Rows start as `null` until allocated → using one early gives `NullPointerException`.
- **Advantages:** no wasted slots when rows differ a lot; row sizes decided at run time.
- **Limitations:** a row's length is fixed once created — "resizing" means replacing the row (`j[1] = Arrays.copyOf(j[1], 6)`); code that assumes equal row lengths breaks.
- **Not faster** than rectangular arrays by itself — the benefit is memory and flexibility.
- for-each over rows (`for (int[] row : j)`) is the cleanest traversal (my addition).
- Rows can even be **shared** (`j[2] = j[0]`) — changes through one show in the other. Usually a bug (my addition).
- **Modern alternative** (my addition): when rows need to grow, `List<List<Integer>>` is easier; jagged primitive arrays are still better for fixed, large numeric data (no boxing).

## Example
```java
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // 1. row count first, each row allocated separately (triangle shape)
        int[][] tri = new int[4][];
        int value = 1;
        for (int r = 0; r < tri.length; r++) {
            tri[r] = new int[r + 1];
            for (int c = 0; c < tri[r].length; c++) tri[r][c] = value++;
        }
        for (int[] row : tri) System.out.println(Arrays.toString(row));
        // [1]
        // [2, 3]
        // [4, 5, 6]
        // [7, 8, 9, 10]

        // 2. nested initializer: tests taken by each student
        int[][] scores = { {78, 84}, {91, 66, 73, 88}, {59} };
        String[] names = {"Asha", "Ravi", "Meera"};
        for (int i = 0; i < scores.length; i++) {
            double avg = Arrays.stream(scores[i]).average().orElse(0);
            System.out.printf("%s: %d tests, avg %.1f%n", names[i], scores[i].length, avg);
        }
        // Asha: 2 tests, avg 81.0
        // Ravi: 4 tests, avg 79.5
        // Meera: 1 tests, avg 59.0

        // Pascal's triangle — a classic jagged shape
        int[][] pascal = new int[5][];
        for (int r = 0; r < pascal.length; r++) {
            pascal[r] = new int[r + 1];
            pascal[r][0] = pascal[r][r] = 1;
            for (int c = 1; c < r; c++) pascal[r][c] = pascal[r - 1][c - 1] + pascal[r - 1][c];
        }
        System.out.println(Arrays.toString(pascal[4]));   // [1, 4, 6, 4, 1]

        // 3. sizes read at run time (from a String instead of the keyboard)
        Scanner in = new Scanner("3\n2 10 20\n0\n3 1 2 3");
        int[][] data = new int[in.nextInt()][];
        for (int r = 0; r < data.length; r++) {
            data[r] = new int[in.nextInt()];
            for (int c = 0; c < data[r].length; c++) data[r][c] = in.nextInt();
        }
        System.out.println(Arrays.deepToString(data));   // [[10, 20], [], [1, 2, 3]]

        // "resizing" a row = replacing it
        data[1] = Arrays.copyOf(data[1], 2);
        System.out.println(Arrays.deepToString(data));   // [[10, 20], [0, 0], [1, 2, 3]]

        // unallocated row → null
        int[][] empty = new int[2][];
        System.out.println(empty[0]);                     // null
        try {
            System.out.println(empty[0].length);
        } catch (NullPointerException e) {
            System.out.println("NPE: row 0 was never allocated"); // NPE: row 0 was never allocated
        }

        // assuming equal lengths breaks
        try {
            System.out.println(scores[2][1]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println(e.getMessage());           // Index 1 out of bounds for length 1
        }
    }
}
```

## Common mistakes / gotchas
- Looping with `scores[0].length` for every row.
- Forgetting to allocate a row after `new int[n][]`.
- `new int[][]` with no sizes at all doesn't compile (`array dimension missing`).
- Aliasing rows by assigning one row to another slot.
- Expecting a speed-up just from using jagged arrays.

## My doubts / to revisit
- [ ] Memory comparison: `int[1000][]` jagged vs `int[1000][1000]` when most rows are short.
- [ ] When to switch from `int[][]` to `List<int[]>` or `List<List<Integer>>`.
- [ ] Can a 3D array be jagged at both levels? Try it.
