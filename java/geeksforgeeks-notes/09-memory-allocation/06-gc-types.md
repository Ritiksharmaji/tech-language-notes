# Types of JVM Garbage Collectors in Java

**Source:** https://www.geeksforgeeks.org/java/types-of-jvm-garbage-collectors-in-java-with-implementation-details/
**Date studied:** 2026-12-08

## Key points
- Every collector balances three things: **throughput** (% time running your code), **latency / pause time** (how long app threads are stopped), and **footprint** (extra memory). You can't max all three.
- **Stop-the-world (STW)** = all application threads pause while the GC works. **Concurrent** = GC works while the app keeps running.
- The collector is picked at JVM start with a flag; you can't switch at runtime.
- HotSpot collectors:

| Collector | Flag | How it works | Best for | Status |
|---|---|---|---|---|
| **Serial** | `-XX:+UseSerialGC` | one GC thread, STW, generational | small heaps, 1 CPU, containers with little memory, client apps | still default on "non-server-class" machines (<2 CPUs or <1792 MB) (my addition) |
| **Parallel** (throughput) | `-XX:+UseParallelGC` | many GC threads, STW | batch jobs where total throughput matters more than pauses | default up to **Java 8** |
| **G1** (Garbage-First) | `-XX:+UseG1GC` | heap split into equal **regions**; collects the regions with most garbage first; concurrent marking + STW evacuation; pause goal | general purpose, heaps from a few GB to tens of GB | **default since Java 9** |
| **ZGC** | `-XX:+UseZGC` | mostly concurrent, coloured pointers + load barriers, pauses < 1 ms regardless of heap size | huge heaps (up to 16 TB), latency-sensitive | experimental in 11, production in **15**; generational mode in 21 (`-XX:+ZGenerational`), only mode from 23/24 |
| **Shenandoah** | `-XX:+UseShenandoahGC` | concurrent compaction (Brooks pointers / load barriers), low pauses | latency-sensitive | experimental in 12, production in **15**; not in every JDK build (e.g. Oracle JDK lacks it) |
| **Epsilon** | `-XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC` | **no-op**: allocates, never frees → OOM when heap is full | benchmarks, very short-lived jobs, testing GC overhead | Java 11+ |
| **CMS** | `-XX:+UseConcMarkSweepGC` | concurrent mark-sweep, no compaction → fragmentation | — | deprecated Java 9, **removed Java 14** — the flag fails on Java 17 |

- The article still lists CMS as a "type" — treat it as history only. On Java 17 `java -XX:+UseConcMarkSweepGC` prints a warning that the option is ignored and falls back to the default collector (my addition).
- **Tuning flags**:

| Flag | Meaning |
|---|---|
| `-Xms<size>` / `-Xmx<size>` | initial / max heap (setting them equal avoids resize pauses) |
| `-XX:MaxGCPauseMillis=<ms>` | pause-time **goal** (G1, Parallel) — not a guarantee |
| `-XX:ParallelGCThreads=<n>` | number of STW worker threads |
| `-XX:ConcGCThreads=<n>` | number of concurrent worker threads |
| `-XX:G1HeapRegionSize=<size>` | G1 region size (1–32 MB, power of 2) |
| `-XX:MaxMetaspaceSize=<size>` | cap class metadata |
| `-XX:+HeapDumpOnOutOfMemoryError`, `-XX:HeapDumpPath=<path>` | heap dump on OOM |
| `-Xlog:gc` / `-Xlog:gc*` | basic / detailed GC logs (unified logging, Java 9+) |
| `-XX:+UseContainerSupport` | respect container CPU/memory limits (on by default since 10) |
| `-XX:MaxRAMPercentage=75` | size heap as % of container RAM (my addition) |

