# Types of Memory Areas Allocated by JVM in Java

**Source:** https://www.geeksforgeeks.org/java/how-many-types-of-memory-areas-are-allocated-by-jvm/
**Date studied:** 2026-12-08

## Key points
- The JVM specification defines **5 runtime data areas**. Two are **shared** by all threads (created at JVM startup), three are **per-thread** (created with each thread).

| # | Area | Stores | Scope | Error |
|---|---|---|---|---|
| 1 | **Method area** | per-class data: runtime constant pool, field & method info, method bytecode | shared | `OutOfMemoryError` (HotSpot: `Metaspace`) |
| 2 | **Heap** | objects & arrays (+ their instance fields) | shared | `OutOfMemoryError: Java heap space` |
| 3 | **JVM stack** | frames: local variables array, operand stack, link to constant pool / return address | per thread | `StackOverflowError` |
| 4 | **PC register** | address of the current bytecode instruction (undefined while running a native method) | per thread | — |
| 5 | **Native method stack** | frames for native (C/C++) methods called via JNI | per thread, if supported | `StackOverflowError` / OOM |

- **Method area**
  - Logically part of the heap in the spec, but its physical layout is up to the JVM.
  - **HotSpot**: Java 7 and earlier → **PermGen** (fixed size, inside the heap). Java 8+ → **Metaspace** (native memory, grows automatically, cap with `-XX:MaxMetaspaceSize`).
  - The **runtime constant pool** (per class) holds literals and symbolic references from the `.class` file's constant pool (my addition).
  - The **String pool** (interned strings) moved from PermGen to the regular heap in Java 7 (my addition).
  - **Static field values**: in HotSpot since Java 8 they live with the class's `java.lang.Class` mirror object **on the heap**, not in Metaspace. Older articles saying "statics live in the method area/PermGen" are outdated (my addition).
- **Heap** — created at startup, sized by `-Xms` (initial) and `-Xmx` (max). Only the GC frees it. With generational collectors it's split into young (Eden + Survivors) and old generations.
- **JVM stack** — one frame pushed per method call, popped on return (normal or exception). Size per thread set with `-Xss` (e.g. `-Xss512k`; default usually 1 MB on 64-bit Linux/macOS). Too-deep recursion → `StackOverflowError`. Too many threads (each needs a stack) can give `OutOfMemoryError: unable to create native thread` (my addition).
- **PC register** — lets every thread remember where it is; needed because threads are switched in and out by the scheduler.
- **Native method stack** — used by `native` methods (e.g. parts of `System.arraycopy`, file I/O). HotSpot actually merges the Java and native stacks into one per-thread stack (my addition).
- Not part of the five but also memory the JVM uses (my addition): **code cache** (JIT-compiled native code, `-XX:ReservedCodeCacheSize`), **direct buffers** (`ByteBuffer.allocateDirect`, `-XX:MaxDirectMemorySize`), thread stacks, GC data structures. That's why a process's RSS is bigger than `-Xmx`.
- You can list the real pools at runtime with `ManagementFactory.getMemoryPoolMXBeans()` — names depend on the collector (e.g. `G1 Eden Space`, `G1 Old Gen`, `Metaspace`, `CodeHeap 'non-nmethods'`).

## Example
```java
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryPoolMXBean;
import java.lang.management.MemoryType;

public class Main {
    // Class metadata (methods, field layout) → method area / Metaspace
    // Static value → in HotSpot stored with the Class object on the heap
    static int sharedCounter = 0;

    static {
        System.out.println("static block runs once when Main is initialised"); // static block runs once when Main is initialised
    }

    public static void main(String[] args) throws InterruptedException {
        // 1. Heap is shared: both threads see the same object
        int[] sharedBox = new int[1];                 // array on the heap

        // 2. Each thread has its own stack: 'local' below is private to each thread
        Runnable task = () -> {
            int local = 0;                            // in THIS thread's stack frame
            for (int i = 0; i < 1000; i++) local++;
            synchronized (sharedBox) {
                sharedBox[0] += local;                // write to the shared heap object
            }
        };
        Thread t1 = new Thread(task, "worker-1");
        Thread t2 = new Thread(task, "worker-2");
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("shared heap value = " + sharedBox[0]);   // shared heap value = 2000

        // 3. Stack frames: the call chain is visible in a stack trace
        System.out.println("frames in level3: " + level1());          // frames in level3: [level3, level2, level1, main]

        // 4. Real memory pools in this JVM (names depend on the GC, so this varies)
        for (MemoryPoolMXBean pool : ManagementFactory.getMemoryPoolMXBeans()) {
            String kind = pool.getType() == MemoryType.HEAP ? "HEAP    " : "NON_HEAP";
            System.out.println(kind + " " + pool.getName());
        }
        // e.g. (G1, Java 17):
        // NON_HEAP CodeHeap 'non-nmethods'
        // NON_HEAP Metaspace
        // NON_HEAP CodeHeap 'profiled nmethods'
        // NON_HEAP Compressed Class Space
        // HEAP     G1 Eden Space
        // HEAP     G1 Old Gen
        // HEAP     G1 Survivor Space
        // NON_HEAP CodeHeap 'non-profiled nmethods'

        // 5. Method area in action: the class is loaded once, Class object is unique
        System.out.println(Main.class == new Main().getClass());       // true
        System.out.println("loaded classes > 100: "
            + (ManagementFactory.getClassLoadingMXBean().getLoadedClassCount() > 100)); // loaded classes > 100: true
    }

    static String level1() { return level2(); }
    static String level2() { return level3(); }
    static String level3() {
        StackTraceElement[] st = Thread.currentThread().getStackTrace();
        // st[0] is getStackTrace itself; take the next 4 method names
        StringBuilder sb = new StringBuilder("[");
        for (int i = 1; i <= 4; i++) {
            sb.append(st[i].getMethodName()).append(i < 4 ? ", " : "]");
        }
        return sb.toString();
    }
}
```

## Common mistakes / gotchas
- Saying "static variables are stored in PermGen/method area" — outdated for HotSpot Java 8+.
- Expecting `-Xmx` to cap total process memory; Metaspace, code cache, thread stacks and direct buffers are extra.
- Setting a huge `-Xss` "to be safe": every thread reserves that much, so thousands of threads can exhaust native memory.
- Assuming the PC register / native stack are things you can access from Java — they're internal JVM structures.
- Confusing the **class file constant pool** (on disk) with the **runtime constant pool** (in memory) and the **String pool** (heap).

## My doubts / to revisit
- [ ] Run the example with `-XX:+UseSerialGC` and `-XX:+UseParallelGC` and compare the pool names.
- [ ] How does `Compressed Class Space` relate to Metaspace and `-XX:CompressedClassSpaceSize`?
- [ ] When does a class get **unloaded** from Metaspace (class loader must become unreachable)?
