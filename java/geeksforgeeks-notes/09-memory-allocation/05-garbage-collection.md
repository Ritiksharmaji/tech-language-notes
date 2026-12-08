# Garbage Collection in Java

**Source:** https://www.geeksforgeeks.org/java/garbage-collection-in-java/
**Date studied:** 2026-12-08

## Key points
- **Garbage collection (GC)** = the JVM automatically reclaims heap memory used by objects that are **no longer reachable**. No manual `free`/`delete`, so no dangling pointers or double frees.
- **When** and **how often** it runs is decided by the JVM and the chosen collector — not by your code.
- **How it works** (tracing / mark-and-sweep idea):
  1. Start from **GC roots**: local variables and parameters in active stack frames, static fields of loaded classes, active threads, JNI references, monitors held.
  2. **Mark** everything reachable from the roots by following references.
  3. Everything unmarked is garbage → **sweep** (free) it, and often **compact** / copy survivors to avoid fragmentation.
- Java does **not** use reference counting, so **cycles are fine**: objects that only point to each other (an **island of isolation**) are collected (my addition on reference counting).
- **Generational idea**: most objects die young ("weak generational hypothesis"), so the heap is split:

| Collection | Area | Typical cost |
|---|---|---|
| **Minor GC** | young generation (Eden + Survivors) | frequent, short pauses |
| **Major GC** | old generation | less frequent, more work |
| **Full GC** | whole heap (young + old, and often Metaspace) | longest pause; try to avoid |

  "Major" vs "Full" are used loosely and differ per collector.
- **Ways to make an object eligible for GC**:
  1. Set the reference to `null`.
  2. **Reassign** the reference to another object.
  3. Object created inside a method whose reference **didn't escape** → unreachable after the method returns.
  4. **Island of isolation** — a group referencing each other but unreachable from any root.
- **Requesting GC**: `System.gc()` or `Runtime.getRuntime().gc()` (same thing). It's only a **hint** — the JVM may ignore it (and `-XX:+DisableExplicitGC` makes it a no-op). Never call it in production code to "fix" memory.
- **`finalize()`** — **deprecated** since Java 9, **deprecated for removal** since Java 18 (JEP 421). Not guaranteed to run, runs on an unknown thread, can resurrect objects, slows GC. Use instead:
  - **try-with-resources** + `AutoCloseable` for deterministic cleanup,
  - `java.lang.ref.Cleaner` (Java 9+) as a safety net (my addition).
- **Reference types** (my addition) — let you cooperate with the GC:

| Type | Collected when | Use |
|---|---|---|
| Strong (normal) | never while reachable | everyday references |
| `SoftReference` | memory is low (before OOM) | memory-sensitive caches |
| `WeakReference` | at the next GC once no strong refs | `WeakHashMap`, listeners, canonical maps |
| `PhantomReference` | after finalisation, `get()` always `null` | post-mortem cleanup (`Cleaner` uses it) |

- The article's Employee example: a **static counter** gives IDs; collecting an Employee does **not** decrement it — GC never runs your bookkeeping code. To "free an ID" you need explicit code.
- **GC-related flags** (my addition):
  - `-Xlog:gc` — one line per GC (Java 9+). `-Xlog:gc*:file=gc.log` — detailed log to a file.
  - `-XX:+UseG1GC` (default), `-XX:+UseZGC`, `-XX:+UseSerialGC`, `-XX:+UseParallelGC` — pick a collector.
  - `-Xmx` / `-Xms` — heap size; `-XX:MaxGCPauseMillis=200` — pause-time goal for G1.
  - `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp` — dump the heap on OOM.
  - `-XX:+DisableExplicitGC` — ignore `System.gc()`.
- See GC activity in code with `ManagementFactory.getGarbageCollectorMXBeans()` (collection count and time).

