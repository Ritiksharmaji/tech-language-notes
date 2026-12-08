# Memory Management in Java

**Source:** https://www.geeksforgeeks.org/java/java-memory-management/
**Date studied:** 2026-12-08

## Key points
- **Memory management** = allocating memory, organising it, and reclaiming it while the program runs. In Java the **JVM** does all of this — there is no `free()` / `delete`.
- You only ever **allocate** (with `new`, array creation, string literals, autoboxing…). **Reclaiming** is done by the **garbage collector (GC)** once an object is **unreachable**.
- The JVM specification defines **five runtime data areas**:

| Area | Holds | Shared or per-thread | Error when full |
|---|---|---|---|
| Method area | class structures: runtime constant pool, field/method info, bytecode | shared | `OutOfMemoryError` |
| Heap | all objects and arrays (with their instance fields) | shared | `OutOfMemoryError: Java heap space` |
| JVM stack | one **frame** per method call: locals, operand stack, return info | per thread | `StackOverflowError` (or OOM if it can't grow) |
| PC register | address of the current bytecode instruction (undefined in native code) | per thread | — |
| Native method stack | frames for native (C/C++) code via JNI | per thread (if the JVM has one) | `StackOverflowError` / OOM |

- Other JVM parts the article walks through:
  - **Class loader** — loads `.class` files on demand, then links (verify, prepare, resolve) and initialises them. Class data ends up in the method area.
  - **Execution engine** — the **interpreter** runs bytecode; the **JIT compiler** turns hot methods into native code; the **GC** cleans the heap.
  - **JNI** (Java Native Interface) — bridge to native libraries (`.dll` on Windows, `.so` on Linux, `.dylib` on macOS — my addition).
- Lifecycle of a running program: class loaded → metadata in method area → `new` puts objects on the heap → each method call pushes a stack frame → execution engine runs the bytecode → frames pop when methods return → unreachable heap objects are collected.
- Where variables live:

```java
class Counter {
    static int created;      // static field: belongs to the class (HotSpot: stored with the Class object, on the heap)
    int value;               // instance field: inside the object, on the heap
    void bump() {
        int step = 1;        // local primitive: in bump()'s stack frame
        value += step;
    }
}
```

- In **HotSpot** (the usual JVM), the method area is implemented by **Metaspace** (native memory, outside the heap) since Java 8. Before Java 8 it was **PermGen**, which had a fixed size and caused `OutOfMemoryError: PermGen space` (my addition).
- The JIT may do **escape analysis**: if an object never escapes a method, it might not be allocated on the heap at all (scalar replacement). So "every `new` goes to the heap" is the *model*, not a guarantee (my addition).
- **Useful JVM flags** (my addition):

| Flag | Meaning |
|---|---|
| `-Xms256m` | initial heap size |
| `-Xmx512m` | maximum heap size (`Runtime.maxMemory()` reports roughly this) |
| `-Xss1m` | stack size per thread (bigger → deeper recursion allowed) |
| `-XX:MaxMetaspaceSize=128m` | cap class-metadata memory |
| `-XX:+UseG1GC` | choose the G1 collector (default since Java 9 on server-class machines) |
| `-Xlog:gc` / `-Xlog:gc*` | print GC events (Java 9+ unified logging; replaces `-XX:+PrintGCDetails`) |
| `-XX:+HeapDumpOnOutOfMemoryError` | write a `.hprof` heap dump when the heap runs out |

- Example run: `java -Xmx64m -Xss512k -Xlog:gc Main.java`.
- Inspect a running JVM with `jcmd <pid> VM.flags`, `jcmd <pid> GC.heap_info`, `jstat -gc <pid> 1000`, or VisualVM / JDK Mission Control (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static int instances = 0;              // static field

    int id;                                // instance field → lives in the object on the heap

    Main(int id) {
        this.id = id;
        instances++;
    }

    static int depth = 0;

    static void recurse() {                // every call pushes a new stack frame
        depth++;
        recurse();
    }

    public static void main(String[] args) {
        Runtime rt = Runtime.getRuntime();
        long mb = 1024 * 1024;

        // Heap numbers depend on machine and -Xmx, so they vary run to run
        System.out.println("max heap (MB):   " + rt.maxMemory() / mb);     // e.g. 4096 (varies)
        System.out.println("total heap (MB): " + rt.totalMemory() / mb);   // e.g. 256 (varies)
        System.out.println("free heap (MB):  " + rt.freeMemory() / mb);    // e.g. 250 (varies)
        System.out.println("CPUs: " + rt.availableProcessors());           // e.g. 8 (varies)

        // 1. Heap allocation: objects and arrays
        List<Main> list = new ArrayList<>();       // reference 'list' is on main()'s stack frame
        for (int i = 0; i < 3; i++) {
            list.add(new Main(i));                 // each Main object goes on the heap
        }
        System.out.println("instances = " + instances);                    // instances = 3

        int[] small = new int[1000];               // ~4 KB array on the heap, zero-filled
        System.out.println("array default = " + small[999]);               // array default = 0

        // 2. Stack: deep recursion overflows this thread's stack (fast & safe to catch)
        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError caught: true");         // StackOverflowError caught: true
            System.out.println("depth reached > 1000: " + (depth > 1000)); // depth reached > 1000: true (exact depth varies with -Xss)
        }

        // 3. Dropping references makes objects eligible for GC (no explicit free)
        list = null;
        small = null;
        System.out.println("references dropped, GC will reclaim later");   // references dropped, GC will reclaim later
    }
}
```

## Common mistakes / gotchas
- Thinking "primitives go on the stack, objects go on the heap". A primitive **field** of an object lives inside the object on the heap; only **local** variables are in stack frames.
- Saying static variables live in "PermGen" — PermGen is gone since Java 8; in HotSpot static values live with the `Class` mirror object on the heap.
- `Runtime.freeMemory()` is free space in the **currently committed** heap (`totalMemory()`), not in `maxMemory()`. Real headroom ≈ `maxMemory() - (totalMemory() - freeMemory())`.
- `StackOverflowError` and `OutOfMemoryError` are `Error`s, not `Exception`s — `catch (Exception e)` won't catch them (and you usually shouldn't).
- Inside containers, older JVMs ignored container memory limits; Java 10+ (and 8u191+) respect them (`-XX:+UseContainerSupport`, `-XX:MaxRAMPercentage=75`).

## My doubts / to revisit
- [ ] How exactly does escape analysis decide an allocation can be scalar-replaced? Can I see it with `-XX:+PrintEscapeAnalysis` (debug builds only)?
- [ ] Measure the real difference in recursion depth between `-Xss256k` and `-Xss4m`.
- [ ] Explore `jcmd <pid> VM.native_memory` (needs `-XX:NativeMemoryTracking=summary`).
