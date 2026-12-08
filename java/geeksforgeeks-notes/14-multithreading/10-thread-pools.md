# Thread Pools in Java

**Source:** https://www.geeksforgeeks.org/java/thread-pools-java/
**Date studied:** 2026-12-08

## Key points
- A **thread pool** is a group of pre-created, **reusable worker threads** plus a **task queue**. You submit tasks; an idle worker picks the next task; after finishing it goes back for more instead of dying.
- Why: creating/destroying an OS thread per task is expensive (memory for the stack, kernel calls). A pool also **caps concurrency** (e.g. at most 4 DB calls at once) and gives one place to manage lifecycle.
- A pool controls *how many* threads run, but it does not stop you from exhausting other resources (memory via a huge queue, DB connections, etc.).
- API: `ExecutorService` (from `java.util.concurrent`), usually created through the `Executors` factory:

| Factory | Behaviour | Watch out |
|---|---|---|
| `newFixedThreadPool(n)` | exactly `n` workers (created lazily up to n), **unbounded** `LinkedBlockingQueue` | queue can grow until OOM |
| `newCachedThreadPool()` | creates threads as needed, reuses idle ones, kills them after 60 s idle | unbounded thread count under load |
| `newSingleThreadExecutor()` | one worker → tasks run **sequentially in submit order** | |
| `newScheduledThreadPool(n)` | run after a delay or periodically (`schedule`, `scheduleAtFixedRate`) | |
| `newWorkStealingPool()` | a `ForkJoinPool` with one worker per core; idle workers steal tasks from busy ones' queues | daemon threads, no ordering |
| `newVirtualThreadPerTaskExecutor()` (Java 21+, my addition) | not a pool — a new cheap **virtual thread per task** | best for many blocking I/O tasks |

- `ExecutorService` methods:

| Method | Meaning |
|---|---|
| `execute(Runnable)` | fire-and-forget (from `Executor`); exceptions go to the thread's uncaught handler |
| `submit(Runnable)` / `submit(Callable<T>)` | returns a `Future` — `get()` waits for the result; exceptions are wrapped in `ExecutionException` |
| `invokeAll(tasks)` / `invokeAny(tasks)` | run a collection, wait for all / first successful (my addition) |
| `shutdown()` | stop accepting new tasks, finish queued ones |
| `shutdownNow()` | try to stop: interrupts running tasks, returns the never-started ones |
| `awaitTermination(t, unit)` | block until all tasks finished after shutdown, or timeout → `boolean` |
| `isShutdown()` / `isTerminated()` | after `shutdown()` called / after everything finished |

