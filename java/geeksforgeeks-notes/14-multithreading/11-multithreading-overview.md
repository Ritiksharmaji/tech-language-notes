# Java Multithreading Overview

**Source:** https://www.geeksforgeeks.org/java/java-multithreading-tutorial/
**Date studied:** 2026-12-08

## Key points
- This page is a **roadmap** of the whole multithreading topic; most items link to separate articles. My summary of the map, with links to my own notes.
- **Basics:** multithreading = several threads running concurrently inside one program, sharing memory but each with its own stack → better CPU use and responsiveness. (`01-multithreading.md`)
- **Process vs thread:**

| | Process | Thread |
|---|---|---|
| Memory | own address space | shares the process's heap |
| Creation / switch cost | heavy | light |
| Communication | IPC (pipes, sockets, files) | shared objects (needs synchronization) |
| Crash impact | isolated | an uncaught `Error` like OOM can affect the whole JVM |
| Java API | `ProcessBuilder` | `Thread`, executors |

- **Creating threads:** extend `Thread` or implement `Runnable` (prefer `Runnable`/lambda); `Callable` + `Future` when you need a result. (`02-start-vs-run.md` for `start()` vs `run()`)
- **Lifecycle** — the article's list ("New, Runnable, Running, Waiting, Terminated") isn't Java's real model. `Thread.State` has exactly **6** values (my correction):

