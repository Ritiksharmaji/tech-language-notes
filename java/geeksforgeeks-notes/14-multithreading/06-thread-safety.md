# Thread Safety in Java

**Source:** https://www.geeksforgeeks.org/java/thread-safety-and-how-to-achieve-it-in-java/
**Date studied:** 2026-12-08

## Key points
- Code/a class is **thread-safe** if it behaves correctly when used by many threads at once, with no extra coordination by the caller — shared data stays consistent and results are predictable.
- Problem it solves: **race conditions** (e.g. two threads read the same balance and both withdraw), **lost updates**, **stale reads**, and corrupted internal state of objects like `HashMap`.
- Four ways covered by the article:

| Technique | Idea | Gives atomicity? | Gives visibility? | Typical use |
|---|---|---|---|---|
| `synchronized` | one thread at a time holds the monitor | ✅ | ✅ | compound updates on several fields |
| `volatile` | reads/writes go to main memory, no reordering | ❌ | ✅ | flags, publishing a reference once |
| Atomic classes (`AtomicInteger`, `AtomicLong`, `AtomicReference`) | lock-free **compare-and-swap (CAS)** | ✅ (single variable) | ✅ | counters, IDs, single-value state |
| Immutable objects | state never changes after construction | n/a — nothing to race on | ✅ (with `final` fields) | value objects, config, messages |

- Immutable recipe: `final` class (or record), `private final` fields, no setters, defensive copies of mutable inputs/outputs. **Java 16+ `record`s** are a concise way to write shallow-immutable classes (my addition).
- `final` fields have a special guarantee: once the constructor finishes (and `this` didn't escape), every thread sees their correct values without synchronization (my addition).
- More techniques the article lists only briefly or skips (my addition):
  - **Confinement** — don't share: local variables live on each thread's own stack and are always thread-safe.
  - **`ThreadLocal<T>`** — one copy per thread (e.g. a per-thread `SimpleDateFormat`, though `java.time.DateTimeFormatter` is immutable and better).
  - **Concurrent collections** — `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue`.
  - **Explicit locks** — `ReentrantLock`, `ReadWriteLock` (see `07-locks.md`).
- Thread-safe vs not (standard library):

| Thread-safe | Not thread-safe (use from one thread or guard it) |
|---|---|
| `ConcurrentHashMap`, `CopyOnWriteArrayList` | `HashMap`, `ArrayList` |
| `StringBuffer` (synchronized) | `StringBuilder` |
| `AtomicInteger` | plain `int` field with `++` |
| `DateTimeFormatter`, `String`, `LocalDate` (immutable) | `SimpleDateFormat` |
| `Vector`, `Hashtable` (legacy — prefer the modern ones above) | |

- Thread-safe classes cost something — locking overhead and contention — so use them only for data actually shared between threads.
- **Thread-safe parts don't make a thread-safe whole** (my addition): `if (!map.containsKey(k)) map.put(k, v)` on a `ConcurrentHashMap` is still a race (check-then-act). Use the atomic method `putIfAbsent` / `computeIfAbsent` / `merge` instead.
- The article's `volatile` demo implies `a++` on volatile fields is safe — it isn't; volatile never makes `++` atomic.

## Example
```java
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static int plainCounter = 0;
    static final AtomicInteger atomicCounter = new AtomicInteger();

    public static void main(String[] args) throws InterruptedException {
        // 1. plain int vs AtomicInteger under 4 threads x 50_000 increments
        runInThreads(4, () -> {
            for (int i = 0; i < 50_000; i++) {
                plainCounter++;                       // racy
                atomicCounter.incrementAndGet();      // CAS loop, lock-free
            }
        });
        System.out.println("plain <= 200000: " + (plainCounter <= 200_000)); // plain <= 200000: true (value varies, often less)
        System.out.println("atomic = " + atomicCounter.get());               // atomic = 200000

        // 2. ConcurrentHashMap.merge is an atomic read-modify-write
        Map<String, Integer> votes = new ConcurrentHashMap<>();
        runInThreads(4, () -> {
            for (int i = 0; i < 10_000; i++) votes.merge(i % 2 == 0 ? "Asha" : "Ravi", 1, Integer::sum);
        });
        System.out.println(votes.get("Asha") + " " + votes.get("Ravi"));    // 20000 20000

        // 3. immutable record: safe to share without any locking
        Point origin = new Point(0, 0);
        Point moved = origin.withX(5);              // "modification" returns a new object
        System.out.println(origin + " " + moved);   // Point[x=0, y=0] Point[x=5, y=0]

        // 4. ThreadLocal: every thread gets its own StringBuilder
        ThreadLocal<StringBuilder> buffer = ThreadLocal.withInitial(StringBuilder::new);
        List<String> results = java.util.Collections.synchronizedList(new ArrayList<>());
        runInThreads(3, () -> {
            StringBuilder sb = buffer.get();        // not shared → no race
            for (int i = 0; i < 3; i++) sb.append('x');
            results.add(sb.toString());
        });
        System.out.println(results);                // [xxx, xxx, xxx]

        // 5. local variables are confined to one thread → always thread-safe
        runInThreads(2, () -> {
            int local = 0;                          // lives on this thread's stack
            for (int i = 0; i < 1000; i++) local++;
            if (local != 1000) System.out.println("impossible");
        });
        System.out.println("locals ok");            // locals ok
    }

    static void runInThreads(int n, Runnable r) throws InterruptedException {
        List<Thread> ts = new ArrayList<>();
        for (int i = 0; i < n; i++) { Thread t = new Thread(r); ts.add(t); t.start(); }
        for (Thread t : ts) t.join();
    }
}

record Point(int x, int y) {
    Point withX(int newX) { return new Point(newX, y); }
}
```

## Common mistakes / gotchas
- Believing that using a thread-safe collection makes the *whole* algorithm thread-safe — compound actions (check-then-act, get-then-put) still need atomic methods or a lock.
- `volatile int count; count++` — visible, but still loses updates.
- "Immutable" classes that expose a mutable `List` field or array — callers can change it; copy with `List.copyOf`.
- Letting `this` escape from a constructor (e.g. registering a listener or starting a thread inside it) — other threads may see a half-built object.
- Sharing a `SimpleDateFormat` between threads → garbage dates or exceptions; use `DateTimeFormatter`.
- Forgetting to `remove()` `ThreadLocal` values in thread pools → memory leaks / data leaking between tasks.

## My doubts / to revisit
- [ ] How does compare-and-swap work at CPU level, and what is the ABA problem?
- [ ] Is `Collections.synchronizedList` iteration safe? (Docs say you must synchronize manually while iterating — verify.)
- [ ] Safe publication patterns: final fields, volatile, static initializer, concurrent collection.