## Example
```java
import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;
import java.lang.ref.Cleaner;
import java.lang.ref.WeakReference;

public class Main {
    public static void main(String[] args) {
        // 1. null-ing a reference
        Employee e1 = new Employee("Asha");
        WeakReference<Employee> watch1 = new WeakReference<>(e1);  // doesn't keep e1 alive
        e1 = null;

        // 2. reassigning a reference: the first "Ravi" object becomes unreachable
        Employee e2 = new Employee("Ravi");
        e2 = new Employee("Ravi-2");

        // 3. object created inside a method that doesn't escape
        createTemp();

        // 4. island of isolation: a <-> b, but nothing outside points to them
        Node a = new Node(), b = new Node();
        a.next = b; b.next = a;
        WeakReference<Node> watchIsland = new WeakReference<>(a);
        a = null; b = null;

        System.out.println("IDs handed out: " + Employee.nextId);   // IDs handed out: 4

        // Request a GC: only a hint, timing is up to the JVM
        System.gc();

        // Usually both are cleared now, but this is NOT guaranteed (GC timing varies)
        System.out.println("e1 collected? " + (watch1.get() == null));          // e1 collected? true (usually)
        System.out.println("island collected? " + (watchIsland.get() == null)); // island collected? true (usually)

        // GC does not run our bookkeeping: counter isn't decremented
        System.out.println("IDs after GC: " + Employee.nextId);     // IDs after GC: 4
        System.out.println(e2.name + " has id " + e2.id);           // Ravi-2 has id 2

        // Which collectors are active, and how often they ran (numbers vary)
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans()) {
            System.out.println(gc.getName() + " runs=" + gc.getCollectionCount());
            // e.g. G1 Young Generation runs=1
            //      G1 Old Generation runs=1   (the System.gc() above counts as a full/old collection; counts vary)
        }

        // Modern replacement for finalize(): try-with-resources + Cleaner as a safety net
        try (TempResource r = new TempResource("report")) {
            System.out.println("using " + r.name);                  // using report
        }                                                           // cleaning report (runs exactly once, deterministically)
    }

    static void createTemp() {
        Employee temp = new Employee("Meena");    // id 3; unreachable after return
        System.out.println("temp: " + temp.name); // temp: Meena
    }
}

class Employee {
    static int nextId = 0;   // shared counter (lives with the class)
    final int id;
    final String name;

    Employee(String name) {
        this.name = name;
        this.id = nextId++;
    }
}

class Node {
    Node next;
}

class TempResource implements AutoCloseable {
    private static final Cleaner CLEANER = Cleaner.create();
    final String name;
    private final Cleaner.Cleanable cleanable;

    TempResource(String name) {
        this.name = name;
        String n = name; // the action must NOT capture 'this', or the object can never become unreachable
        this.cleanable = CLEANER.register(this, () -> System.out.println("cleaning " + n));
    }

    @Override
    public void close() {
        cleanable.clean();   // runs the action now; the Cleaner won't run it again later
    }
}
```

## Common mistakes / gotchas
- Calling `System.gc()` and expecting objects to be gone afterwards — it's a request, and may trigger an expensive full GC.
- Overriding `finalize()` for cleanup — deprecated; use try-with-resources / `Cleaner`.
- A `Cleaner` lambda that captures `this` keeps the object reachable forever → it's never cleaned.
- Thinking Java leaks with circular references — tracing GC handles cycles; leaks come from references you **keep** (static maps, listeners).
- Setting every local to `null` "to help the GC" — pointless; locals die with the frame. Only null out long-lived fields/array slots you no longer need.
- `GC overhead limit exceeded` is an `OutOfMemoryError` meaning the JVM spends ~98% time in GC recovering <2% heap.

## My doubts / to revisit
- [ ] Run the example with `-Xlog:gc` and read the log line for the `System.gc()` call ("Pause Full (System.gc())").
- [ ] When exactly does a `SoftReference` get cleared (`-XX:SoftRefLRUPolicyMSPerMB`)?
- [ ] Try `ReferenceQueue` to get notified when a `WeakReference` is cleared.
