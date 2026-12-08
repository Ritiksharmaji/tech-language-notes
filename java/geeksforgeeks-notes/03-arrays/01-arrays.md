# Arrays in Java

**Source:** https://www.geeksforgeeks.org/java/arrays-in-java/
**Date studied:** 2026-12-08

## Key points
- An **array** stores a **fixed number** of values of **one type** under one name. Elements are reached by an **index starting at 0**.
- Arrays are **objects** in Java (created on the heap, have a `length` field, extend `Object`) — even an `int[]` (my addition).
- Can hold primitives (`int[]`) or references (`String[]`, `Student[]`).
- **Declaring:** `int[] marks;` (preferred — the type is "int array") or `int marks[];` (C-style, legal but discouraged). Declaring alone creates **no** array, just a reference.
- **Creating:**
  - `int[] marks = new int[5];` — size fixed now; all slots get **default values**.
  - `int[] marks = {70, 85, 90};` — array initializer, length inferred. Only allowed in a declaration.
  - `marks = new int[]{1, 2, 3};` — anonymous array; works anywhere (assignment, method argument).
- **Default values:**

| Element type | Default |
|---|---|
| `byte`, `short`, `int`, `long` | `0` |
| `float`, `double` | `0.0` |
| `char` | `'\u0000'` (the null character) |
| `boolean` | `false` |
| any reference (`String`, objects, arrays) | `null` |

- **Access / update:** `marks[1]`, `marks[1] = 99;`.
- **Length:** `marks.length` — a **field**, no parentheses (unlike `String.length()` and `List.size()`).
- Valid indices `0 .. length-1`; anything else → `ArrayIndexOutOfBoundsException` at **run time** (Java checks every access, unlike C).
- **Traversal:** classic `for (int i = 0; i < a.length; i++)` when you need the index or want to modify; for-each `for (int m : a)` when you just read.
- **Array of objects:** `new Student[3]` creates 3 `null` slots — **no** Student objects. You must `new` each one, or you get `NullPointerException`.
- **Passing to methods:** the reference is copied (pass-by-value), so the method can change the caller's elements, but can't make the caller's variable point to a new array.
- **Returning arrays:** `static int[] firstN(int n)`.
- **Pros:** O(1) index access, compact memory, simple loops.
- **Cons:** fixed length, one type, inserting/deleting in the middle means shifting elements. For a growable list use `ArrayList` (my addition).
- **Printing** (my addition): `System.out.println(arr)` prints something like `[I@1b6d3586` (type + hash). Use `Arrays.toString(arr)`.
- **Copying** (my addition): `int[] b = a;` copies the **reference** (both names → same array). Real copies: `a.clone()`, `Arrays.copyOf(a, n)`, `System.arraycopy(...)`.
- **Comparing** (my addition): `a == b` and `a.equals(b)` both compare references. Use `Arrays.equals(a, b)`.
- **Max size** (my addition): `length` is an `int`, so max ≈ 2³¹−1 elements; size can be `0` (empty array is fine), negative → `NegativeArraySizeException`.
- **Arrays are covariant** (my addition): `Object[] objs = new String[2]; objs[0] = 42;` compiles but throws `ArrayStoreException`. Generics (`List<String>`) don't have this hole.
- **`var`** (my addition): `var nums = new int[]{1, 2};` works, but `var nums = {1, 2};` doesn't (no type to infer).

## Example
```java
import java.util.Arrays;

public class Main {

    static void addBonus(int[] scores, int bonus) {   // modifies caller's array
        for (int i = 0; i < scores.length; i++) scores[i] += bonus;
    }

    static int[] squares(int n) {                      // returns a new array
        int[] result = new int[n];
        for (int i = 0; i < n; i++) result[i] = (i + 1) * (i + 1);
        return result;
    }

    public static void main(String[] args) {
        // creation + defaults
        int[] counts = new int[3];
        boolean[] flags = new boolean[2];
        String[] names = new String[2];
        System.out.println(Arrays.toString(counts));   // [0, 0, 0]
        System.out.println(Arrays.toString(flags));    // [false, false]
        System.out.println(Arrays.toString(names));    // [null, null]

        // initializer, access, update, length
        int[] marks = {70, 85, 90};
        System.out.println(marks[0] + " " + marks.length);   // 70 3
        marks[2] = 95;

        // traversal
        int total = 0;
        for (int m : marks) total += m;
        System.out.println("Total: " + total);         // Total: 250

        // passing to and returning from methods
        addBonus(marks, 5);
        System.out.println(Arrays.toString(marks));    // [75, 90, 100]
        System.out.println(Arrays.toString(squares(4)));   // [1, 4, 9, 16]

        // array of objects: slots start as null
        Student[] group = new Student[2];
        System.out.println(group[0]);                  // null
        group[0] = new Student("Asha");
        group[1] = new Student("Ravi");
        for (Student s : group) System.out.print(s.name + " ");   // Asha Ravi
        System.out.println();

        // reference copy vs real copy
        int[] alias = marks;
        int[] copy = marks.clone();
        alias[0] = 0;
        System.out.println(marks[0] + " " + copy[0]);  // 0 75
        System.out.println(copy.equals(new int[]{75, 90, 100}));          // false
        System.out.println(Arrays.equals(copy, new int[]{75, 90, 100}));  // true

        // runtime bounds check
        try {
            System.out.println(marks[3]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println(e.getMessage());        // Index 3 out of bounds for length 3
        }

        // covariance hole
        Object[] objs = new String[1];
        try {
            objs[0] = 42;
        } catch (ArrayStoreException e) {
            System.out.println("ArrayStoreException: " + e.getMessage()); // ArrayStoreException: java.lang.Integer
        }

        // ❌ int[] a; a = {1, 2};
        //    error: illegal start of expression
        // ❌ var v = {1, 2};
        //    error: cannot infer type for local variable v
        //    (array initializer needs an explicit target-type)
        // ❌ int n = marks.length();
        //    error: cannot find symbol
    }
}

class Student {
    final String name;
    Student(String name) { this.name = name; }
}
```

## Common mistakes / gotchas
- Off-by-one: `i <= arr.length` in a loop → `ArrayIndexOutOfBoundsException`.
- `arr.length()` (method) vs `arr.length` (field) vs `str.length()` vs `list.size()`.
- `int[] b = a;` is not a copy.
- Forgetting to create the objects inside an object array → `NullPointerException`.
- Printing an array directly gives `[I@...`.
- `int[] a, b;` declares two arrays, but `int a[], b;` declares one array and one plain `int`.
- for-each can't modify primitive elements: `for (int m : marks) m = 0;` changes only the loop variable.

## My doubts / to revisit
- [ ] How are arrays laid out in memory (header, length, elements), and what's the overhead?
- [ ] When is `ArrayList<Integer>` slower than `int[]` (boxing) and does it matter?
- [ ] Why were arrays made covariant when generics aren't?
