# Types of Garbage Collectors — JavaScript vs Java

> Companion to [06-gc-types.md](../../geeksforgeeks-notes/09-memory-allocation/06-gc-types.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

This is where the two worlds really differ: **Java lets you pick a collector**, Node does not. V8 ships one collector design (project "Orinoco") and you can only tune its sizes. So most "Java collector" rows have no JS equivalent.

| | JavaScript (V8) | Java (HotSpot) |
|---|---|---|
| Choose a collector | ❌ always V8's own | ✅ `-XX:+UseSerialGC`, `UseParallelGC`, `UseG1GC`, `UseZGC`, `UseShenandoahGC`, `UseEpsilonGC` |
| Young generation | **Scavenger**: parallel semi-space copying | Eden + Survivors (Serial/Parallel/G1) |
| Old generation | **Mark-Compact**: concurrent + incremental marking, parallel compaction | depends on collector |
| Low-pause option | built in (concurrent marking on helper threads) | ZGC / Shenandoah (< 1 ms pauses) |
| No-op collector | ❌ | Epsilon (never frees) |
| Size knobs | `--max-old-space-size`, `--max-semi-space-size` | `-Xms`, `-Xmx`, `-XX:MaxGCPauseMillis`, … |
| GC log | `node --trace-gc` | `-Xlog:gc` |
| GC info from code | `PerformanceObserver` (`'gc'` entries) | `GarbageCollectorMXBean` |

## 1. Which collector am I running?

**JavaScript**
```js
// There is nothing to ask — every Node process uses V8's generational GC.
// You can only see the version of V8 that ships it:
console.log(typeof process.versions.v8); // string
console.log(process.versions.v8.length > 0); // true (e.g. 12.4.254.21-node.33 — varies)
```

**Java**
```java
import java.lang.management.*;

// Bean names reveal the collector: G1 → "G1 Young Generation", "G1 Old Generation" (+ "G1 Concurrent GC" in newer JDKs);
// Serial → "Copy", "MarkSweepCompact"; Parallel → "PS Scavenge", "PS MarkSweep"; ZGC → "ZGC Cycles", "ZGC Pauses".
List<String> gcs = ManagementFactory.getGarbageCollectorMXBeans().stream().
        map(GarbageCollectorMXBean::getName).toList();
System.out.println(!gcs.isEmpty());   // true (names vary with the collector and machine)
```

**What changed:** in Java the collector is a start-up decision you make (or the JVM makes for you based on CPUs/RAM). In Node it's not a choice at all.

## 2. Choosing and tuning at start-up

**JavaScript**
```js
// no-run
// Node: you only tune sizes
//   node --max-old-space-size=2048 server.js     // old generation limit in MB
//   node --max-semi-space-size=64 server.js      // bigger young gen → fewer scavenges (MB)
//   node --trace-gc server.js                    // one line per GC
//   node --expose-gc test.js                     // allow global.gc() in tests
```

**Java**
```java
// no-run
// Java: pick a collector, then tune it
//   java -XX:+UseSerialGC   -Xmx256m App.java          // tiny containers, 1 CPU
//   java -XX:+UseParallelGC -Xmx4g   App.java          // batch jobs, max throughput
//   java -XX:+UseG1GC -XX:MaxGCPauseMillis=200 App.java // default since Java 9
//   java -XX:+UseZGC -Xmx16g App.java                  // huge heaps, sub-ms pauses
//   java -Xlog:gc App.java                             // one line per GC
//   java -XX:+UseConcMarkSweepGC …                     // CMS: removed in Java 14 — ignored with a warning on 17
```

**What changed:** Node's two useful flags (`--max-old-space-size`, `--max-semi-space-size`) roughly match `-Xmx` and the young-gen size. Everything about *which algorithm* is Java-only.

## 3. Young and old generations

**JavaScript**
```js
import v8 from "node:v8";

const spaces = Object.fromEntries(
  v8.getHeapSpaceStatistics().map((s) => [s.space_name, s.space_size])
);
console.log("new_space" in spaces); // true — young objects (Scavenger)
console.log("old_space" in spaces); // true — survivors get promoted here (Mark-Compact)
console.log(spaces.old_space > 0);  // true (sizes vary)
```

**Java**
```java
import java.lang.management.*;

List<String> pools = ManagementFactory.getMemoryPoolMXBeans().stream().
        map(MemoryPoolMXBean::getName).toList();
System.out.println(pools.stream().anyMatch(n -> n.contains("Eden")));     // true with G1/Serial/Parallel
System.out.println(pools.stream().anyMatch(n -> n.contains("Old Gen") || n.contains("Tenured"))); // true with G1/Serial/Parallel
// (ZGC before Java 21 had no generations, so these would print false there)
```

**What changed:** the same generational idea ("most objects die young") — V8 calls them new/old *space*, HotSpot calls them Eden/Survivor/Old *gen*.

## 4. Watching collections happen

**JavaScript**
```js
import { PerformanceObserver } from "node:perf_hooks";

let count = 0;
const obs = new PerformanceObserver((list) => { count += list.getEntries().length; });
obs.observe({ entryTypes: ["gc"] });

// Make lots of short-lived garbage → triggers scavenges
for (let i = 0; i < 200_000; i++) ({ i, tag: "tmp" + i });

setTimeout(() => {
  obs.disconnect();
  console.log("gc events seen:", count); // varies, e.g. 3 — can even be 0
}, 50);
```

**Java**
```java
import java.lang.management.*;

for (int i = 0; i < 200_000; i++) { String tmp = "tmp" + i; } // short-lived garbage

long collections = 0, millis = 0;
for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans()) {
    collections += gc.getCollectionCount();   // since JVM start
    millis += gc.getCollectionTime();
}
System.out.println(collections >= 0 && millis >= 0); // true (the numbers themselves vary)
```

**What changed:** Node pushes GC events to you as performance entries; Java exposes running totals you poll. For real diagnosis both lean on logs (`--trace-gc` / `-Xlog:gc`).

## 5. Pauses vs throughput

**JavaScript**
```js
// V8 stops the main thread briefly for each scavenge; old-gen marking runs mostly
// concurrently on helper threads. You feel GC as small hiccups in the event loop.
import { monitorEventLoopDelay } from "node:perf_hooks";

const h = monitorEventLoopDelay({ resolution: 10 });
h.enable();
const junk = [];
for (let i = 0; i < 100_000; i++) junk.push({ i });
setTimeout(() => {
  h.disable();
  console.log(h.max >= 0); // true — max event-loop delay in ns (varies; GC pauses show up here)
}, 50);
```

**Java**
```java
// no-run
// Java: the collector decides the trade-off
//   Serial / Parallel  → stop-the-world, best throughput, longer pauses
//   G1                 → pause-time goal (-XX:MaxGCPauseMillis), balanced
//   ZGC / Shenandoah   → mostly concurrent, pauses < 1 ms, some throughput cost
//   Epsilon            → no pauses ever… until OutOfMemoryError
```

**What changed:** Java hands you the throughput/latency/footprint trade-off as a collector choice. V8 has one fixed balance tuned for interactive apps (short pauses), and you can only make the heap bigger or smaller.

## Summary

| Topic | JavaScript (V8) | Java (HotSpot) |
|---|---|---|
| Collectors to choose from | one, built in | Serial, Parallel, G1 (default), ZGC, Shenandoah, Epsilon |
| Young gen | Scavenger (semi-space copy) | Eden + Survivors |
| Old gen | Mark-Compact, concurrent marking | collector-specific |
| Removed / legacy | — | CMS (gone since Java 14) |
| Main size flag | `--max-old-space-size` | `-Xmx` |
| GC logging | `--trace-gc` | `-Xlog:gc` |
| From code | `PerformanceObserver('gc')` | `GarbageCollectorMXBean` |
| Pause tuning | ❌ | `-XX:MaxGCPauseMillis`, choose ZGC |
