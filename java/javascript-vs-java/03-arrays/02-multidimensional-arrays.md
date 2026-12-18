# Multi-Dimensional Arrays — JavaScript vs Java

> Companion to [02-multidimensional-arrays.md](../../geeksforgeeks-notes/03-arrays/02-multidimensional-arrays.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Model | array of arrays | array of arrays — **same** |
| Create a 3×4 grid | `Array.from({length: 3}, () => Array(4).fill(0))` | `new int[3][4]` |
| Literal | `[[1, 2], [3, 4]]` | `{{1, 2}, {3, 4}}` |
| Access | `g[r][c]` | `g[r][c]` |
| Sizes | `g.length`, `g[r].length` | `g.length`, `g[r].length` |
| Print | `console.log(g)` / `console.table(g)` | `Arrays.deepToString(g)` |
| Deep copy | `structuredClone(g)` | copy each row (`int[]::clone`) |
| Contiguous block (C-style) | no — but a flat typed array can fake it | no — each row is its own object |

## 1. Creating a grid

**JavaScript**
```js
const grid = Array.from({ length: 3 }, () => new Array(4).fill(0)); // 3 rows × 4 cols
grid[1][2] = 7;
console.log(grid); // [ [ 0, 0, 0, 0 ], [ 0, 0, 7, 0 ], [ 0, 0, 0, 0 ] ]

// classic bug: fill() with ONE row object shares it
const shared = new Array(2).fill(new Array(2).fill(0));
shared[0][0] = 9;
console.log(shared); // [ [ 9, 0 ], [ 9, 0 ] ]
```

**Java**
```java
int[][] grid = new int[3][4];             // 3 rows × 4 cols, all 0 — one line
grid[1][2] = 7;
System.out.println(Arrays.deepToString(grid)); // [[0, 0, 0, 0], [0, 0, 7, 0], [0, 0, 0, 0]]

int[][] m = {{1, 2, 3}, {4, 5, 6}};       // 2×3 initializer
System.out.println(m.length + " x " + m[0].length); // 2 x 3
```

**What changed:** Java allocates every row for you with `new int[3][4]`; JS has to build each row (and `fill` with an object is a trap).

## 2. Looping over rows and columns

**JavaScript**
```js
const m = [[1, 2, 3], [4, 5, 6]];
let sum = 0;
for (let r = 0; r < m.length; r++) {
  for (let c = 0; c < m[r].length; c++) sum += m[r][c];
}
console.log(sum);                                   // 21
console.log(m.map(row => row.join(" ")).join("\n")); // 1 2 3 / 4 5 6 (two lines)
```

**Java**
```java
int[][] m = {{1, 2, 3}, {4, 5, 6}};
int sum = 0;
for (int r = 0; r < m.length; r++) {
    for (int c = 0; c < m[r].length; c++) sum += m[r][c];
}
System.out.println(sum); // 21
for (int[] row : m) {
    for (int v : row) System.out.print(v + " ");
    System.out.println();                   // 1 2 3 / 4 5 6 (two lines)
}
```

**What changed:** identical loop shape; the for-each version spells out the row type (`int[] row`).

## 3. Printing

**JavaScript**
```js
const m = [[1, 2], [3, 4]];
console.log(m);          // [ [ 1, 2 ], [ 3, 4 ] ]
console.log(String(m));  // 1,2,3,4 — toString flattens
```

**Java**
```java
int[][] m = {{1, 2}, {3, 4}};
System.out.println(Arrays.toString(m).startsWith("[[I@")); // true — prints row references
System.out.println(Arrays.deepToString(m));                // [[1, 2], [3, 4]]
```

**What changed:** Java needs `deepToString` for nested arrays; plain `toString` shows addresses.

## 4. Copying: shallow vs deep

**JavaScript**
```js
const a = [[1, 2], [3, 4]];
const shallow = [...a];
shallow[0][0] = 99;
console.log(a[0][0]);           // 99 — rows are shared

const deep = structuredClone(a);
deep[1][1] = 0;
console.log(a[1][1], deep[1][1]); // 4 0
```

**Java**
```java
int[][] a = {{1, 2}, {3, 4}};
int[][] shallow = a.clone();
shallow[0][0] = 99;
System.out.println(a[0][0]);   // 99 — rows are shared

int[][] deep = Arrays.stream(a).map(int[]::clone).toArray(int[][]::new);
deep[1][1] = 0;
System.out.println(a[1][1] + " " + deep[1][1]); // 4 0
System.out.println(Arrays.deepEquals(a, a.clone())); // true — content compare
```

**What changed:** same shallow-copy trap; JS has `structuredClone`, Java copies row by row.

## 5. Three dimensions and memory layout

**JavaScript**
```js
// 2 layers × 3 rows × 4 cols as nested arrays
const cube = Array.from({ length: 2 }, () =>
  Array.from({ length: 3 }, () => new Array(4).fill(0)));
cube[1][2][3] = 5;
console.log(cube.length, cube[0].length, cube[0][0].length); // 2 3 4

// A truly contiguous block: one flat typed array + index math
const flat = new Int32Array(2 * 3 * 4);
const idx = (l, r, c) => l * 12 + r * 4 + c;
flat[idx(1, 2, 3)] = 5;
console.log(flat.length, flat[23]); // 24 5
```

**Java**
```java
int[][][] cube = new int[2][3][4];       // 24 ints, layers × rows × cols
cube[1][2][3] = 5;
System.out.println(cube.length + " " + cube[0].length + " " + cube[0][0].length); // 2 3 4

int[][] rowsLater = new int[3][];        // only the first size is required
System.out.println(rowsLater[0]);        // null — rows not created yet
// int[][] bad = new int[][3];           // ❌ ']' expected
```

**What changed:** neither language stores a 2D/3D array as one block — both are arrays of references to rows. For a C-style block, both fall back to a flat 1D array + index math.

## 6. Reading a grid from text

**JavaScript**
```js
const input = "2 3\n1 2 3\n4 5 6";
const [header, ...lines] = input.split("\n");
const [rows, cols] = header.split(" ").map(Number);
const grid = lines.slice(0, rows).map(l => l.split(" ").map(Number));
console.log(rows, cols, grid); // 2 3 [ [ 1, 2, 3 ], [ 4, 5, 6 ] ]
```

**Java**
```java
Scanner in = new Scanner("2 3\n1 2 3\n4 5 6");  // same as Scanner(System.in), but testable
int rows = in.nextInt(), cols = in.nextInt();
int[][] grid = new int[rows][cols];
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
        grid[r][c] = in.nextInt();
System.out.println(rows + " " + cols + " " + Arrays.deepToString(grid)); // 2 3 [[1, 2, 3], [4, 5, 6]]
```

**What changed:** JS splits strings and maps to numbers; Java's `Scanner` reads typed tokens straight into a pre-sized array.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Create r×c zeros | `Array.from({length:r}, () => Array(c).fill(0))` | `new int[r][c]` |
| Literal | `[[1,2],[3,4]]` | `{{1,2},{3,4}}` |
| Rows / cols | `g.length` / `g[i].length` | same |
| Print | `console.log` | `Arrays.deepToString` |
| Shallow copy | `[...g]` | `g.clone()` |
| Deep copy | `structuredClone(g)` | `map(int[]::clone)` per row |
| Compare | manual | `Arrays.deepEquals` |
| Contiguous memory | flat typed array | flat 1D array |
