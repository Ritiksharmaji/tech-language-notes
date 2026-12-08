# Thread Priority in Java

**Source:** https://www.geeksforgeeks.org/java/java-thread-priority-multithreading/
**Date studied:** 2026-12-08

## Key points
- Every thread has an integer **priority from 1 to 10** — a *hint* to the scheduler about which runnable thread to prefer.
- Constants on `Thread`:

| Constant | Value |
|---|---|
| `Thread.MIN_PRIORITY` | 1 |
| `Thread.NORM_PRIORITY` | 5 (default for `main`) |
| `Thread.MAX_PRIORITY` | 10 |

- `setPriority(int)` / `getPriority()` change and read it. A value outside 1–10 throws **`IllegalArgumentException`**.
- A new platform thread **inherits** the priority of the thread that created it (so threads made from `main` start at 5 unless main's priority was changed).
- The effective maximum is also capped by the thread's `ThreadGroup.getMaxPriority()` — `setPriority(10)` in a group whose max is 7 silently gives 7 (my addition).
- **Priority is not a guarantee.** It does not fix execution order, does not guarantee more CPU time, and threads with equal priority have no defined order. Java maps it onto OS priorities and the OS may honour it, partly honour it, or ignore it entirely — e.g. on Linux, HotSpot ignores Java thread priorities by default unless you use `-XX:ThreadPriorityPolicy` and run with privileges (my addition).
- Never use priority to get correctness (ordering, mutual exclusion) — use `join()`, locks, latches, `CompletableFuture` etc.
- **Virtual threads** (Java 21+) always have priority `NORM_PRIORITY` (5); `setPriority` on them has no effect (my addition — clarifies the article; not runnable on Java 17).
- Priority matters mostly under **CPU contention** (more runnable threads than cores). With free cores, all threads just run.
- Starvation risk (my addition): on systems that do honour priorities strictly, low-priority threads can get almost no CPU while high-priority ones are always runnable.

## Example
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        System.out.println(Thread.MIN_PRIORITY + " " + Thread.NORM_PRIORITY + " " + Thread.MAX_PRIORITY); // 1 5 10
        System.out.println("main: " + Thread.currentThread().getPriority()); // main: 5

        Thread asha = new Thread(() -> work("Asha"), "asha");
        Thread ravi = new Thread(() -> work("Ravi"), "ravi");
        System.out.println("default asha: " + asha.getPriority());     // default asha: 5 (inherited from main)

        asha.setPriority(Thread.MAX_PRIORITY);
        ravi.setPriority(Thread.MIN_PRIORITY);
        System.out.println("asha=" + asha.getPriority() + " ravi=" + ravi.getPriority()); // asha=10 ravi=1

        // out of range → IllegalArgumentException
        try {
            ravi.setPriority(11);
        } catch (IllegalArgumentException e) {
            System.out.println("setPriority(11) -> IllegalArgumentException"); // setPriority(11) -> IllegalArgumentException
        }

        // inheritance: raise main's priority, then create a thread
        Thread.currentThread().setPriority(8);
        Thread meera = new Thread(() -> { }, "meera");
        System.out.println("meera inherits: " + meera.getPriority());  // meera inherits: 8
        Thread.currentThread().setPriority(Thread.NORM_PRIORITY);

        // ThreadGroup max caps the priority
        ThreadGroup lowGroup = new ThreadGroup("low-group");
        lowGroup.setMaxPriority(3);
        Thread capped = new Thread(lowGroup, () -> { }, "capped");
        capped.setPriority(Thread.MAX_PRIORITY);
        System.out.println("capped: " + capped.getPriority());         // capped: 3

        // priority is only a HINT: the order of the two "finished" lines below
        // is NOT guaranteed (and on Linux, priorities are usually ignored)
        asha.start();
        ravi.start();
        asha.join();
        ravi.join();
        // Asha finished   } any order
        // Ravi finished   }
    }

    static void work(String who) {
        long x = 0;
        for (int i = 0; i < 5_000_000; i++) x += i % 7;   // a bit of CPU work
        System.out.println(who + " finished");
    }
}
```

## Common mistakes / gotchas
- Using `setPriority` to make thread A "run before" thread B — not guaranteed on any OS; on Linux it typically does nothing.
- Passing 0 or 11 (e.g. thinking the range is 0–10) → `IllegalArgumentException` at runtime, not a compile error.
- Forgetting that priority is inherited — a high-priority creator makes all its children high priority.
- Expecting priority to affect I/O-bound threads; it only matters when threads compete for CPU.

## My doubts / to revisit
- [ ] What exactly does `-XX:ThreadPriorityPolicy=1` do on Linux, and why does it need root?
- [ ] How does Windows map Java's 10 levels to its own priority classes?
