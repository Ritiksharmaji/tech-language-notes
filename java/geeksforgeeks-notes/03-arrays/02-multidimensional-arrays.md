# Multi-Dimensional Arrays in Java

**Source:** https://www.geeksforgeeks.org/java/multidimensional-arrays-in-java/
**Date studied:** 2026-12-08

## Key points
- A **multi-dimensional array** is an **array of arrays**. A 2D array is a table (rows × columns); a 3D array is a stack of 2D tables (layers × rows × columns).
- Used for matrices, grids/game boards, images (pixel matrices), seat layouts, timetables, dynamic-programming tables, graph adjacency matrices.
- **Declaration / creation:**
  ```java
  int[][] grid = new int[3][4];          // 3 rows, 4 columns, all 0
  int[][][] cube = new int[2][3][4];     // 2 layers of 3×4
  int[][] m = {{1, 2, 3}, {4, 5, 6}};    // initializer, 2×3
  ```
- **Total elements** = product of the sizes: `new int[2][3][4]` → 24 ints.
- **Indexing:** `grid[row][col]`, both zero-based. `cube[layer][row][col]`. So `grid[2][0]` is the **third** row, first column.
- **Sizes:** `grid.length` = number of rows; `grid[i].length` = number of columns **in row i**. For 3D: `cube.length`, `cube[0].length`, `cube[0][0].length`.
- **Traversal:** nested loops — one loop per dimension. Use `grid[i].length` (not a hard-coded column count) in the inner loop.
- **Rows can differ in length** (my addition, the article glosses over it): since each row is its own array, Java 2D arrays aren't necessarily rectangular → see [Jagged Arrays](03-jagged-arrays.md).
- **Only the first size is mandatory:** `new int[3][]` is fine (rows created later), `new int[][3]` is not (my addition).
- **Memory layout** (my addition): unlike C, a Java `int[3][4]` is **not** one contiguous block. It's one array of 3 references, each pointing to a separate `int[4]`. Row-by-row traversal (`[i][j]` with `j` inner) is more cache-friendly than column-by-column.
- **Printing** (my addition): `Arrays.toString(grid)` prints the row references (`[[I@...`); use `Arrays.deepToString(grid)`.
- **Copying** (my addition): `grid.clone()` is **shallow** — the rows are shared. Deep copy each row: `int[][] copy = Arrays.stream(grid).map(int[]::clone).toArray(int[][]::new);`.
- **Comparing:** `Arrays.deepEquals(a, b)` (my addition).
- **Reading input** — the article uses `Scanner(System.in)`; the same works with `new Scanner("2 3\n1 2 3\n4 5 6")` for testing without a keyboard (my addition).

## Example
```java
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // 2D: marks of 3 students (rows) in 4 subjects (columns)
        int[][] marks = {
            {80, 72, 90, 65},
            {55, 88, 70, 91},
            {68, 60, 75, 82}
        };
        System.out.println(marks.length + " rows, " + marks[0].length + " cols"); // 3 rows, 4 cols
        System.out.println(marks[1][3]);                 // 91  (2nd student, 4th subject)

        // row totals with nested loops
        for (int r = 0; r < marks.length; r++) {
            int sum = 0;
            for (int c = 0; c < marks[r].length; c++) sum += marks[r][c];
            System.out.println("Student " + (r + 1) + ": " + sum);
        }
        // Student 1: 307
        // Student 2: 304
        // Student 3: 285

        // matrix transpose (3x4 → 4x3)
        int[][] t = new int[marks[0].length][marks.length];
        for (int r = 0; r < marks.length; r++)
            for (int c = 0; c < marks[r].length; c++)
                t[c][r] = marks[r][c];
        System.out.println(Arrays.deepToString(t));
        // [[80, 55, 68], [72, 88, 60], [90, 70, 75], [65, 91, 82]]

        // matrix multiplication 2x2 · 2x2
        int[][] a = {{1, 2}, {3, 4}};
        int[][] b = {{5, 6}, {7, 8}};
        System.out.println(Arrays.deepToString(multiply(a, b)));   // [[19, 22], [43, 50]]

        // 3D: 2 floors × 2 rows × 3 seats, 1 = booked
        int[][][] seats = new int[2][2][3];
        seats[1][0][2] = 1;
        int free = 0;
        for (int[][] floor : seats)
            for (int[] row : floor)
                for (int s : row)
                    if (s == 0) free++;
        System.out.println("Free seats: " + free);      // Free seats: 11
        System.out.println(seats.length + "x" + seats[0].length + "x" + seats[0][0].length); // 2x2x3

        // reading a grid from text instead of the keyboard
        Scanner in = new Scanner("2 3\n1 2 3\n4 5 6");
        int rows = in.nextInt(), cols = in.nextInt();
        int[][] g = new int[rows][cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                g[r][c] = in.nextInt();
        System.out.println(Arrays.deepToString(g));     // [[1, 2, 3], [4, 5, 6]]

        // shallow vs deep copy
        int[][] shallow = g.clone();
        int[][] deep = Arrays.stream(g).map(int[]::clone).toArray(int[][]::new);
        g[0][0] = 99;
        System.out.println(shallow[0][0] + " " + deep[0][0]);   // 99 1

        // ❌ int[][] x = new int[][3];
        //    error: ']' expected
    }

    static int[][] multiply(int[][] a, int[][] b) {
        int[][] out = new int[a.length][b[0].length];
        for (int i = 0; i < a.length; i++)
            for (int j = 0; j < b[0].length; j++)
                for (int k = 0; k < b.length; k++)
                    out[i][j] += a[i][k] * b[k][j];
        return out;
    }
}
```

## Common mistakes / gotchas
- Swapping row/col: `grid[col][row]` → wrong values or `ArrayIndexOutOfBoundsException` on non-square arrays.
- Using `grid.length` for the column count in the inner loop.
- `Arrays.toString` on a 2D array → prints addresses; use `deepToString`.
- `clone()` on a 2D array shares rows.
- Assuming a 2D array is one contiguous block (C habit).

## My doubts / to revisit
- [ ] Benchmark row-major vs column-major traversal of a large `int[][]`.
- [ ] Is a flat `int[rows * cols]` with `r * cols + c` faster in practice?
- [ ] How do libraries like EJML represent matrices?
