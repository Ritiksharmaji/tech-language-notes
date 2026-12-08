# Deadlock in Java

**Source:** https://www.geeksforgeeks.org/java/deadlock-in-java-multithreading/
**Date studied:** 2026-12-08

## Key points
- **Deadlock** = two or more threads blocked **forever**, each waiting for a lock that another one of them holds. Nothing crashes — the threads just never move again.
- Typical cause: threads take **the same locks in different orders**.
  - Thread A: lock `fork` → then wants `knife`
  - Thread B: lock `knife` → then wants `fork`
  - Each holds one and waits for the other → circular wait.
- **Four (Coffman) conditions** — all must hold for a deadlock; break any one and it can't happen:

| Condition | Meaning | How to break it in Java |
|---|---|---|
| Mutual exclusion | resource used by one thread at a time | lock-free structures, immutable data |
| Hold and wait | hold one lock while waiting for another | acquire everything at once, or release before waiting |
| No preemption | a held lock can't be taken away | `tryLock(timeout)` — give up and release what you hold |
| Circular wait | A waits for B waits for A | **global lock ordering** (always lock in the same order, e.g. by id) |

- With `synchronized`: entering a synchronized method/block needs that object's monitor; if another thread owns it, you wait — with no timeout and no way to interrupt. So `synchronized` deadlocks are permanent until the JVM is killed.
- Java does **not** detect or prevent deadlocks automatically.
- **Detecting** (tools):
  - `jps -l` lists Java process ids (it does *not* report deadlocks itself, contrary to the article's wording).
  - `jcmd <pid> Thread.print` or `jstack <pid>` print a thread dump ending with "Found one Java-level deadlock" plus the cycle.
  - JConsole / VisualVM have a "Detect Deadlock" button.
  - **Programmatically** (my addition): `ManagementFactory.getThreadMXBean().findDeadlockedThreads()` returns the ids of deadlocked threads (covers both monitors and `java.util.concurrent` locks); `null` if none.
- **Preventing:**
  - Consistent lock ordering (most important).
  - Avoid nested locks where possible; never call unknown/alien code (callbacks, listeners) while holding a lock.
  - Keep critical sections small.
  - Use timed `tryLock` and back off (release and retry) — turns a deadlock into a retry.
  - Prefer higher-level tools: `ConcurrentHashMap`, `BlockingQueue`, executors, `Atomic*`.
- Related problems (my addition): **livelock** — threads keep reacting to each other and retrying but make no progress (e.g. both back off and retry at identical times; add random back-off); **starvation** — a thread never gets the lock because others always win.
- A single thread can deadlock itself too: `Thread.currentThread().join()`, or upgrading a read lock to a write lock in `ReentrantReadWriteLock` (my addition).

## Example
```java
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.Arrays;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public class Main {
    public static void main(String[] args) throws Exception {
        // ---- Part 1: create a REAL deadlock, but safely ----
        // The two threads are DAEMON threads, so once main finishes the JVM exits
        // even though they stay stuck forever.
        Object fork = new Object();
        Object knife = new Object();
        CountDownLatch bothHoldOne = new CountDownLatch(2);   // ensures each grabs its first lock

        Thread asha = new Thread(() -> {
            synchronized (fork) {
                bothHoldOne.countDown();
                awaitQuietly(bothHoldOne);
                synchronized (knife) {                       // waits for Ravi forever
                    System.out.println("Asha ate");          // (never printed)
                }
            }
        }, "Asha");
        Thread ravi = new Thread(() -> {
            synchronized (knife) {                           // opposite order → circular wait
                bothHoldOne.countDown();
                awaitQuietly(bothHoldOne);
                synchronized (fork) {
                    System.out.println("Ravi ate");          // (never printed)
                }
            }
        }, "Ravi");
        asha.setDaemon(true);
        ravi.setDaemon(true);
        asha.start();
        ravi.start();

        // detect it with ThreadMXBean (poll briefly until both are BLOCKED)
        ThreadMXBean mx = ManagementFactory.getThreadMXBean();
        long[] ids = null;
        for (int i = 0; i < 50 && ids == null; i++) {
            Thread.sleep(20);
            ids = mx.findDeadlockedThreads();
        }
        System.out.println("deadlock found: " + (ids != null));              // deadlock found: true
        ThreadInfo[] infos = mx.getThreadInfo(ids);
        String[] lines = new String[infos.length];
        for (int i = 0; i < infos.length; i++) {
            lines[i] = infos[i].getThreadName() + " is " + infos[i].getThreadState()
                    + ", waiting for lock held by " + infos[i].getLockOwnerName();
        }
        Arrays.sort(lines);                                                   // sort: report order is not fixed
        for (String l : lines) System.out.println(l);
        // Asha is BLOCKED, waiting for lock held by Ravi
        // Ravi is BLOCKED, waiting for lock held by Asha

        // ---- Part 2: same scenario with tryLock + timeout → nobody hangs ----
        ReentrantLock forkLock = new ReentrantLock();
        ReentrantLock knifeLock = new ReentrantLock();
        CountDownLatch ready = new CountDownLatch(2);
        Thread meera = new Thread(() -> eat("Meera", forkLock, knifeLock, ready));
        Thread kabir = new Thread(() -> eat("Kabir", knifeLock, forkLock, ready));
        meera.start();
        kabir.start();
        meera.join();
        kabir.join();
        // Meera's timeout (200 ms) is shorter than Kabir's (500 ms), so she gives up first,
        // releases the fork, and Kabir can then finish:
        // Meera gave up (timeout), released her first lock
        // Kabir ate
        // (with EQUAL timeouts both could give up at the same moment → retry needed: livelock risk)
        System.out.println("no thread is stuck: " + (!meera.isAlive() && !kabir.isAlive())); // no thread is stuck: true

        // ---- Part 3: the real fix: same lock ORDER everywhere ----
        Thread a = new Thread(() -> eatOrdered("Asha2", forkLock, knifeLock));
        Thread b = new Thread(() -> eatOrdered("Ravi2", forkLock, knifeLock));  // same order as a
        a.start(); b.start();
        a.join(); b.join();
        // Asha2 ate with ordered locks   } both lines always appear,
        // Ravi2 ate with ordered locks   } order between them varies
        System.out.println("done, exiting even though Asha and Ravi are still deadlocked (daemons)"); // done, exiting even though Asha and Ravi are still deadlocked (daemons)
    }

    static void eat(String who, ReentrantLock first, ReentrantLock second, CountDownLatch ready) {
        first.lock();
        try {
            ready.countDown();
            awaitQuietly(ready);                                      // both now hold their first lock
            if (second.tryLock(200 + (who.equals("Meera") ? 0 : 300), TimeUnit.MILLISECONDS)) {
                try { System.out.println(who + " ate"); } finally { second.unlock(); }
            } else {
                System.out.println(who + " gave up (timeout), released her first lock");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            first.unlock();                                           // releasing lets the other one proceed
        }
    }

    static void eatOrdered(String who, ReentrantLock first, ReentrantLock second) {
        first.lock();
        try {
            second.lock();
            try { System.out.println(who + " ate with ordered locks"); } finally { second.unlock(); }
        } finally {
            first.unlock();
        }
    }

    static void awaitQuietly(CountDownLatch latch) {
        try { latch.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}
```

## Common mistakes / gotchas
- Acquiring the same set of locks in different orders in different methods (e.g. `transfer(a, b)` and `transfer(b, a)` each locking "from" then "to") — order by a stable key like account id.
- Calling external code (listeners, overridable methods) while holding a lock — it may take other locks in an unknown order.
- Running a deadlock demo with non-daemon threads — the program never exits (online IDEs time out).
- Using `tryLock` but forgetting to release the first lock when the second fails — you've just moved the deadlock.
- Retrying `tryLock` in a tight loop with identical timing → livelock; add random back-off.
- Expecting `jps` alone to show deadlocks — you need a thread dump.

## My doubts / to revisit
- [ ] Practice reading a real `jstack` dump with a deadlock.
- [ ] What is the difference between `findDeadlockedThreads()` and `findMonitorDeadlockedThreads()`?
- [ ] Can virtual threads deadlock in the same way, and how do thread dumps show them?
