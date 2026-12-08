# How Objects Are Stored in Memory in Java

**Source:** https://www.geeksforgeeks.org/java/how-are-java-objects-stored-in-memory/
**Date studied:** 2026-12-08

## Key points
- **All objects and arrays are allocated on the heap.** A variable of a class type never holds the object itself — it holds a **reference** (think: a managed pointer) to the object.
- `Student s = new Student("Asha", 20);` does three things:
  1. allocates heap memory for a `Student` (fields set to defaults `null` / `0`),
  2. runs the constructor to set the fields,
  3. stores the **reference** in the local variable `s`, which lives in `main()`'s **stack frame**.
- Inside that object, `age` (an `int`) holds the **value** 20, but `name` holds a **reference** to a separate `String` object (also on the heap). Diagrams that draw `"Asha"` inside the box are simplifying.
- Memory areas involved:

| Area | What goes there | Notes |
|---|---|---|
| Heap | objects + arrays + their instance fields | shared by all threads, cleaned by GC |
| Stack | local variables, parameters, references to objects | one per thread; frame removed when method returns |
| Metaspace (HotSpot) | class metadata (the "blueprint": methods, field layout) | native memory, replaced PermGen in Java 8; an implementation detail, not in the JVM spec |

- **Object layout** in HotSpot (not mandated by the JVM spec):

| Part | Contents | Typical size (64-bit, compressed oops) |
|---|---|---|
| Header — mark word | identity hash code, lock state, GC age bits | 8 bytes |
| Header — class pointer | pointer to the class metadata | 4 bytes (compressed) |
| Array length (arrays only) | element count | 4 bytes |
| Instance data | declared + inherited fields; primitives by value, objects as references (4 bytes each with compressed oops) | depends on fields |
| Padding | fill so the total is a multiple of 8 bytes | 0–7 bytes |

- So an empty `new Object()` is ~16 bytes, and `new Integer(5)` is 16 bytes for a 4-byte value — boxing is expensive (my addition).
- Field reordering: the JVM may reorder fields (longs/doubles first, then ints, …) to reduce padding — declaration order is not memory order (my addition).
- Tool to actually see the layout: **JOL** (`org.openjdk.jol`) prints `ClassLayout.parseClass(Student.class).toPrintable()` (my addition — external library, so not used in the example).
- **Java is always pass-by-value.** For objects, the *reference* is copied, so a method can mutate the object but cannot make the caller's variable point somewhere else (my addition).
- `a == b` on references compares **addresses (identity)**; `equals()` compares **content** (if overridden).
- **Lifecycle**: an object stays as long as it is **reachable** from a GC root. Setting `s = null` only makes it **eligible** — the GC decides when (if ever) to reclaim it.
- Modern alternatives (my addition): Java 16+ **records** (`record Point(int x, int y)`) are still heap objects with headers; true header-less "value objects" are planned in Project Valhalla, not in Java 17.

## Example
```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        // 's' (a reference) lives in main()'s stack frame; the Student object lives on the heap
        Student s = new Student("Asha", 20);
        System.out.println(s);                              // Student[name=Asha, age=20]

        // Copying a variable copies the REFERENCE, not the object
        Student alias = s;
        alias.age = 21;
        System.out.println(s.age);                          // 21  (same object)
        System.out.println(s == alias);                     // true

        // Same content, different object
        Student twin = new Student("Asha", 21);
        System.out.println(s == twin);                      // false (different heap objects)
        System.out.println(s.equals(twin));                 // true  (equals compares content)

        // Pass-by-value of the reference
        rename(s);
        System.out.println(s.name);                         // Ravi   (object was mutated)
        reassign(s);
        System.out.println(s.name);                         // Ravi   (caller's reference unchanged)

        // Arrays of objects hold references, default null
        Student[] batch = new Student[3];
        System.out.println(Arrays.toString(batch));         // [null, null, null]
        batch[0] = s;
        System.out.println(batch[0] == s);                  // true

        // Primitive arrays hold values directly, default 0
        int[] marks = new int[3];
        System.out.println(Arrays.toString(marks));         // [0, 0, 0]

        // Identity hash code is stored in the object header once computed
        int h1 = System.identityHashCode(s);
        int h2 = System.identityHashCode(alias);
        System.out.println(h1 == h2);                       // true (value itself varies per run)

        // Making the object unreachable -> eligible for GC (not freed immediately)
        s = null; alias = null; batch[0] = null;
        System.out.println("Student is now unreachable");   // Student is now unreachable
    }

    static void rename(Student st) {
        st.name = "Ravi";            // mutates the shared object
    }

    static void reassign(Student st) {
        st = new Student("Meena", 30); // only changes the local copy of the reference
    }
}

class Student {
    String name;   // reference to a String object on the heap
    int age;       // primitive stored directly inside the Student object

    Student(String name, int age) {
        this.name = name;
        this.age = age;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Student other && other.age == age && other.name.equals(name);
    }

    @Override
    public int hashCode() {
        return name.hashCode() * 31 + age;
    }

    @Override
    public String toString() {
        return "Student[name=" + name + ", age=" + age + "]";
    }
}
```

## Common mistakes / gotchas
- Believing `Student s;` creates an object — it only declares a reference (a local one is unassigned; a field one is `null`).
- Using `==` to compare objects' contents (especially `String` and boxed `Integer` outside the -128..127 cache).
- Thinking `s = null` frees memory instantly — it only removes one reference; others (like `alias`) keep the object alive.
- Assuming field declaration order = memory layout, or that an object costs only the sum of its fields — headers and padding add up (a `List<Integer>` of 1M items is far bigger than 4 MB).
- Confusing Metaspace with heap: `-Xmx` does **not** limit Metaspace (use `-XX:MaxMetaspaceSize`).

## My doubts / to revisit
- [ ] Try JOL in a Maven project to print the real layout of `Student` with and without `-XX:-UseCompressedOops`.
- [ ] What changes in the mark word when an object is locked (`synchronized`)?
- [ ] Follow Project Valhalla value classes — how would `Student` look without a header?
