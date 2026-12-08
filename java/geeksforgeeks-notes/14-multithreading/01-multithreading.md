# Multithreading in Java

**Source:** https://www.geeksforgeeks.org/java/multithreading-in-java/
**Date studied:** 2026-12-08

## Key points
- A **thread** is an independent path of execution inside a process. All threads of one process share the **heap** (objects, static fields), but each has its **own stack** (local variables, call frames) and program counter.
- **Multithreading** = running several threads concurrently in one program. On a multi-core CPU they can truly run in parallel; on one core the OS time-slices between them (concurrency, not parallelism).
- Analogy: a kitchen with several cooks (threads) sharing one pantry (heap). More work gets done, but two cooks grabbing the same pan at once is the source of every bug in this section.
- Two classic ways to create a thread:

| Way | How | When to pick |
|---|---|---|
| Extend `Thread` | `class Worker extends Thread { public void run() {...} }` then `new Worker().start()` | Quick demos; your class doesn't need another superclass |
| Implement `Runnable` | `new Thread(runnable).start()` | Preferred — class stays free to extend something else, task is separate from the thread that runs it |

- Since Java 8, `Runnable` is a functional interface, so a lambda is the shortest form (my addition):

```java
Thread t = new Thread(() -> System.out.println("hi from " + Thread.currentThread().getName()), "asha-worker");
t.start();
t.join();   // wait for it to finish
```

- Always call **`start()`**, not `run()` — `start()` creates the new thread (own call stack) and that thread calls `run()`. Calling `run()` directly is just a normal method call on the current thread (see `02-start-vs-run.md`).
- Default thread names are `Thread-0`, `Thread-1`, … — pass a name to the constructor or call `setName()` to make logs readable.
- **Execution order is not fixed.** The JVM/OS scheduler decides who runs when, so output of unsynchronized threads can differ from run to run.
- `join()` makes the calling thread wait until the other thread finishes (my addition — the article's demos don't join, which is why their main thread may finish "first").
- Benefits listed by the article: better performance (parallel work), better CPU utilization, responsive UIs (background work off the UI thread), cheap resource sharing between threads of one process, smoother UX (downloads, animations).
- Costs the article doesn't mention (my addition): race conditions, deadlocks, visibility bugs, harder debugging, and context-switch overhead. Shared mutable data needs synchronization (see `05-synchronization.md`).
- Thread lifecycle states — `Thread.State` enum (my addition): `NEW` → `RUNNABLE` → (`BLOCKED` / `WAITING` / `TIMED_WAITING`) → `TERMINATED`. There is no separate "RUNNING" state in Java's enum.
- Modern practice (my addition): you rarely `new Thread()` in real code. Use an `ExecutorService` thread pool (see `10-thread-pools.md`), or on Java 21+ **virtual threads** (`Thread.ofVirtual().start(...)`, `Executors.newVirtualThreadPerTaskExecutor()`) for lots of blocking tasks.
- `Callable<V>` (my addition): like `Runnable` but returns a value and can throw checked exceptions; submit it to an executor and get a `Future<V>`.

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1. extending Thread
        Thread t1 = new Cook("Asha");
        // 2. implementing Runnable (separate task class)
        Thread t2 = new Thread(new Chopper(), "Ravi");
        // 3. Runnable as a lambda (Java 8+)
        Thread t3 = new Thread(() -> System.out.println("Meera is plating"), "Meera");

        System.out.println(t1.getState());        // NEW
        t1.start();
        t2.start();
        t3.start();
        // ⚠ the three lines below print in a DIFFERENT order on different runs:
        // Asha is cooking dal / Ravi is chopping onions / Meera is plating
        t1.join();
        t2.join();
        t3.join();
        System.out.println(t1.getState());        // TERMINATED

        // 4. threads share the heap: each one writes its own slot of a shared array
        int[] partialSums = new int[4];
        List<Thread> workers = new ArrayList<>();
        for (int w = 0; w < 4; w++) {
            final int id = w;
            Thread worker = new Thread(() -> {
                int sum = 0;
                for (int i = id * 250 + 1; i <= (id + 1) * 250; i++) sum += i;
                partialSums[id] = sum;             // different index per thread → no race
            });
            workers.add(worker);
            worker.start();
        }
        for (Thread worker : workers) worker.join();  // join also makes their writes visible to main
        int total = 0;
        for (int s : partialSums) total += s;
        System.out.println("Sum 1..1000 = " + total); // Sum 1..1000 = 500500
        System.out.println("Default name: " + workers.get(0).getName().startsWith("Thread-")); // Default name: true
    }
}

class Cook extends Thread {
    Cook(String name) { super(name); }
    @Override
    public void run() {
        System.out.println(getName() + " is cooking dal");
    }
}

class Chopper implements Runnable {
    @Override
    public void run() {
        System.out.println(Thread.currentThread().getName() + " is chopping onions");
    }
}
```

## Common mistakes / gotchas
- Calling `run()` instead of `start()` — nothing runs in parallel, and no error tells you.
- Assuming the order of output is the order of `start()` calls. Without `join()`/synchronization there is no order guarantee.
- Forgetting `join()` and reading results from worker threads before they finish (or without a happens-before edge, so you may see stale values).
- Several threads doing `count++` on the same field without locking → lost updates.
- Extending `Thread` just to run a task — couples task and thread; prefer `Runnable`/lambda or an executor.
- Swallowing `InterruptedException` with an empty catch; at least restore the flag with `Thread.currentThread().interrupt()`.

## My doubts / to revisit
- [ ] How exactly does `join()` create a happens-before relationship (Java Memory Model)?
- [ ] When are virtual threads better than a fixed thread pool, and when not (CPU-bound work)?
- [ ] Difference between concurrency and parallelism in terms of `Runtime.getRuntime().availableProcessors()`.