- **Always shut the pool down.** Pool threads are non-daemon, so a forgotten pool keeps the JVM alive forever. Standard pattern: `shutdown()` → `awaitTermination(...)` → if it timed out, `shutdownNow()`.
- Java 19+ (my addition): `ExecutorService` is `AutoCloseable`, so `try (var ex = Executors.newFixedThreadPool(4)) { ... }` — `close()` shuts down and waits. Not available on Java 17.
- For production, build a `ThreadPoolExecutor` directly with a **bounded queue** and a **rejection policy** (`AbortPolicy`, `CallerRunsPolicy`, `DiscardPolicy`, `DiscardOldestPolicy`) (my addition — the article doesn't warn about unbounded queues).
- Pool sizing rule of thumb (my addition): CPU-bound → about `availableProcessors()` threads; I/O-bound → more (or virtual threads).
- `CompletableFuture.supplyAsync(task, executor)` builds async pipelines on top of an executor (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. fixed pool: 10 tasks on 3 reused threads
        ExecutorService pool = Executors.newFixedThreadPool(3);
        Set<String> workerNames = ConcurrentHashMap.newKeySet();
        List<Future<Integer>> futures = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            final int n = i;
            Callable<Integer> square = () -> {
                workerNames.add(Thread.currentThread().getName());
                return n * n;
            };
            futures.add(pool.submit(square));
        }
        int sum = 0;
        for (Future<Integer> f : futures) sum += f.get();      // get() waits for each result
        System.out.println("sum of squares 1..10 = " + sum);    // sum of squares 1..10 = 385
        System.out.println("threads used <= 3: " + (workerNames.size() <= 3)); // threads used <= 3: true
        // (which task ran on which pool-1-thread-N is NOT deterministic)

        // 2. exceptions inside submit() come back wrapped in ExecutionException
        Future<Integer> bad = pool.submit(() -> 10 / 0);
        try {
            bad.get();
        } catch (ExecutionException e) {
            System.out.println("task failed: " + e.getCause());  // task failed: java.lang.ArithmeticException: / by zero
        }
        shutdownAndWait(pool);
        System.out.println("terminated: " + pool.isTerminated()); // terminated: true

        // 3. single-thread executor keeps submit order
        ExecutorService single = Executors.newSingleThreadExecutor();
        StringBuffer order = new StringBuffer();
        for (String name : List.of("Asha", "Ravi", "Meera")) single.execute(() -> order.append(name).append(' '));
        shutdownAndWait(single);
        System.out.println(order.toString().trim());             // Asha Ravi Meera

        // 4. scheduled pool: run a task every 50 ms, cancel after 3 runs
        ScheduledExecutorService sched = Executors.newScheduledThreadPool(1);
        AtomicInteger ticks = new AtomicInteger();
        java.util.concurrent.CountDownLatch three = new java.util.concurrent.CountDownLatch(3);
        ScheduledFuture<?> beat = sched.scheduleAtFixedRate(() -> { ticks.incrementAndGet(); three.countDown(); },
                0, 50, TimeUnit.MILLISECONDS);
        three.await();
        beat.cancel(false);
        shutdownAndWait(sched);
        System.out.println("ticks >= 3: " + (ticks.get() >= 3));  // ticks >= 3: true

        // 5. production style: bounded queue + rejection policy
        ThreadPoolExecutor bounded = new ThreadPoolExecutor(
                1, 1, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(1),                       // room for only 1 waiting task
                new ThreadPoolExecutor.AbortPolicy());
        java.util.concurrent.CountDownLatch release = new java.util.concurrent.CountDownLatch(1);
        bounded.execute(() -> { try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }); // occupies the worker
        bounded.execute(() -> { });                                // sits in the queue
        try {
            bounded.execute(() -> { });                            // no thread, no queue space
        } catch (RejectedExecutionException e) {
            System.out.println("3rd task rejected");               // 3rd task rejected
        }
        release.countDown();
        shutdownAndWait(bounded);

        // 6. after shutdown, new tasks are rejected too
        try {
            pool.submit(() -> 1);
        } catch (RejectedExecutionException e) {
            System.out.println("submit after shutdown rejected");  // submit after shutdown rejected
        }
    }

    // the standard graceful-shutdown pattern
    static void shutdownAndWait(ExecutorService ex) throws InterruptedException {
        ex.shutdown();                                             // no new tasks
        if (!ex.awaitTermination(5, TimeUnit.SECONDS)) {           // wait for queued/running ones
            ex.shutdownNow();                                      // interrupt stragglers
            ex.awaitTermination(5, TimeUnit.SECONDS);
        }
    }
}
```

## Common mistakes / gotchas
- Never calling `shutdown()` → program doesn't exit (pool threads are non-daemon).
- Using `execute()` and wondering where exceptions went — or using `submit()` and never calling `get()`, so the exception is silently stored in the `Future`.
- `newFixedThreadPool` / `newSingleThreadExecutor` with a fast producer → unbounded queue → `OutOfMemoryError`.
- `newCachedThreadPool` under a burst → thousands of threads.
- Blocking tasks that wait on other tasks in the **same** small pool → thread-starvation deadlock.
- Doing `future.get()` immediately after each `submit()` in a loop — that's sequential again; submit all first, then collect.
- Leaving `ThreadLocal` values set in pooled threads — the next task on that thread sees them.

## My doubts / to revisit
- [ ] How does `ThreadPoolExecutor` decide between creating a new thread vs queueing (core size, max size, queue full)?
- [ ] `ForkJoinPool` work-stealing and `RecursiveTask` in detail.
- [ ] Try `newVirtualThreadPerTaskExecutor` on Java 21 and compare with a fixed pool for 10 000 sleeping tasks.
