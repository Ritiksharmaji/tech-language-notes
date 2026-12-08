# Synchronization in Java

**Source:** https://www.geeksforgeeks.org/java/synchronization-in-java/
**Date studied:** 2026-12-08

## Key points
- **Synchronization** controls how threads access **shared mutable data**, so that only one thread at a time runs a **critical section** (the code touching that data).
- **Race condition:** the result depends on the timing of threads. Classic case — `count++` is really *read → add 1 → write*; two threads can both read 10 and both write 11, losing an update.
- Story from the article: two ATM withdrawals on one account both see "balance 1000" and both succeed → overdrawn account. Synchronizing the withdraw method fixes it.
- Every Java object has an intrinsic lock (**monitor**). `synchronized` acquires it on entry and releases it on exit — **even if an exception is thrown**.
- Three forms:

| Form | Lock used | Scope |
|---|---|---|
| `synchronized void m()` (instance method) | `this` | whole method, per object |
| `synchronized (lockObj) { ... }` (block) | any object you choose | only the critical lines — less contention |
| `static synchronized void m()` | the `Class` object (`Main.class`) | whole method, shared by **all** instances |

- Instance lock and class lock are **different locks** — a `static synchronized` method and a `synchronized` instance method can run at the same time (my addition).
- Intrinsic locks are **reentrant**: a thread holding a lock can enter another `synchronized` method on the same object without blocking itself (my addition).
- Thread synchronization has two parts: **mutual exclusion** (only one thread in the critical section) and **cooperation / inter-thread communication** (`wait()`, `notify()`, `notifyAll()` — must be called while holding the object's lock, otherwise `IllegalMonitorStateException`).
- The article also mentions OS-level *process* synchronization (semaphores, mutexes, monitors); in Java code we're synchronizing threads inside one JVM. Java has `java.util.concurrent.Semaphore` for the semaphore idea (my addition).
- **`volatile`** guarantees **visibility** (a write by one thread is seen by others, no caching in registers) and ordering, but **not atomicity** — `volatile int count; count++` is still a race. Good for stop flags / "published once" references.

| | `volatile` | `synchronized` |
|---|---|---|
| Mutual exclusion (locking) | ❌ | ✅ |
| Visibility | ✅ | ✅ (on lock release/acquire) |
| Atomic compound ops (`x++`, check-then-act) | ❌ | ✅ |
| Applies to | fields only | methods / blocks |
| Can block threads | never | yes |

- Synchronization also gives **visibility**: everything a thread wrote before releasing a lock is visible to the next thread that acquires the same lock (happens-before) (my addition).
- Keep critical sections **small** — synchronize the few lines that touch shared state, not slow I/O.
- Modern alternatives (my addition, article skips them): `AtomicInteger`/`LongAdder` for counters, `ReentrantLock`/`ReadWriteLock` (see `07-locks.md`), concurrent collections (`ConcurrentHashMap`), and higher-level tools (`ExecutorService`, `CountDownLatch`).
- Virtual threads (my addition): in Java 21–23, blocking inside `synchronized` "pinned" a virtual thread to its carrier; JDK 24 (JEP 491) fixed this.

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1. race condition vs synchronized method
        UnsafeCounter unsafe = new UnsafeCounter();
        SafeCounter safe = new SafeCounter();
        runInThreads(4, 100_000, () -> { unsafe.increment(); safe.increment(); });
        System.out.println("unsafe <= 400000: " + (unsafe.count <= 400_000)); // unsafe <= 400000: true (exact value varies per run, usually < 400000)
        System.out.println("safe = " + safe.get());                           // safe = 400000

        // 2. synchronized block: two ATM withdrawals, only one can succeed
        Account acc = new Account(1000);
        Thread asha = new Thread(() -> acc.withdraw("Asha", 800));
        Thread ravi = new Thread(() -> acc.withdraw("Ravi", 800));
        asha.start(); ravi.start();
        asha.join(); ravi.join();
        // one line says "... withdrew 800", the other "... declined" — WHO wins varies per run
        System.out.println("final balance = " + acc.balance());              // final balance = 200

        // 3. static synchronized: one class-level lock shared by every instance
        runInThreads(3, 10_000, Ticket::book);
        System.out.println("tickets booked = " + Ticket.booked);             // tickets booked = 30000

        // 4. volatile stop flag: visibility without locking
        Worker w = new Worker();
        Thread t = new Thread(w);
        t.start();
        Thread.sleep(50);
        w.running = false;            // without volatile the loop might never see this
        t.join(2000);
        System.out.println("worker stopped: " + !t.isAlive());               // worker stopped: true

        // 5. wait/notify outside synchronized → IllegalMonitorStateException
        Object lock = new Object();
        try {
            lock.notify();
        } catch (IllegalMonitorStateException e) {
            System.out.println("notify without lock -> IllegalMonitorStateException"); // notify without lock -> IllegalMonitorStateException
        }
    }

    static void runInThreads(int threads, int times, Runnable action) throws InterruptedException {
        List<Thread> list = new ArrayList<>();
        for (int i = 0; i < threads; i++) {
            Thread t = new Thread(() -> { for (int j = 0; j < times; j++) action.run(); });
            list.add(t);
            t.start();
        }
        for (Thread t : list) t.join();
    }
}

class UnsafeCounter {
    int count;
    void increment() { count++; }                 // read-modify-write, not atomic
}

class SafeCounter {
    private int count;
    synchronized void increment() { count++; }    // lock = this
    synchronized int get() { return count; }
}

class Account {
    private int balance;
    private final Object lock = new Object();     // private lock object: outsiders can't grab it
    Account(int balance) { this.balance = balance; }

    void withdraw(String who, int amount) {
        synchronized (lock) {                     // check-then-act must be ONE atomic step
            if (balance >= amount) {
                balance -= amount;
                System.out.println(who + " withdrew " + amount);
            } else {
                System.out.println(who + " declined, balance " + balance);
            }
        }
    }
    int balance() { synchronized (lock) { return balance; } }
}

class Ticket {
    static int booked;
    static synchronized void book() { booked++; } // lock = Ticket.class
}

class Worker implements Runnable {
    volatile boolean running = true;
    long loops;
    public void run() {
        while (running) loops++;
    }
}
```

## Common mistakes / gotchas
- Synchronizing on **different objects** in different threads (e.g. `synchronized (new Object())`, or each thread its own instance) — no mutual exclusion at all.
- Thinking `static synchronized` and instance `synchronized` methods exclude each other — they use different locks.
- Using `volatile` for counters (`count++`) — visible but still racy.
- Synchronizing only the writer but reading without the lock — the reader may see stale values.
- Synchronizing on a `String` literal or boxed `Integer` — those can be shared JVM-wide (interned/cached), causing surprise contention or deadlocks.
- Locking too much (whole methods doing I/O) → threads serialize and performance drops.
- Calling `wait()` with `if` instead of `while` — spurious wakeups; always re-check the condition in a loop.

## My doubts / to revisit
- [ ] Read the Java Memory Model's happens-before rules properly (lock release/acquire, volatile write/read, `Thread.start`/`join`).
- [ ] When is `LongAdder` better than `AtomicLong`?
- [ ] Write a proper producer-consumer with `wait`/`notifyAll`, then the same with `BlockingQueue`.
