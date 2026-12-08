# Queue Interface in Java

**Source:** https://www.geeksforgeeks.org/java/queue-interface-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.Queue<E>` extends `Collection<E>`: holds elements **waiting to be processed**. Usually **FIFO** (first in, first out), but `PriorityQueue` orders by priority. No index access.
- Interface → create via an implementation: `Queue<String> q = new ArrayDeque<>();`.
- **Two method families** — one throws, one returns a special value:

| Operation | Throws exception | Returns special value |
|---|---|---|
| Insert at tail | `add(e)` → `IllegalStateException` if full | `offer(e)` → `false` if full |
| Remove head | `remove()` → `NoSuchElementException` if empty | `poll()` → `null` if empty |
| Look at head | `element()` → `NoSuchElementException` if empty | `peek()` → `null` if empty |

- `remove(Object o)` (from `Collection`) removes a matching element **anywhere**, not just the head.
- Implementations:

| Class | Ordering | `null` | Thread-safe | Notes |
|---|---|---|---|---|
| `ArrayDeque` | FIFO (or LIFO as a stack) | ❌ | no | **best general queue/stack** |
| `LinkedList` | FIFO | ✅ | no | also a `List`; more memory |
| `PriorityQueue` | smallest first (natural / `Comparator`) — a **binary heap** | ❌ | no | `offer`/`poll` O(log n), `peek` O(1) |
| `ConcurrentLinkedQueue` | FIFO | ❌ | ✅ non-blocking | |
| `ArrayBlockingQueue`, `LinkedBlockingQueue` | FIFO | ❌ | ✅ blocking `put`/`take` | producer–consumer (my addition) |
| `PriorityBlockingQueue`, `DelayQueue` | priority / delay | ❌ | ✅ | (my addition) |

- **`Deque`** (double-ended queue) extends `Queue`: `offerFirst/Last`, `pollFirst/Last`, `peekFirst/Last`, `push`/`pop` (stack). In Java 21 it also extends `SequencedCollection`.
- Use `ArrayDeque` instead of the legacy `Stack` class for LIFO: `push`, `pop`, `peek` (my addition).
- **PriorityQueue iteration order is not sorted** — only the **head** is guaranteed to be the smallest. To get sorted output, keep calling `poll()`.
- Max-heap: `new PriorityQueue<>(Comparator.reverseOrder())` (my addition).
- Bounded `BlockingQueue` methods (my addition): `put` blocks when full, `take` blocks when empty, `offer(e, timeout, unit)` / `poll(timeout, unit)` wait with a timeout.

## Example
```java
import java.util.ArrayDeque;
import java.util.Comparator;
import java.util.Deque;
import java.util.NoSuchElementException;
import java.util.PriorityQueue;
import java.util.Queue;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        // FIFO queue
        Queue<String> tickets = new ArrayDeque<>();
        tickets.offer("Asha");
        tickets.offer("Ravi");
        tickets.add("Meena");
        System.out.println(tickets);               // [Asha, Ravi, Meena]
        System.out.println(tickets.peek());        // Asha   (not removed)
        System.out.println(tickets.poll());        // Asha   (removed)
        System.out.println(tickets);               // [Ravi, Meena]

        // Special value vs exception on an empty queue
        Queue<String> empty = new ArrayDeque<>();
        System.out.println(empty.poll());          // null
        System.out.println(empty.peek());          // null
        try {
            empty.remove();
        } catch (NoSuchElementException e) {
            System.out.println("remove() on empty throws"); // remove() on empty throws
        }

        // remove(Object) removes from anywhere
        tickets.remove("Meena");
        System.out.println(tickets);               // [Ravi]

        // PriorityQueue: head is always the smallest
        PriorityQueue<Integer> pq = new PriorityQueue<>(java.util.List.of(40, 10, 30, 20, 5));
        System.out.println(pq.peek());             // 5
        StringBuilder sorted = new StringBuilder();
        while (!pq.isEmpty()) sorted.append(pq.poll()).append(' ');
        System.out.println(sorted.toString().trim()); // 5 10 20 30 40

        // Max-heap with a comparator; custom objects by priority
        Queue<Task> jobs = new PriorityQueue<>(Comparator.comparingInt(Task::priority).reversed());
        jobs.offer(new Task("email", 1));
        jobs.offer(new Task("deploy", 5));
        jobs.offer(new Task("backup", 3));
        System.out.println(jobs.poll().name());    // deploy
        System.out.println(jobs.poll().name());    // backup

        // Deque as a stack (LIFO) — replaces java.util.Stack
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : "abc".toCharArray()) stack.push(c);
        StringBuilder rev = new StringBuilder();
        while (!stack.isEmpty()) rev.append(stack.pop());
        System.out.println(rev);                   // cba

        // Deque at both ends
        Deque<Integer> dq = new ArrayDeque<>();
        dq.offerLast(2); dq.offerFirst(1); dq.offerLast(3);
        System.out.println(dq + " first=" + dq.peekFirst() + " last=" + dq.peekLast()); // [1, 2, 3] first=1 last=3

        // ArrayDeque rejects null
        try {
            dq.offer(null);
        } catch (NullPointerException e) {
            System.out.println("ArrayDeque rejects null"); // ArrayDeque rejects null
        }

        // Bounded blocking queue: offer() returns false when full; producer/consumer threads
        BlockingQueue<Integer> buffer = new ArrayBlockingQueue<>(2);
        System.out.println(buffer.offer(1) + " " + buffer.offer(2) + " " + buffer.offer(3)); // true true false
        buffer.clear();

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) buffer.put(i);   // blocks while full
                buffer.put(-1);                               // "poison pill" = stop signal
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        producer.start();
        int total = 0;
        while (true) {
            Integer v = buffer.poll(2, TimeUnit.SECONDS);     // timeout so we can never hang
            if (v == null || v == -1) break;
            total += v;
        }
        producer.join();
        System.out.println("consumed total = " + total);      // consumed total = 15
    }
}

record Task(String name, int priority) { }
```

## Common mistakes / gotchas
- Printing a `PriorityQueue` (or iterating it) and expecting sorted order — it shows the internal heap array.
- Using `add`/`remove`/`element` when `offer`/`poll`/`peek` would avoid exceptions (or vice versa when an empty queue is a real bug).
- Using `null` as a "no element" marker — `poll()` already returns `null` for empty, so most queues forbid `null` elements.
- Using `Stack` / `Vector` — legacy and synchronized; `ArrayDeque` is faster.
- Mutating an object's priority field while it's inside a `PriorityQueue` — the heap isn't re-ordered; remove and re-insert instead.
- `BlockingQueue.take()` without a timeout or stop signal → a consumer thread that never ends.

## My doubts / to revisit
- [ ] Implement a min-heap by hand to understand `PriorityQueue` sift-up / sift-down.
- [ ] Compare `LinkedBlockingQueue` vs `ArrayBlockingQueue` throughput.
- [ ] Look at `DelayQueue` for scheduled retries.
