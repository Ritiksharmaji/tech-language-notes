# Thread.start() vs Thread.run() in Java

**Source:** https://www.geeksforgeeks.org/java/difference-between-thread-start-and-thread-run-in-java/
**Date studied:** 2026-12-08

## Key points
- `run()` holds the **code the thread should execute**. `start()` is what actually **creates a new thread**: the JVM sets up a new call stack, registers the thread with the scheduler, and that new thread then calls `run()`.
- Calling `run()` yourself is an **ordinary method call** — it runs on the *current* thread (usually `main`), blocks until done, and nothing happens in parallel.
- Calling `start()` **twice** on the same `Thread` object throws `IllegalThreadStateException` (a thread object is single-use — once `TERMINATED` it can't be restarted). Calling `run()` many times is fine — it's just a method.

| | `start()` | `run()` called directly |
|---|---|---|
| New thread created? | ✅ yes | ❌ no |
| Runs on | the new thread | the caller's thread |
| Caller waits for it? | no — returns immediately | yes — like any method |
| Call more than once? | ❌ `IllegalThreadStateException` | ✅ |
| Defined in | `Thread` (native work inside JVM) | `Runnable` (overridden by you) |
| Purpose | launch concurrent execution | contain the task's logic |

- `IllegalThreadStateException` extends `IllegalArgumentException` (not `IllegalStateException`) — a historic naming quirk (my addition).
- "`start()` gives true parallel execution" (article) is a simplification: real parallelism needs free CPU cores; on a busy single core the threads just interleave (my addition).
- If you implement `Runnable`, there is **no** `start()` on your class at all — you must wrap it: `new Thread(task).start()` (my addition).
- `Thread.run()`'s default implementation simply calls the `Runnable` passed to the constructor (if any); with no `Runnable` and no override it does nothing (my addition).
- Want to run the same task again? Create a **new** `Thread` object, or submit the `Runnable` to an `ExecutorService` repeatedly (my addition).
- Java 21+ (my addition): `Thread.ofPlatform().start(task)` / `Thread.ofVirtual().start(task)` / `Thread.startVirtualThread(task)` create *and* start in one call — still the same rule: the new thread executes `run()`.

## Example
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Runnable task = () -> System.out.println("task running on: " + Thread.currentThread().getName());

        // 1. run() directly → executes on main, no new thread
        Thread t1 = new Thread(task, "worker-1");
        t1.run();                                   // task running on: main
        System.out.println(t1.getState());          // NEW   (the thread was never started)

        // 2. start() → a new thread named worker-1 runs the task
        t1.start();
        t1.join();                                  // task running on: worker-1
        System.out.println(t1.getState());          // TERMINATED

        // 3. start() twice → exception
        try {
            t1.start();
        } catch (IllegalThreadStateException e) {
            System.out.println("second start(): " + e.getClass().getSimpleName()); // second start(): IllegalThreadStateException
        }

        // 4. run() can be called any number of times (still on main)
        t1.run();                                   // (prints nothing: after termination Thread drops its Runnable)
        task.run();                                 // task running on: main

        // 5. blocking vs non-blocking: run() makes main wait, start() doesn't
        Thread slow = new Thread(() -> sleep(300), "slow");
        long before = System.nanoTime();
        slow.run();
        System.out.println("run() took >= 300ms: " + ((System.nanoTime() - before) / 1_000_000 >= 300));   // run() took >= 300ms: true

        Thread slow2 = new Thread(() -> sleep(300), "slow2");
        before = System.nanoTime();
        slow2.start();
        System.out.println("start() returned quickly: " + ((System.nanoTime() - before) / 1_000_000 < 300)); // start() returned quickly: true
        slow2.join();
    }

    static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
```

## Common mistakes / gotchas
- Writing `t.run()` by habit and thinking the code is multithreaded — the program still "works", just sequentially, so the bug is silent.
- Trying to "restart" a finished thread with `start()` → `IllegalThreadStateException`. Make a new `Thread` instead.
- Overriding `start()` instead of `run()` in a `Thread` subclass — you'd replace the method that creates the thread.
- Forgetting that `start()` returns immediately: code right after it does not see the thread's results unless you `join()` (or use a `Future`).

## My doubts / to revisit
- [ ] Why does a terminated `Thread` clear its `Runnable` (so `run()` after termination does nothing)? Check `Thread.exit()` source.
- [ ] What happens internally in the JVM between `start()` and the first line of `run()` (native thread creation)?
