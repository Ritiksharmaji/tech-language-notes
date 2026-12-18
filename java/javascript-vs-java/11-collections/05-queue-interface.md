# Queue Interface — JavaScript vs Java

> Companion to [05-queue-interface.md](../../geeksforgeeks-notes/11-collections/05-queue-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Queue type | none — use an array | `Queue<E>` / `Deque<E>` interfaces → `ArrayDeque`, `LinkedList` |
| Enqueue / dequeue | `push` / `shift` (`shift` is O(n)) | `offer` / `poll` (O(1)) |
| Empty queue | `shift()` → `undefined` | `poll()` → `null`, `remove()` → exception |
| Stack | array `push` / `pop` | `ArrayDeque` `push` / `pop` (not the legacy `Stack`) |
| Priority queue | not built in | `PriorityQueue` (binary heap) |
| Blocking producer–consumer | Promise-based queue (single thread) | `BlockingQueue` with `put` / `take` across threads |

## 1. A FIFO queue

**JavaScript**
```js
const q = [];
q.push("Asha"); q.push("Ravi"); q.push("Meera");
console.log(q.shift());   // Asha
console.log(q[0]);        // Ravi — peek
console.log(q.length);    // 2
```

**Java**
```java
Queue<String> q = new ArrayDeque<>();
q.offer("Asha"); q.offer("Ravi"); q.offer("Meera");
System.out.println(q.poll());   // Asha
System.out.println(q.peek());   // Ravi
System.out.println(q.size());   // 2
```

**What changed:** Java has a real queue type whose `poll` is O(1); JS reuses arrays, and `shift` moves every remaining element.

## 2. Two ways to handle an empty queue

**JavaScript**
```js
const q = [];
console.log(q.shift());   // undefined
console.log(q[0]);        // undefined
```

**Java**
```java
Queue<String> q = new ArrayDeque<>();
System.out.println(q.poll());   // null   — "special value" family
System.out.println(q.peek());   // null
try {
    q.remove();                 // "throws" family
} catch (NoSuchElementException e) {
    System.out.println("NoSuchElementException");
}
try {
    q.offer(null);              // ArrayDeque forbids null — null means "empty"
} catch (NullPointerException e) {
    System.out.println("no nulls allowed");
}
```

**What changed:** Java gives two method families (`offer/poll/peek` return a value, `add/remove/element` throw) so you choose whether "empty" is normal or a bug.

## 3. A stack

**JavaScript**
```js
const stack = [];
stack.push(1); stack.push(2); stack.push(3);
console.log(stack.pop(), stack.at(-1)); // 3 2
```

**Java**
```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); stack.push(2); stack.push(3);
System.out.println(stack.pop() + " " + stack.peek()); // 3 2
System.out.println(stack);                            // [2, 1] — top first
```

**What changed:** same idea, but in Java the stack lives in a `Deque`; the old `Stack` class is legacy. Note the printed order shows the **top first**.

## 4. Priority queue

**JavaScript**
```js
// No priority queue. Small inputs: sort each time. Large inputs: write a heap.
const tasks = [];
const add = (t) => { tasks.push(t); tasks.sort((a, b) => a.pri - b.pri); };
add({ name: "email", pri: 3 });
add({ name: "fix bug", pri: 1 });
add({ name: "lunch", pri: 2 });
console.log(tasks.shift().name); // fix bug
```

**Java**
```java
record Task(String name, int pri) {}

PriorityQueue<Task> tasks = new PriorityQueue<>(Comparator.comparingInt(Task::pri));
tasks.offer(new Task("email", 3));
tasks.offer(new Task("fix bug", 1));
tasks.offer(new Task("lunch", 2));
System.out.println(tasks.poll().name());   // fix bug
System.out.println(tasks.poll().name());   // lunch

PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
maxHeap.addAll(List.of(4, 9, 1));
System.out.println(maxHeap.poll());        // 9
```

**What changed:** Java ships a heap with O(log n) `offer`/`poll`. Only the **head** is guaranteed smallest — printing or iterating the queue does not show sorted order.

## 5. Producer–consumer

JS has one thread per event loop, so there is no blocking `take()`. The closest thing is an **async** queue where the consumer `await`s a Promise.

**JavaScript**
```js
class AsyncQueue {
  items = []; waiters = [];
  put(x) { const w = this.waiters.shift(); w ? w(x) : this.items.push(x); }
  take() { return this.items.length ? Promise.resolve(this.items.shift())
                                    : new Promise(r => this.waiters.push(r)); }
}
const q = new AsyncQueue();
setTimeout(() => { q.put("job-1"); q.put("job-2"); }, 10);
console.log(await q.take()); // job-1 (waits without blocking the thread)
console.log(await q.take()); // job-2
```

**Java**
```java
BlockingQueue<String> q = new ArrayBlockingQueue<>(2);
Thread producer = new Thread(() -> {
    try {
        q.put("job-1");
        q.put("job-2");
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
producer.start();
System.out.println(q.take());   // job-1 — this thread really blocks until there's an item
System.out.println(q.take());   // job-2
producer.join();
```

**What changed:** Java threads block for real (`put` waits when full, `take` when empty); JS suspends an `async` function instead and the thread stays free.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| FIFO queue | array `push` / `shift` | `ArrayDeque` `offer` / `poll` |
| Peek | `q[0]` | `peek()` |
| Empty result | `undefined` | `null` (`poll`) or exception (`remove`) |
| Stack | `push` / `pop` | `ArrayDeque` `push` / `pop` |
| Priority | sort or hand-written heap | `PriorityQueue` (+ `Comparator`) |
| Max-heap | reverse comparator in your heap | `new PriorityQueue<>(Comparator.reverseOrder())` |
| Waiting consumer | `await` a Promise | `BlockingQueue.take()` |
