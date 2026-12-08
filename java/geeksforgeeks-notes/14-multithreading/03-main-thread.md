# Main Thread in Java

**Source:** https://www.geeksforgeeks.org/java/main-thread-java/
**Date studied:** 2026-12-08

## Key points
- When the JVM starts your program it creates one user thread, the **main thread**, which calls your `main()` method. Every thread you create is (directly or indirectly) started from it.
- Defaults: name **`"main"`**, priority **5** (`Thread.NORM_PRIORITY`), thread group `"main"`, **non-daemon**.
- Get a reference to it (or to whatever thread is running the current code) with **`Thread.currentThread()`**. Then you can `getName()`/`setName()`, `getPriority()`/`setPriority()`, `isDaemon()`, etc.
- New threads **inherit** the creating thread's priority and daemon status — so raising main's priority raises the default for threads it creates afterwards.
- **JVM exit rule:** the JVM keeps running until **all non-daemon threads** have finished (or `System.exit()` is called). The main thread ending does **not** end the program if other user threads are still running (my addition: emphasized — many people think "main returns = program ends").
- Daemon threads (`setDaemon(true)` **before** `start()`) don't keep the JVM alive; they're killed abruptly when the last user thread ends (my addition).
- The JVM also runs its own background threads (GC, JIT compiler, `Reference Handler`, `Finalizer`, `Signal Dispatcher`, …) — most are daemons.
- **Main thread vs `main()` method:** the *thread* is the execution context; `main()` is just the entry-point method it runs first. Code in `main()` can start other threads; code in those threads is not "in the main thread".
- **Self-join deadlock:** `Thread.currentThread().join()` makes a thread wait for itself to finish — which never happens, so it hangs forever. (A timed `join(ms)` on yourself just sleeps for that long.)
- Useful methods: `currentThread()`, `getName()`, `setName()`, `getPriority()`, `setPriority()`, `start()`, `join()`, `isAlive()`, `getId()` (Java 19+: `threadId()`), `getState()`.
- Entry point versions (my addition, correcting the article's framing): on **Java 17** you need `public static void main(String[] args)`. Instance / no-arg `void main()` ("instance main methods") were preview features in Java 21–24 and became final in **Java 25** (JEP 512).
- If `main` throws an uncaught exception, only the main thread dies — the stack trace is printed by the default uncaught-exception handler and other user threads keep running (my addition).

## Example
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Thread main = Thread.currentThread();
        System.out.println("Name: " + main.getName());          // Name: main
        System.out.println("Priority: " + main.getPriority());  // Priority: 5
        System.out.println("Daemon? " + main.isDaemon());        // Daemon? false
        System.out.println("Alive? " + main.isAlive());          // Alive? true

        // rename and change priority of the main thread
        main.setName("asha-main");
        main.setPriority(Thread.MAX_PRIORITY);
        System.out.println("Now: " + Thread.currentThread().getName() + " / " + main.getPriority()); // Now: asha-main / 10

        // a child thread inherits priority and daemon status from its creator
        Thread child = new Thread(() ->
                System.out.println("child priority = " + Thread.currentThread().getPriority()), "ravi-child");
        System.out.println("child inherits: " + child.getPriority()); // child inherits: 10
        child.start();
        child.join();                                                // child priority = 10

        // timed self-join: waits 100 ms and returns (an untimed join() on yourself would hang forever)
        long start = System.nanoTime();
        main.join(100);
        System.out.println("self-join(100) waited ~100ms: " + ((System.nanoTime() - start) / 1_000_000 >= 100)); // self-join(100) waited ~100ms: true
        // main.join();   // ❌ never returns — main waits for itself (no compiler error, just a hang)

        // the JVM waits for non-daemon threads even after main() returns
        Thread lateWorker = new Thread(() -> {
            try {
                Thread.sleep(200);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            System.out.println("late worker done (after main returned)"); // late worker done (after main returned)
        }, "late-worker");
        lateWorker.start();

        // a daemon thread does NOT keep the JVM alive: its message never prints
        Thread daemon = new Thread(() -> {
            try {
                Thread.sleep(10_000);
            } catch (InterruptedException ignored) { }
            System.out.println("daemon finished");                  // (never printed)
        });
        daemon.setDaemon(true);
        daemon.start();

        System.out.println("main() is returning");                   // main() is returning
    }
}
```

## Common mistakes / gotchas
- Thinking the program ends when `main()` returns — any running non-daemon thread keeps the JVM alive (a forgotten executor that was never shut down is the classic cause of "my program won't exit").
- Calling `setDaemon(true)` after `start()` → `IllegalThreadStateException`.
- Relying on daemon threads for work that must complete (writing files, flushing logs) — they are killed mid-way, `finally` blocks don't run.
- `Thread.currentThread().join()` without a timeout = permanent hang.
- Changing the main thread's priority and being surprised that all later threads inherit it.

## My doubts / to revisit
- [ ] Which JVM threads exist in a "hello world" program? (try `Thread.getAllStackTraces().keySet()`)
- [ ] How do shutdown hooks (`Runtime.addShutdownHook`) interact with daemon threads?
- [ ] Check the Java 25 rules for instance main methods (which `main` is picked if several exist).
