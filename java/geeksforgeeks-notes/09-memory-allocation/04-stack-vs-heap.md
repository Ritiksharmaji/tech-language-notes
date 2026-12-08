# Stack vs Heap Memory Allocation in Java

**Source:** https://www.geeksforgeeks.org/java/java-stack-vs-heap-memory-allocation/
**Date studied:** 2026-12-08

## Key points
- **Stack** = per-thread memory for **method frames**. **Heap** = shared memory for **objects and arrays**. A local reference variable sits on the stack and **points to** an object on the heap.
- **Stack allocation**
  - Each thread gets its own JVM stack when it starts.
  - Calling a method **pushes a frame** (parameters, local variables, operand stack, return info); returning **pops** it — strict **LIFO**.
  - Allocation/deallocation is just moving a pointer → very fast, no GC needed.
  - Too-deep recursion → `StackOverflowError`. Size per thread: `-Xss` (e.g. `-Xss2m`).
  - Locals are only visible inside their method, and stack data is **thread-private** → inherently thread-safe.
- **Heap allocation**
  - One heap for the whole JVM, shared by all threads → objects shared between threads need synchronisation.
  - Stores objects with all their fields (primitive fields by value, object fields as references).
  - Freed only by the **garbage collector** when objects become unreachable.
  - Exhausted → `OutOfMemoryError: Java heap space`. Size: `-Xms` (initial), `-Xmx` (max).
  - HotSpot gives each thread a **TLAB** (thread-local allocation buffer) inside Eden, so `new` is also just a pointer bump most of the time (my addition).
- **Heap generations** (generational collectors like Serial, Parallel, G1):
  - **Young generation** = **Eden** (new objects) + two **Survivor** spaces (S0/S1). Minor GCs copy survivors here and age them.
  - **Old (tenured) generation** = objects promoted after surviving several minor GCs (`-XX:MaxTenuringThreshold`).
  - Not every collector is laid out like this: G1 uses equal-sized **regions** tagged as eden/survivor/old/humongous; ZGC was non-generational until Java 21 (my addition on G1/ZGC details).
- Comparison:

| | Stack | Heap |
|---|---|---|
| Holds | frames: locals, params, references | objects and arrays |
| Scope | one per thread | one per JVM, shared |
| Allocated when | a method is called | `new` / array creation / literals |
| Freed when | the method returns | GC finds the object unreachable |
| Lifetime | duration of the method call | as long as it's reachable |
| Order | LIFO | no order; layout depends on the GC |
| Speed | very fast | fast allocation, but GC has a cost |
| Thread safety | private to the thread | shared → needs care |
| Size flag | `-Xss` | `-Xms`, `-Xmx` |
| Error | `StackOverflowError` (or OOM) | `OutOfMemoryError` |

- **Escape analysis** (my addition): if the JIT proves an object never leaves a method, it can replace it with plain locals (scalar replacement), so effectively "on the stack". It's an optimisation you can't rely on or observe directly.
- Values vs references when calling methods: primitives are copied into the new frame; for objects only the reference is copied, so both frames point to the same heap object.

## Example
```java
public class Main {
    public static void main(String[] args) {
        int x = 10;                            // primitive local → main()'s stack frame
        Box box = new Box(10);                 // 'box' reference on stack, Box object on heap

        change(x, box);
        System.out.println("x = " + x);              // x = 10  (callee changed its own copy)
        System.out.println("box.value = " + box.value); // box.value = 99 (same heap object)

        // Stack frames are created per call and removed on return (LIFO)
        System.out.println("factorial(5) = " + factorial(5)); // factorial(5) = 120

        // Each frame takes stack space → unbounded recursion overflows (caught quickly)
        try {
            infinite(0);
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError: stack is per-thread and limited (-Xss)");
            // StackOverflowError: stack is per-thread and limited (-Xss)
        }

        // A bigger stack can be requested per thread via the Thread constructor (a hint)
        int[] depth = new int[1];
        Thread big = new Thread(null, () -> depth[0] = countDepth(0), "big-stack", 64L * 1024 * 1024);
        big.start();
        try { big.join(); } catch (InterruptedException ignored) { }
        System.out.println("deep thread reached > 10000 frames: " + (depth[0] > 10_000)); // deep thread reached > 10000 frames: true (exact depth varies)

        // Heap is shared: an object created in one method outlives that method's frame
        Box made = factory();
        System.out.println("object outlived its creating frame: " + made.value); // object outlived its creating frame: 7

        // Heap usage before/after a small allocation (numbers vary, GC may run)
        Runtime rt = Runtime.getRuntime();
        long before = rt.totalMemory() - rt.freeMemory();
        long[] chunk = new long[250_000];      // ~2 MB on the heap
        long after = rt.totalMemory() - rt.freeMemory();
        System.out.println("used heap grew by >= 1.9 MB: " + (after - before >= 1_900_000)); // used heap grew by >= 1.9 MB: true (usually; a GC in between could change it)
        System.out.println(chunk.length);       // 250000
    }

    static void change(int n, Box b) {
        n = 50;          // changes only this frame's copy
        b.value = 99;    // changes the shared heap object
    }

    static int factorial(int n) {
        return n <= 1 ? 1 : n * factorial(n - 1);
    }

    static void infinite(int n) {
        infinite(n + 1);
    }

    static int countDepth(int n) {
        try {
            return countDepth(n + 1);
        } catch (StackOverflowError e) {
            return n;
        }
    }

    static Box factory() {
        Box local = new Box(7);   // 'local' dies with this frame, the object does not
        return local;
    }
}

class Box {
    int value;
    Box(int value) { this.value = value; }
}
```

## Common mistakes / gotchas
- "Primitives are on the stack" — only **local** primitives. `box.value` is a primitive stored in the heap object.
- Catching `StackOverflowError` to "recover" in real code — fix the recursion (iterate, or use an explicit `Deque`) instead.
- The `stackSize` argument of `new Thread(group, task, name, stackSize)` is only a **hint**; some platforms ignore it.
- Assuming a thread's local variables are safe if they **reference** a shared object — the reference is private, the object is not.
- Measuring memory with `totalMemory() - freeMemory()` is approximate: a GC can run between the two calls and TLABs pre-reserve chunks.

## My doubts / to revisit
- [ ] Check TLAB stats with `-Xlog:gc+tlab=debug`.
- [ ] How do virtual threads (Java 21) store their stacks — on the heap as stack chunks?
- [ ] Compare recursion depth with `-Xss256k` vs default for `factorial`-style methods.
