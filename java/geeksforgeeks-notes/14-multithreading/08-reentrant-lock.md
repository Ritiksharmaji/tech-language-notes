# ReentrantLock in Java

**Source:** https://www.geeksforgeeks.org/java/reentrant-lock-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.concurrent.locks.ReentrantLock` (Java 5) is an explicit mutual-exclusion lock — same basic meaning as `synchronized`, plus extra features.
- **Reentrant** = the thread that already holds it can `lock()` again without blocking itself. Internally a **hold count** goes up on each `lock()` and down on each `unlock()`; the lock is released for others only at 0.
- **Explicit**: you call `lock()`/`unlock()` yourself → always `unlock()` in `finally`.
- **Fairness**: `new ReentrantLock(true)` hands the lock to the longest-waiting thread (FIFO-ish). Default `new ReentrantLock()` is **non-fair** — a newly arriving thread can "barge" ahead; better throughput, but a thread may starve. Fair locks are noticeably slower (my addition).
- Useful methods:

| Method | What it does |
|---|---|
| `lock()` | acquire; hold count +1; waits if another thread owns it (**not** interruptible) |
| `unlock()` | hold count −1; releases at 0; `IllegalMonitorStateException` if not owner |
| `tryLock()` | acquire only if free now → `boolean` (note: barges even on a fair lock) |
| `tryLock(long, TimeUnit)` | wait up to timeout → `boolean`; honours fairness; interruptible |
| `lockInterruptibly()` | wait, but abort with `InterruptedException` if interrupted |
| `getHoldCount()` | how many times the *current* thread holds it |
| `isHeldByCurrentThread()` | does the current thread own it? |
| `isLocked()` | does *any* thread own it? |
| `hasQueuedThreads()` / `getQueueLength()` | are threads waiting / roughly how many |
| `isFair()` | was it built fair? |
| `newCondition()` | `Condition` for await/signal |

- Only `lockInterruptibly()` and timed `tryLock` respond to interrupts — plain `lock()` keeps waiting (the article's "waiting threads can be interrupted" is imprecise) (my addition).

| Feature | `synchronized` | `ReentrantLock` |
|---|---|---|
| Acquire / release | implicit (block scope) | explicit `lock()`/`unlock()` |
| Reentrant | ✅ | ✅ |
| Try without waiting / with timeout | ❌ | ✅ `tryLock` |
| Interruptible wait | ❌ | ✅ `lockInterruptibly` |
| Fairness option | ❌ | ✅ |
| Multiple wait-sets | ❌ (one per object) | ✅ many `Condition`s |
| Lock in one method, unlock in another | ❌ | ✅ (careful!) |
| Forgetting to release possible? | no | yes — needs `finally` |
| Inspect state (hold count, queue) | ❌ | ✅ |

- Modern note (my addition): Java 21–23 virtual threads were *pinned* while blocking inside `synchronized`, so `ReentrantLock` was recommended for them; since JDK 24 (JEP 491) `synchronized` no longer pins, so that reason has mostly gone. Choose `ReentrantLock` for the features above, not by default.

## Example
```java
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public class Main {
    static final ReentrantLock lock = new ReentrantLock();

    public static void main(String[] args) throws InterruptedException {
        // 1. reentrancy: hold count 1 → 2 → 3 → back to 0
        outer();
        System.out.println("after outer: locked? " + lock.isLocked()); // after outer: locked? false

        // 2. inspection + tryLock with timeout from another thread
        CountDownLatch holding = new CountDownLatch(1);
        Thread asha = new Thread(() -> {
            lock.lock();
            try {
                holding.countDown();
                Thread.sleep(400);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                lock.unlock();
            }
        }, "asha");
        asha.start();
        holding.await();                                               // Asha now owns the lock
        System.out.println("isLocked: " + lock.isLocked());            // isLocked: true
        System.out.println("held by main? " + lock.isHeldByCurrentThread()); // held by main? false
        System.out.println("tryLock(100ms): " + lock.tryLock(100, TimeUnit.MILLISECONDS)); // tryLock(100ms): false

        // 3. lockInterruptibly: a waiting thread can be cancelled
        Thread ravi = new Thread(() -> {
            try {
                lock.lockInterruptibly();                              // waits behind Asha
                try { System.out.println("Ravi got the lock"); }       // (not reached)
                finally { lock.unlock(); }
            } catch (InterruptedException e) {
                System.out.println("Ravi gave up: interrupted while waiting"); // Ravi gave up: interrupted while waiting
            }
        }, "ravi");
        ravi.start();
        Thread.sleep(50);
        System.out.println("queued threads? " + lock.hasQueuedThreads()); // queued threads? true
        ravi.interrupt();
        ravi.join();
        asha.join();

        // 4. fair vs non-fair
        System.out.println("default fair? " + lock.isFair());              // default fair? false
        System.out.println("fair lock? " + new ReentrantLock(true).isFair()); // fair lock? true

        // 5. counter protected by the lock from 4 threads
        int[] count = {0};
        Thread[] ts = new Thread[4];
        for (int i = 0; i < ts.length; i++) {
            ts[i] = new Thread(() -> {
                for (int j = 0; j < 25_000; j++) {
                    lock.lock();
                    try { count[0]++; } finally { lock.unlock(); }
                }
            });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("count = " + count[0]);                         // count = 100000
    }

    static void outer() {
        lock.lock();
        try {
            System.out.println("outer hold count: " + lock.getHoldCount()); // outer hold count: 1
            middle();
        } finally {
            lock.unlock();
        }
    }

    static void middle() {
        lock.lock();
        try {
            System.out.println("middle hold count: " + lock.getHoldCount()); // middle hold count: 2
            inner();
        } finally {
            lock.unlock();
        }
    }

    static void inner() {
        lock.lock();
        try {
            System.out.println("inner hold count: " + lock.getHoldCount()); // inner hold count: 3
        } finally {
            lock.unlock();
        }
    }
}
```

## Common mistakes / gotchas
- Unlocking fewer times than locking (e.g. an early `return` path without `finally`) → lock is never fully released.
- Using `lock()` when you want a cancellable wait — it ignores interrupts; use `lockInterruptibly()`.
- Assuming a fair lock makes `tryLock()` fair — untimed `tryLock()` barges anyway (use `tryLock(0, unit)` to respect fairness).
- Turning on fairness "just in case" — it can cut throughput a lot.
- Using `isLocked()` / `getQueueLength()` for program logic — they're snapshots for monitoring, may be stale immediately.

## My doubts / to revisit
- [ ] How does `AbstractQueuedSynchronizer` (AQS) implement the wait queue behind `ReentrantLock`?
- [ ] Measure fair vs non-fair throughput with a small benchmark (JMH).