- Old Java 8 logging flags `-XX:+PrintGCDetails -XX:+PrintGCTimeStamps -Xloggc:file` are replaced by `-Xlog:gc*:file=gc.log` (my addition).
- How to choose (my addition): start with the default (G1). If pauses are the problem and heap is large → try ZGC. If you only care about batch throughput → Parallel. Tiny containers → Serial. Always measure with GC logs before tuning.
- Check which collector you're on: `java -XX:+PrintCommandLineFlags -version`, or `jcmd <pid> VM.flags`, or the GC MXBean names (see example).

## Example
```java
import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<GarbageCollectorMXBean> gcs = ManagementFactory.getGarbageCollectorMXBeans();

        // MXBean names tell you which collector the JVM picked
        System.out.println("collector: " + detect(gcs));
        // collector: G1                     (default on a normal multi-core machine, Java 9+)
        // run with -XX:+UseSerialGC   → collector: Serial
        // run with -XX:+UseParallelGC → collector: Parallel
        // run with -XX:+UseZGC        → collector: ZGC

        for (GarbageCollectorMXBean gc : gcs) {
            System.out.println("  bean: " + gc.getName());
            // e.g.   bean: G1 Young Generation
            //        bean: G1 Old Generation      (exact list varies by collector/JDK)
        }

        long before = totalCollections(gcs);

        // Create lots of short-lived garbage (~100 MB total, in 1 KB pieces).
        // Each piece dies immediately → cheap minor/young collections.
        long checksum = 0;
        for (int i = 0; i < 100_000; i++) {
            byte[] tmp = new byte[1024];
            tmp[i % 1024] = 1;
            checksum += tmp.length;
        }
        System.out.println("allocated bytes: " + checksum);          // allocated bytes: 102400000

        long after = totalCollections(gcs);
        // How many GCs ran depends on heap size (-Xmx) and collector → varies (often 0–10)
        System.out.println("collections during loop: " + (after - before));
        System.out.println("count never goes down: " + (after >= before)); // count never goes down: true

        System.out.println("max heap MB: " + Runtime.getRuntime().maxMemory() / (1024 * 1024)); // varies with -Xmx
    }

    static String detect(List<GarbageCollectorMXBean> gcs) {
        String names = String.join(",", gcs.stream().map(GarbageCollectorMXBean::getName).toList());
        if (names.contains("G1")) return "G1";
        if (names.contains("ZGC")) return "ZGC";
        if (names.contains("Shenandoah")) return "Shenandoah";
        if (names.contains("PS ")) return "Parallel";           // "PS Scavenge", "PS MarkSweep"
        if (names.contains("Copy") || names.contains("MarkSweepCompact")) return "Serial";
        if (names.contains("Epsilon")) return "Epsilon";
        return "unknown";
    }

    static long totalCollections(List<GarbageCollectorMXBean> gcs) {
        long sum = 0;
        for (GarbageCollectorMXBean gc : gcs) {
            sum += Math.max(0, gc.getCollectionCount());   // -1 means "not available"
        }
        return sum;
    }
}
```

## Common mistakes / gotchas
- Copying old tuning guides that use CMS flags or `-XX:+UseParNewGC` — removed; the JVM will warn or refuse to start.
- Treating `-XX:MaxGCPauseMillis` as a hard limit — it's a goal; setting it too low causes more frequent GCs and lower throughput.
- Picking ZGC/Shenandoah for a tiny heap: concurrent collectors use extra CPU and memory; G1/Serial may be better.
- Forgetting that a JVM in a 1-CPU container silently uses **Serial**, not G1.
- Epsilon really never frees memory — only for experiments.
- Tuning without measuring: always enable `-Xlog:gc*` (cheap) and look at pause times first.

## My doubts / to revisit
- [ ] Run the example with each collector flag and note the MXBean names.
- [ ] Learn to read a G1 log line: `Pause Young (Normal) (G1 Evacuation Pause) 24M->3M(256M) 2.1ms`.
- [ ] Generational ZGC in Java 21 — how much does it improve throughput vs non-generational?