| State | When |
|---|---|
| `NEW` | created, `start()` not called yet |
| `RUNNABLE` | running **or** ready to run (JVM doesn't separate them) |
| `BLOCKED` | waiting to enter a `synchronized` block/method |
| `WAITING` | `wait()`, `join()`, `LockSupport.park()` with no timeout |
| `TIMED_WAITING` | `sleep(ms)`, `wait(ms)`, `join(ms)`, timed `tryLock` |
| `TERMINATED` | `run()` finished (normally or by exception) |

- **Thread methods:** `start()`, `run()`, `sleep()`, `join()`, `interrupt()`/`isInterrupted()`, `setName/getName`, `setPriority/getPriority`, `setDaemon`, `currentThread()`, `yield()`.
  - ⚠ `stop()`, `suspend()`, `resume()` are **deprecated since Java 1.2** (unsafe: `stop` leaves objects half-updated, `suspend` can deadlock) and throw `UnsupportedOperationException` in Java 20+ — the article lists them without a warning. Cancel cooperatively with `interrupt()` + checking the flag (my addition).
- **Priorities** 1–10, only a hint to the scheduler. (`04-thread-priority.md`) **Main thread** — `03-main-thread.md`.
- **Synchronization:** `synchronized` methods/blocks, static synchronization, object-level vs class-level locks. (`05-synchronization.md`)
- **Inter-thread communication:** `wait()` / `notify()` / `notifyAll()` — called on the lock object while holding it; `wait()` releases the lock while waiting. Modern replacement: `BlockingQueue`, `Condition`, `CountDownLatch` (my addition).
- **Deadlock:** causes and prevention (`09-deadlock.md`). **Thread safety:** `synchronized`, `volatile`, atomics, immutability (`final`), `ThreadLocal` (`06-thread-safety.md`). **Locks:** `07-locks.md`, `08-reentrant-lock.md`.
- **Daemon threads:** background helpers (`setDaemon(true)` before `start()`); JVM exits when only daemon threads are left.
- **Concurrency utilities** (`java.util.concurrent`): executors and thread pools (`10-thread-pools.md`), `Callable`/`Future`, `ScheduledExecutorService`, concurrent collections, atomics, synchronizers (`CountDownLatch`, `CyclicBarrier`, `Semaphore`, `Phaser`), `CompletableFuture` (my addition: last two groups).
- Newer Java (my addition): **virtual threads** (Java 21) — millions of cheap threads for blocking I/O; **structured concurrency** and **scoped values** (preview in 21+).

## Example
```java
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. observe lifecycle states
        Object lock = new Object();
        Thread t = new Thread(() -> {
            synchronized (lock) {
                try { lock.wait(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        }, "asha");
        System.out.println(t.getState());                     // NEW
        t.start();
        waitForState(t, Thread.State.WAITING);
        System.out.println(t.getState());                     // WAITING
        synchronized (lock) {
            lock.notifyAll();                                 // wake it up
            Thread.sleep(50);                                 // still holding lock → asha can't re-enter
            System.out.println(t.getState());                 // BLOCKED
        }
        t.join();
        System.out.println(t.getState());                     // TERMINATED

        Thread sleeper = new Thread(() -> sleepQuietly(300));
        sleeper.start();
        waitForState(sleeper, Thread.State.TIMED_WAITING);
        System.out.println(sleeper.getState());               // TIMED_WAITING
        sleeper.interrupt();                                  // 2. cooperative cancellation (instead of stop())
        sleeper.join();
        System.out.println("sleeper interrupted & ended: " + !sleeper.isAlive()); // sleeper interrupted & ended: true

        // 3. inter-thread communication with a BlockingQueue (producer → consumer)
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
        Thread producer = new Thread(() -> {
            try {
                for (String dish : List.of("dosa", "idli", "vada", "DONE")) queue.put(dish); // blocks when full
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        StringBuilder eaten = new StringBuilder();
        Thread consumer = new Thread(() -> {
            try {
                for (String d = queue.take(); !d.equals("DONE"); d = queue.take()) eaten.append(d).append(' ');
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        producer.start(); consumer.start();
        producer.join(); consumer.join();
        System.out.println("eaten: " + eaten.toString().trim()); // eaten: dosa idli vada

        // 4. CountDownLatch + executor: wait until 3 workers are done
        ExecutorService pool = Executors.newFixedThreadPool(3);
        CountDownLatch done = new CountDownLatch(3);
        for (int i = 0; i < 3; i++) pool.execute(done::countDown);
        System.out.println("all workers done: " + done.await(2, TimeUnit.SECONDS)); // all workers done: true

        // 5. CompletableFuture pipeline on the same pool
        String greeting = CompletableFuture.supplyAsync(() -> "Ravi", pool)
                .thenApply(name -> "Hello, " + name)
                .get(2, TimeUnit.SECONDS);
        System.out.println(greeting);                         // Hello, Ravi

        pool.shutdown();
        System.out.println("pool closed: " + pool.awaitTermination(2, TimeUnit.SECONDS)); // pool closed: true

        // 6. daemon flag
        Thread bg = new Thread(() -> sleepQuietly(10_000));
        bg.setDaemon(true);
        bg.start();
        System.out.println("bg daemon: " + bg.isDaemon());     // bg daemon: true  (won't block JVM exit)
    }

    static void waitForState(Thread t, Thread.State s) throws InterruptedException {
        for (int i = 0; i < 200 && t.getState() != s; i++) Thread.sleep(5);
    }

    static void sleepQuietly(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}
```

## Common mistakes / gotchas
- Learning "Running" as a Java state — `getState()` never returns it; running threads show `RUNNABLE`.
- Using deprecated `stop()`/`suspend()`/`resume()` from old tutorials.
- Swallowing `InterruptedException` — makes threads impossible to cancel; re-set the flag.
- Calling `wait()`/`notify()` without holding the object's monitor → `IllegalMonitorStateException`.
- Hand-rolling producer/consumer with `wait/notify` when `BlockingQueue` already does it correctly.
- Expecting `sleep()` to release locks — it doesn't (only `wait()` does).

## My doubts / to revisit
- [ ] `CyclicBarrier` vs `CountDownLatch` vs `Phaser` — when to use which.
- [ ] Structured concurrency (`StructuredTaskScope`) status in the latest Java release.
- [ ] Can a thread be `BLOCKED` while trying to re-acquire the lock after `wait()`? (The example suggests yes — confirm in the JLS.)
