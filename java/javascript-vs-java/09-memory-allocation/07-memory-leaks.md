# Memory Leaks — JavaScript vs Java

> Companion to [07-memory-leaks.md](../../geeksforgeeks-notes/09-memory-allocation/07-memory-leaks.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

A leak in a GC language means the same thing in both: **objects you no longer need are still reachable**, so the collector must keep them. The usual suspects line up almost one-to-one.

| Cause | JavaScript (Node) | Java |
|---|---|---|
| Long-lived collection | module-level `Map` / array | `static` `List` / `Map` |
| Unbounded cache | `Map` that only grows | `HashMap` that only grows |
| Bounded LRU cache | `Map` + delete oldest key (insertion order) | `LinkedHashMap.removeEldestEntry` |
| Forgotten listeners | `emitter.on(...)` never `off` | `addListener` never removed |
| Forgotten scheduled work | `setInterval` never cleared | `ScheduledExecutorService` task never cancelled |
| Per-thread state | `AsyncLocalStorage` (rarely leaks) | `ThreadLocal` in pooled threads → `remove()` |
| Weak-keyed side table | `WeakMap` | `WeakHashMap` |
| Out of memory | process dies: `JavaScript heap out of memory` | `OutOfMemoryError: Java heap space` |
| Heap snapshot | `v8.writeHeapSnapshot()`, Chrome DevTools | `jcmd <pid> GC.heap_dump`, Eclipse MAT |

## 1. Long-lived collections

**JavaScript**
```js
const requestLog = [];          // module-level: lives as long as the process

function handle(req) {
  requestLog.push({ ...req, body: "x".repeat(100) }); // never removed → grows forever
  return "ok";
}

for (let i = 0; i < 5000; i++) handle({ id: i });
console.log(requestLog.length); // 5000 — every request is still reachable

requestLog.length = 0;          // fix: drop what you don't need (or don't keep it at all)
console.log(requestLog.length); // 0
```

**Java**
```java
class Server {
    static final List<String> REQUEST_LOG = new ArrayList<>();   // static: lives as long as the class
    static String handle(int id) {
        REQUEST_LOG.add("req-" + id + "x".repeat(100));         // never removed
        return "ok";
    }
}

for (int i = 0; i < 5000; i++) Server.handle(i);
System.out.println(Server.REQUEST_LOG.size()); // 5000

Server.REQUEST_LOG.clear();                    // fix (clear() keeps capacity; trimToSize() shrinks it)
System.out.println(Server.REQUEST_LOG.size()); // 0
```

**What changed:** a module-level variable in JS plays the role of a `static` field in Java — both are GC roots for the whole run.

## 2. Bounded (LRU) cache instead of an unbounded one

**JavaScript**
```js
class LruCache {
  constructor(max) { this.max = max; this.map = new Map(); }
  get(k) {
    if (!this.map.has(k)) return undefined;
    const v = this.map.get(k);
    this.map.delete(k); this.map.set(k, v);   // move to "newest"
    return v;
  }
  set(k, v) {
    this.map.delete(k);
    this.map.set(k, v);
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value); // evict oldest
  }
}

const cache = new LruCache(2);
cache.set("asha", 1); cache.set("ravi", 2);
cache.get("asha");               // touch asha
cache.set("meera", 3);           // evicts ravi
console.log([...cache.map.keys()]); // [ 'asha', 'meera' ]
```

**Java**
```java
class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int max;
    LruCache(int max) { super(16, 0.75f, true); this.max = max; }  // true = access order
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > max;                                         // evict oldest
    }
}

LruCache<String, Integer> cache = new LruCache<>(2);
cache.put("asha", 1); cache.put("ravi", 2);
cache.get("asha");               // touch asha
cache.put("meera", 3);           // evicts ravi
System.out.println(cache.keySet()); // [asha, meera]
```

**What changed:** JS `Map` remembers insertion order, so you build LRU by delete + re-insert. Java's `LinkedHashMap` has an access-order mode and an eviction hook built in.

## 3. Listeners that are never removed

**JavaScript**
```js
import { EventEmitter } from "node:events";

const bus = new EventEmitter();
function subscribe() {
  const bigState = new Array(10_000).fill("data");  // captured by the closure below
  const onPrice = () => bigState.length;
  bus.on("price", onPrice);
  return () => bus.off("price", onPrice);          // give callers a way to unsubscribe
}

const unsubs = [];
for (let i = 0; i < 5; i++) unsubs.push(subscribe());
console.log(bus.listenerCount("price")); // 5 — each one keeps its bigState alive

unsubs.forEach((off) => off());
console.log(bus.listenerCount("price")); // 0 — now collectable
// (Node prints a MaxListenersExceededWarning once an event has > 10 listeners — a leak hint.)
```

**Java**
```java
class Bus {
    private final List<Runnable> listeners = new ArrayList<>();
    void on(Runnable r)  { listeners.add(r); }
    void off(Runnable r) { listeners.remove(r); }
    int count()          { return listeners.size(); }
}

Bus bus = new Bus();
List<Runnable> subs = new ArrayList<>();
for (int i = 0; i < 5; i++) {
    String[] bigState = new String[10_000];          // captured by the lambda
    Runnable onPrice = () -> System.out.print(bigState.length);
    bus.on(onPrice);
    subs.add(onPrice);
}
System.out.println(bus.count()); // 5

subs.forEach(bus::off);
System.out.println(bus.count()); // 0
```

**What changed:** same bug, same fix — the publisher holds every subscriber, and every subscriber holds whatever its closure/lambda captured. Node at least warns you past 10 listeners.

## 4. Scheduled work that is never stopped

**JavaScript**
```js
let ticks = 0;
const history = [];

const id = setInterval(() => {
  ticks++;
  history.push(new Array(1000).fill(ticks)); // the timer keeps this closure (and history) alive
  if (ticks === 3) {
    clearInterval(id);                        // fix: always clear — it also lets the process exit
    console.log("stopped after", ticks, "ticks, history", history.length);
  }
}, 5);
// stopped after 3 ticks, history 3
```

**Java**
```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

ScheduledExecutorService pool = Executors.newSingleThreadScheduledExecutor();
List<int[]> history = Collections.synchronizedList(new ArrayList<>());
AtomicInteger ticks = new AtomicInteger();
CountDownLatch three = new CountDownLatch(3);

ScheduledFuture<?> task = pool.scheduleAtFixedRate(() -> {
    history.add(new int[1000]);           // the task keeps history alive while scheduled
    ticks.incrementAndGet();
    three.countDown();
}, 0, 5, TimeUnit.MILLISECONDS);

three.await();
task.cancel(false);                        // fix: cancel the task…
pool.shutdown();                           // …and shut the pool down (its thread is a GC root)
pool.awaitTermination(1, TimeUnit.SECONDS);
System.out.println(ticks.get() >= 3);      // true (exact count can vary by one or two)
```

**What changed:** an uncleared `setInterval` is Node's version of a forgotten scheduled task — the timer (or pool thread) is a root, and everything its callback captures stays alive. A live timer also stops a Node process from exiting.

## 5. Finding a leak: heap snapshots / heap dumps

**JavaScript**
```js
import v8 from "node:v8";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Writes a .heapsnapshot you can open in Chrome DevTools → Memory tab.
const file = v8.writeHeapSnapshot(path.join(os.tmpdir(), `leak-${process.pid}.heapsnapshot`));
console.log(fs.statSync(file).size > 0); // true
fs.unlinkSync(file);

// Other options (not run here):
//   node --inspect app.js                      → attach DevTools, take snapshots, compare them
//   node --heapsnapshot-near-heap-limit=2 app.js → auto snapshot before running out of memory
//   node --max-old-space-size=64 app.js         → small heap to reproduce faster
```

**Java**
```java
import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;

// Writes an .hprof file you can open in Eclipse MAT / VisualVM.
Path file = Path.of(System.getProperty("java.io.tmpdir"), "leak-" + ProcessHandle.current().pid() + ".hprof");
HotSpotDiagnosticMXBean diag = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
diag.dumpHeap(file.toString(), true);     // true = only live objects
System.out.println(Files.size(file) > 0); // true
Files.delete(file);

// Other options (not run here):
//   jcmd <pid> GC.heap_dump /tmp/app.hprof
//   java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp App.java
//   java -Xmx32m App.java                    → small heap to reproduce faster
```

**What changed:** the workflow is the same — take two snapshots, compare, look at what *retains* the most. Node's tool is Chrome DevTools; Java's is Eclipse MAT or VisualVM.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Definition | unneeded but reachable | unneeded but reachable |
| Global holders | module-level variables | `static` fields |
| Bounded cache | `Map` + manual eviction | `LinkedHashMap.removeEldestEntry` |
| Listeners | `emitter.off` (warning past 10) | remove from the list |
| Timers / scheduled tasks | `clearInterval` | `future.cancel()` + `shutdown()` |
| Weak side tables | `WeakMap` | `WeakHashMap` |
| Snapshot from code | `v8.writeHeapSnapshot()` | `HotSpotDiagnosticMXBean.dumpHeap()` |
| Viewer | Chrome DevTools | Eclipse MAT / VisualVM |
| Dump on OOM | `--heapsnapshot-near-heap-limit` | `-XX:+HeapDumpOnOutOfMemoryError` |
