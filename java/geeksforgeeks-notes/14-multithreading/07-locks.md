# Locks in Java (java.util.concurrent.locks)

**Source:** https://www.geeksforgeeks.org/java/how-to-use-locks-in-multi-threaded-java-program/
**Date studied:** 2026-12-08

## Key points
- A **lock** guards shared resources so only permitted threads enter a critical section. Besides the built-in `synchronized` monitor, Java 5 added explicit locks in `java.util.concurrent.locks`.
- Main types:

| Type | Class | Rule |
|---|---|---|
| Exclusive (mutex) | `ReentrantLock` | one thread at a time |
| Read-write | `ReentrantReadWriteLock` (implements `ReadWriteLock`) | **many readers together** OR **one writer alone** |
| Optimistic / stamp-based (my addition) | `StampedLock` (Java 8) | optimistic reads with validation; not reentrant |

- **The only correct usage pattern** — unlock in `finally`, and call `lock()` *before* the `try` (if `lock()` itself failed, you must not unlock):

```java
lock.lock();
try {
    // critical section
} finally {
    lock.unlock();
}
```

  The article's "basic usage" snippet omits `try/finally` — if the critical section throws, the lock stays held forever and every other thread blocks.
- **Reentrancy:** the thread that holds a `ReentrantLock` can lock it again (e.g. method A calls method B, both lock). A **hold count** tracks it; each `lock()` needs a matching `unlock()`, and the lock is free only when the count reaches 0.
- `Lock` interface methods:

| Method | Behaviour |
|---|---|
| `lock()` | acquire, wait as long as needed (not interruptible) |
| `lockInterruptibly()` | acquire, but throw `InterruptedException` if interrupted while waiting |
| `tryLock()` | acquire only if free **right now**; returns `boolean`, never waits |
| `tryLock(time, unit)` | wait up to a timeout; returns `boolean` |
| `unlock()` | release (throws `IllegalMonitorStateException` if you don't hold it) |
| `newCondition()` | create a `Condition` (`await`/`signal`/`signalAll`) — like `wait`/`notify` but you can have several per lock |

- **ReadWriteLock**: `rw.readLock()` and `rw.writeLock()` are two views of one lock. Great when reads vastly outnumber writes (caches, config). A thread holding the write lock can also take the read lock (downgrading); you **cannot** upgrade read → write (it deadlocks) (my addition).
- Why choose an explicit lock over `synchronized` (my addition, summarized): timeouts (`tryLock`), interruptible waiting, fairness option, multiple `Condition`s, lock/unlock in different methods, read/write split. Why *not*: more verbose and easy to forget `unlock()`. If you don't need those features, `synchronized` is simpler.
- `Condition.await()` must be called while holding the lock and, like `wait()`, inside a `while` loop re-checking the condition (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1. ReentrantLock with try/finally + reentrancy (hold count)
        Inventory inv = new Inventory();
        inv.restockAndReport(5);
        // hold count inside restock: 1
        // hold count inside report: 2
        System.out.println("after: held? " + inv.lock.isHeldByCurrentThread()); // after: held? false

        // 2. tryLock: give up instead of waiting forever
        ReentrantLock printer = new ReentrantLock();
        Thread asha = new Thread(() -> {
            printer.lock();
            try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            finally { printer.unlock(); }
        });
        asha.start();
        Thread.sleep(50);                                   // let Asha grab the printer first
        System.out.println("tryLock now: " + printer.tryLock()); // tryLock now: false
        boolean got = printer.tryLock(1, TimeUnit.SECONDS);  // waits until Asha releases (~250 ms)
        System.out.println("tryLock(1s): " + got);           // tryLock(1s): true
        if (got) printer.unlock();
        asha.join();

        // 3. ReadWriteLock: readers share, writers are exclusive
        PriceBoard board = new PriceBoard();
        List<Thread> ts = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            final int price = i * 10;
            ts.add(new Thread(() -> board.add(price)));
        }
        for (int i = 0; i < 3; i++) ts.add(new Thread(board::size));
        for (Thread t : ts) t.start();
        for (Thread t : ts) t.join();
        System.out.println("prices: " + board.size());       // prices: 3  (readers that ran earlier may have seen 0..3)

        // 4. Condition: consumer waits until producer signals
        Mailbox box = new Mailbox();
        Thread ravi = new Thread(() -> System.out.println("Ravi got: " + box.take()));
        ravi.start();
        Thread.sleep(50);
        box.put("hello");
        ravi.join();                                          // Ravi got: hello

        // 5. unlocking a lock you don't hold
        try {
            new ReentrantLock().unlock();
        } catch (IllegalMonitorStateException e) {
            System.out.println("unlock without lock -> IllegalMonitorStateException"); // unlock without lock -> IllegalMonitorStateException
        }
    }
}

class Inventory {
    final ReentrantLock lock = new ReentrantLock();
    private int stock;

    void restockAndReport(int n) {
        lock.lock();
        try {
            stock += n;
            System.out.println("hold count inside restock: " + lock.getHoldCount());
            report();                                  // re-acquires the same lock: no self-block
        } finally {
            lock.unlock();
        }
    }

    void report() {
        lock.lock();
        try {
            System.out.println("hold count inside report: " + lock.getHoldCount());
        } finally {
            lock.unlock();
        }
    }
}

class PriceBoard {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final List<Integer> prices = new ArrayList<>();

    void add(int p) {
        rw.writeLock().lock();
        try { prices.add(p); } finally { rw.writeLock().unlock(); }
    }

    int size() {
        rw.readLock().lock();                          // many threads may be here at once
        try { return prices.size(); } finally { rw.readLock().unlock(); }
    }
}

class Mailbox {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notEmpty = lock.newCondition();
    private String message;

    void put(String m) {
        lock.lock();
        try { message = m; notEmpty.signal(); } finally { lock.unlock(); }
    }

    String take() {
        lock.lock();
        try {
            while (message == null) notEmpty.awaitUninterruptibly(); // loop guards against spurious wakeups
            return message;
        } finally {
            lock.unlock();
        }
    }
}
```

## Common mistakes / gotchas
- `lock()` without `try/finally` → one exception leaves the lock held forever.
- Putting `lock.lock()` *inside* the `try` — if it throws, `finally` calls `unlock()` on a lock you don't hold → `IllegalMonitorStateException` hides the real error.
- Locking twice (reentrant) but unlocking once → other threads wait forever.
- Ignoring the `boolean` result of `tryLock()` and entering the critical section anyway (and then unlocking a lock you never got).
- Trying to upgrade a read lock to a write lock in `ReentrantReadWriteLock` → the thread deadlocks with itself.
- Mixing `synchronized` and a `Lock` for the same data — they don't know about each other.

## My doubts / to revisit
- [ ] How does `StampedLock`'s optimistic read work, and when is it worth the complexity?
- [ ] Does a `ReadWriteLock` starve writers when readers keep arriving? (fair vs non-fair mode)
