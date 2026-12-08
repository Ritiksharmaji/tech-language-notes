# Memory Leaks in Java

**Source:** https://www.geeksforgeeks.org/java/memory-leaks-in-java/
**Date studied:** 2026-12-08

## Key points
- In Java a **memory leak** = objects you **no longer need** are still **reachable** (strongly referenced), so the GC is not allowed to free them. The GC removes *unreachable* objects; it can't know an object is *useless*.
- Leaks are slow: memory grows over hours/days → more frequent GCs → longer pauses → lower throughput → finally `OutOfMemoryError: Java heap space` (or `GC overhead limit exceeded`).
- **Common causes**

| Cause | Why it leaks | Fix |
|---|---|---|
| **Static collections** (`static List/Map`) | live as long as the class (≈ whole app) | remove entries, or don't keep them static |
| **Unbounded caches** | grow forever, no eviction | size limit + eviction (LRU via `LinkedHashMap.removeEldestEntry`), expiry, or a cache library |
| **Listeners / callbacks** never unregistered | the publisher holds a reference to every subscriber | unregister in `close()`, or weak listeners |
| **`ThreadLocal`** in pooled threads | pool threads never die, so their values stay | `try { … } finally { threadLocal.remove(); }` |
| **Unclosed resources** (streams, sockets, JDBC connections) | native handles + buffers stay allocated; technically a *resource* leak | try-with-resources |
| **Wrong / missing `equals`/`hashCode` on map keys** | "same" key added again and again as new entries (my addition) | implement both, or use records |
| **Non-static inner classes / lambdas** holding the outer object (my addition) | hidden `this$0` reference keeps a big outer object alive | use `static` nested classes |
| **Mutable keys** in `HashMap`/`HashSet` (my addition) | key's hash changes → entry can't be found or removed | use immutable keys |
| **`String.intern()` / class loaders** in app servers (my addition) | redeploys leave old class loaders reachable → Metaspace grows | avoid static refs to app classes from shared libs |

- **Detection tools**: VisualVM, Eclipse MAT (Memory Analyzer), JDK Mission Control + Java Flight Recorder, JConsole, YourKit, `jcmd`.
  - Heap dump: `jcmd <pid> GC.heap_dump /tmp/app.hprof` → open in MAT → "Leak Suspects" / dominator tree shows what retains the most memory.
  - Automatic dump on crash: `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp`.
  - Quick histogram: `jcmd <pid> GC.class_histogram | head` (my addition).
  - Watch trend: `-Xlog:gc` — if the heap **after** each full GC keeps rising, you likely have a leak (my addition).
  - Reproduce faster with a small heap: `-Xmx32m`.
- **Prevention checklist**
  - Remove items from collections when done; prefer local scope over static.
  - Bound caches; consider `WeakHashMap` (entries vanish when the **key** is no longer strongly referenced).
  - Unregister listeners; call `ThreadLocal.remove()`.
  - try-with-resources for every `Closeable`.
  - `list.clear()` drops element references but keeps the backing array capacity; `ArrayList.trimToSize()` shrinks it.
- The article's demo of a leak allocates 1 MB arrays until OOM — only run that with a tiny heap. My example below *shows retention* safely without exhausting memory.

## Example
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;

public class Main {
    // ❌ Leak pattern: a static list that only grows
    static final List<byte[]> HISTORY = new ArrayList<>();

    public static void main(String[] args) {
        Runtime rt = Runtime.getRuntime();

        // 1. Static collection retains everything (20 x 100 KB = ~2 MB, safe)
        for (int i = 0; i < 20; i++) {
            HISTORY.add(new byte[100 * 1024]);
        }
        System.out.println("retained arrays: " + HISTORY.size());    // retained arrays: 20
        HISTORY.clear();                                              // fix: drop references when done
        System.out.println("after clear: " + HISTORY.size());        // after clear: 0

        // 2. Missing equals/hashCode → "duplicate" keys pile up
        Map<BadKey, String> bad = new HashMap<>();
        Map<GoodKey, String> good = new HashMap<>();
        for (int i = 0; i < 1000; i++) {
            bad.put(new BadKey("asha"), "session");
            good.put(new GoodKey("asha"), "session");
        }
        System.out.println("BadKey map size:  " + bad.size());       // BadKey map size:  1000
        System.out.println("GoodKey map size: " + good.size());      // GoodKey map size: 1

        // 3. Bounded LRU cache: never holds more than 3 entries
        Map<Integer, String> lru = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, String> eldest) {
                return size() > 3;
            }
        };
        for (int i = 1; i <= 10; i++) lru.put(i, "page" + i);
        System.out.println("LRU cache: " + lru.keySet());            // LRU cache: [8, 9, 10]

        // 4. WeakHashMap: entry can disappear once the key has no strong refs (GC timing varies)
        Map<Object, String> weak = new WeakHashMap<>();
        Object key = new Object();
        weak.put(key, "metadata");
        System.out.println("weak size while key alive: " + weak.size()); // weak size while key alive: 1
        key = null;
        System.gc();                                                   // only a hint
        System.out.println("weak size after gc: " + weak.size());      // weak size after gc: 1 or 0 — varies: the GC clears the key,
        // but the stale entry is only purged after the Reference Handler thread enqueues it (asynchronous)

        // 5. ThreadLocal: always remove() (matters for thread pools)
        ThreadLocal<StringBuilder> buffer = ThreadLocal.withInitial(StringBuilder::new);
        try {
            buffer.get().append("request-42");
            System.out.println("thread-local: " + buffer.get());       // thread-local: request-42
        } finally {
            buffer.remove();
        }
        System.out.println("after remove: '" + buffer.get() + "'");    // after remove: ''

        // 6. Listener registry: unregister when done
        EventBus bus = new EventBus();
        Runnable listener = () -> { };
        bus.register(listener);
        System.out.println("listeners: " + bus.count());               // listeners: 1
        bus.unregister(listener);
        System.out.println("listeners: " + bus.count());               // listeners: 0

        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
        System.out.println("used heap MB: " + usedMb);                 // e.g. used heap MB: 3 (varies)
    }
}

class BadKey {                       // no equals/hashCode → every instance is a new key
    final String id;
    BadKey(String id) { this.id = id; }
}

record GoodKey(String id) { }        // records generate equals/hashCode

class EventBus {
    private final List<Runnable> listeners = new ArrayList<>();
    void register(Runnable r)   { listeners.add(r); }
    void unregister(Runnable r) { listeners.remove(r); }
    int count()                 { return listeners.size(); }
}
```

## Common mistakes / gotchas
- Thinking "Java has GC, so it can't leak" — it can't leak *unreachable* memory, but it happily keeps *useless reachable* memory.
- `WeakHashMap` weakens the **keys**, not the values; if a value references its own key, the entry never goes away.
- Using string literals or boxed small integers as `WeakHashMap` keys — they're cached/interned, so they're always reachable.
- Fixing a leak by raising `-Xmx` only delays the crash.
- `ThreadLocal` without `remove()` in a web server thread pool → data from one request can leak into the next (also a security bug).
- `subList()` / `substring()` (old Java 6) views keeping huge parents alive — `substring` copies since 7u6, but `subList` is still a view.

## My doubts / to revisit
- [ ] Take a heap dump of a small leaking program and find the leak with MAT's dominator tree.
- [ ] Try JFR's "Old Object Sample" event (`jcmd <pid> JFR.start`) for leak detection without a full dump.
- [ ] How do class-loader leaks in Tomcat redeploys actually happen?
