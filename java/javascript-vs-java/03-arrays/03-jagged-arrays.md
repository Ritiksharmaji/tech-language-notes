# Jagged Arrays — JavaScript vs Java

> Companion to [03-jagged-arrays.md](../../geeksforgeeks-notes/03-arrays/03-jagged-arrays.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Rows of different length | normal — every nested array is jagged-capable | allowed — `new int[n][]` then size each row |
| Special syntax | none | leave the second size empty: `new int[3][]` |
| Unallocated row | `undefined` | `null` |
| Grow a row | `row.push(x)` | replace it: `j[i] = Arrays.copyOf(j[i], n)` |
| Growable alternative | (already growable) | `List<List<Integer>>` |

## 1. Creating a jagged array

**JavaScript**
```js
// Any nested array can have uneven rows — nothing special to declare.
const j = [[1, 2], [3, 4, 5, 6], [7]];
console.log(j.map(r => r.length)); // [ 2, 4, 1 ]

// Building row by row
const k = new Array(3);
k[0] = new Array(2).fill(0);
k[1] = new Array(4).fill(0);
k[2] = new Array(1).fill(0);
console.log(k); // [ [ 0, 0 ], [ 0, 0, 0, 0 ], [ 0 ] ]
```

**Java**
```java
int[][] j = {{1, 2}, {3, 4, 5, 6}, {7}};          // nested initializer
int[][] k = new int[3][];                          // 3 rows, sizes decided later
k[0] = new int[2];
k[1] = new int[4];
k[2] = new int[1];
int[][] viaNew = { new int[]{1, 2}, new int[]{3, 4, 5} }; // explicit inner arrays

System.out.println(Arrays.deepToString(j));      // [[1, 2], [3, 4, 5, 6], [7]]
System.out.println(Arrays.deepToString(k));      // [[0, 0], [0, 0, 0, 0], [0]]
System.out.println(Arrays.deepToString(viaNew)); // [[1, 2], [3, 4, 5]]
// int[][] bad = new int[][];                    // ❌ array dimension missing
```

**What changed:** in JS jagged is just "nested arrays"; Java needs the `new int[n][]` form or an initializer, and the row type is fixed.

## 2. Loop with each row's own length

**JavaScript**
```js
const scores = [[80, 75], [90, 60, 70, 85], [55]];
for (const row of scores) {
  const avg = row.reduce((a, b) => a + b, 0) / row.length;
  console.log(row.length, avg); // 2 77.5 / 4 76.25 / 1 55
}
// using scores[0].length for every row just reads undefined past the end:
console.log(scores[2][1]); // undefined
```

**Java**
```java
int[][] scores = {{80, 75}, {90, 60, 70, 85}, {55}};
for (int[] row : scores) {
    int total = 0;
    for (int s : row) total += s;
    System.out.println(row.length + " " + (double) total / row.length); // 2 77.5 / 4 76.25 / 1 55.0
}
try {
    for (int i = 0; i < scores.length; i++)
        for (int c = 0; c < scores[0].length; c++)   // bug: row 0's length for every row
            System.out.print(scores[i][c] + " ");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("\n" + e.getMessage());       // Index 1 out of bounds for length 1
}
```

**What changed:** the same "use `row.length`" rule; the mistake throws in Java but silently yields `undefined` in JS.

## 3. Rows before they're allocated

**JavaScript**
```js
const j = new Array(2);
console.log(j[0]);                  // undefined
try {
  j[0][0] = 1;
} catch (e) {
  console.log(e.constructor.name);  // TypeError
}
```

**Java**
```java
int[][] j = new int[2][];
System.out.println(j[0]);           // null
try {
    j[0][0] = 1;
} catch (NullPointerException e) {
    System.out.println("NullPointerException"); // NullPointerException
}
```

**What changed:** same idea — the outer array exists, the rows don't yet.

## 4. Growing a row

**JavaScript**
```js
const j = [[1, 2], [3]];
j[1].push(4, 5);       // rows grow in place
console.log(j);        // [ [ 1, 2 ], [ 3, 4, 5 ] ]
```

**Java**
```java
int[][] j = {{1, 2}, {3}};
j[1] = Arrays.copyOf(j[1], 3);     // new, longer row replaces the old one
j[1][1] = 4; j[1][2] = 5;
System.out.println(Arrays.deepToString(j)); // [[1, 2], [3, 4, 5]]

List<List<Integer>> lists = new ArrayList<>();   // when rows really need to grow
lists.add(new ArrayList<>(List.of(1, 2)));
lists.add(new ArrayList<>(List.of(3)));
lists.get(1).add(4);
System.out.println(lists); // [[1, 2], [3, 4]]
```

**What changed:** Java rows are fixed once made — you swap in a bigger one, or switch to `List<List<Integer>>` (which boxes every number).

## 5. Pascal's triangle — a natural jagged shape

**JavaScript**
```js
const n = 5;
const tri = [];
for (let i = 0; i < n; i++) {
  tri[i] = new Array(i + 1).fill(1);
  for (let k = 1; k < i; k++) tri[i][k] = tri[i - 1][k - 1] + tri[i - 1][k];
}
console.log(tri.map(r => r.join(" ")).join("\n"));
// 1
// 1 1
// 1 2 1
// 1 3 3 1
// 1 4 6 4 1
```

**Java**
```java
int n = 5;
int[][] tri = new int[n][];
for (int i = 0; i < n; i++) {
    tri[i] = new int[i + 1];
    tri[i][0] = tri[i][i] = 1;
    for (int k = 1; k < i; k++) tri[i][k] = tri[i - 1][k - 1] + tri[i - 1][k];
}
for (int[] row : tri) {
    StringJoiner sj = new StringJoiner(" ");
    for (int v : row) sj.add(String.valueOf(v));
    System.out.println(sj);
}
// 1
// 1 1
// 1 2 1
// 1 3 3 1
// 1 4 6 4 1
```

**What changed:** same algorithm; Java allocates each row explicitly with the exact length it needs.

## 6. Shared rows (aliasing)

**JavaScript**
```js
const j = [[1, 2], [3]];
j[1] = j[0];       // both slots now point at the same row
j[1][0] = 99;
console.log(j);    // [ [ 99, 2 ], [ 99, 2 ] ]
```

**Java**
```java
int[][] j = {{1, 2}, {3}};
j[1] = j[0];       // same row object in two slots
j[1][0] = 99;
System.out.println(Arrays.deepToString(j)); // [[99, 2], [99, 2]]
```

**What changed:** nothing — rows are references in both languages, so aliasing bites the same way.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Declare | nested arrays, nothing special | `new int[n][]` or `{{..},{...}}` |
| Row lengths | free | free, fixed once created |
| Unallocated row | `undefined` | `null` |
| Wrong row length in loop | `undefined` values | `ArrayIndexOutOfBoundsException` |
| Grow a row | `push` | `Arrays.copyOf` / `List<List<…>>` |
| Aliasing rows | possible | possible |
