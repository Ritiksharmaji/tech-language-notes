# Garbage Collection — JavaScript vs Java

> Companion to [05-garbage-collection.md](../../geeksforgeeks-notes/09-memory-allocation/05-garbage-collection.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

Both use **tracing** GCs: start from roots, mark what's reachable, free the rest. Neither uses reference counting, so cycles are collected in both. The APIs for "cooperating" with the GC are surprisingly parallel.

| | JavaScript (V8) | Java (JVM) |
|---|---|---|
| Algorithm idea | tracing, generational (Scavenger + Mark-Compact) | tracing, generational (G1 by default) |
| GC roots | globals, the current call stack, closures in use, handles held by Node | stack frames, static fields, live threads, JNI refs |
| Cycles | collected | collected (island of isolation) |
| Ask for a GC | `global.gc()` — only exists with `node --expose-gc` | `System.gc()` — always exists, only a hint |
| Finaliser | `FinalizationRegistry` (no guarantee it runs) | `finalize()` deprecated → `Cleaner` |
| Deterministic cleanup | `try { } finally { }` | try-with-resources + `AutoCloseable` |
| Weak reference | `WeakRef` | `WeakReference` |
| Weak-keyed map | `WeakMap` / `WeakSet` (not iterable) | `WeakHashMap` (iterable, has `size()`) |
| Soft reference (drop on low memory) | ❌ none | `SoftReference` |

## 1. Making an object eligible for collection

**JavaScript**
```js
let a = { name: "Asha" };
a = null;                     // 1) set to null → old object unreachable

let b = { name: "Ravi" };
b = { name: "Meera" };        // 2) reassign → the "Ravi" object is unreachable

function work() {
  const temp = { big: new Array(1000).fill(0) }; // 3) local that never escapes
  return temp.big.length;
}
console.log(work());          // 1000 — after return, `temp` is unreachable

console.log(a, b.name);       // null Meera
```

**Java**
```java
class Emp { String name; Emp(String n) { name = n; } }

Emp a = new Emp("Asha");
a = null;                          // 1) null

Emp b = new Emp("Ravi");
b = new Emp("Meera");              // 2) reassign

int work() {
    Emp temp = new Emp("Temp");    // 3) never escapes the method
    return temp.name.length();
}
System.out.println(work());        // 4
System.out.println(a + " " + b.name); // null Meera
```

**What changed:** identical rules — unreachable means collectable. "Eligible" never means "collected now" in either language.

## 2. Cycles are fine (no reference counting)

**JavaScript**
```js
function makePair() {
  const x = { name: "x" };
  const y = { name: "y" };
  x.partner = y;
  y.partner = x;            // a cycle
  return "built";
}
console.log(makePair());   // built — after return, x and y only point at each other:
                           // unreachable from any root, so V8 frees both
```

**Java**
```java
class Node { String name; Node partner; Node(String n) { name = n; } }

String makePair() {
    Node x = new Node("x");
    Node y = new Node("y");
    x.partner = y;
    y.partner = x;          // island of isolation
    return "built";
}
System.out.println(makePair());  // built — both become garbage together
```

**What changed:** nothing. (Old IE's DOM used reference counting and leaked on cycles — that's where the JS myth comes from.)

## 3. Asking for a GC

**JavaScript**
```js
// global.gc only exists when Node is started with a V8 flag:
//   node --expose-gc app.js     → then global.gc() forces a full collection
console.log(typeof globalThis.gc); // undefined — not available in a normal run

if (typeof globalThis.gc === "function") globalThis.gc(); // safe pattern for tests
```

**Java**
```java
// Always available, but only a HINT. -XX:+DisableExplicitGC turns it into a no-op.
System.gc();                       // same as Runtime.getRuntime().gc()
System.out.println("requested");   // requested
```

**What changed:** Java always lets you *ask*; Node hides it behind a flag. Neither should appear in production code — they're for tests and experiments.

## 4. Cleanup: finalisers vs deterministic close

**JavaScript**
```js
// Safety net: callback MAY run some time after the object is collected — or never.
const registry = new FinalizationRegistry((label) => console.log("cleaned", label));
let conn = { id: 7 };
const token = {};
registry.register(conn, "conn-7", token);
console.log(registry.unregister(token)); // true — cancel it (we'll clean up ourselves)

// The reliable way: try/finally (like Java's try-with-resources)
function useConnection() {
  const c = { open: true };
  try {
    return "query ok";
  } finally {
    c.open = false;
    console.log("closed in finally");
  }
}
console.log(useConnection());
// closed in finally
// query ok
```

**Java**
```java
import java.lang.ref.Cleaner;

// Safety net (replaces deprecated finalize()):
Cleaner cleaner = Cleaner.create();
Object conn = new Object();
Cleaner.Cleanable cleanable = cleaner.register(conn, () -> System.out.println("cleaned conn-7"));
cleanable.clean();   // run it now, explicitly — it will never run twice
// cleaned conn-7

// The reliable way: try-with-resources
class Connection implements AutoCloseable {
    public void close() { System.out.println("closed by try-with-resources"); }
}
try (Connection c = new Connection()) {
    System.out.println("query ok");
}
// query ok
// closed by try-with-resources
```

**What changed:** `FinalizationRegistry` ≈ `Cleaner` (both "maybe, later"). Java's try-with-resources calls `close()` automatically; in JS you write the `finally` yourself (newer runtimes add `using` + `Symbol.dispose` for the same idea).

## 5. Weak references

**JavaScript**
```js
let profile = { user: "Asha" };
const ref = new WeakRef(profile);
console.log(ref.deref()?.user);     // Asha — still strongly held by `profile`

// WeakMap: the key doesn't stay alive because of the map
const meta = new WeakMap();
meta.set(profile, { visits: 3 });
console.log(meta.get(profile).visits); // 3
console.log("size" in meta);           // false — no size, no iteration (GC timing would leak)

profile = null;
// After a future GC, ref.deref() returns undefined and the WeakMap entry is gone.
// With `node --expose-gc` you could call gc() and watch that happen.
```

**Java**
```java
import java.lang.ref.WeakReference;

Object profile = new Object();
WeakReference<Object> ref = new WeakReference<>(profile);
System.out.println(ref.get() != null);   // true — still strongly held

WeakHashMap<Object, Integer> meta = new WeakHashMap<>();
meta.put(profile, 3);
System.out.println(meta.get(profile));   // 3
System.out.println(meta.size());         // 1 — Java's version is iterable and has size()

profile = null;
// After a future GC, ref.get() returns null and the map entry disappears.
```

**What changed:** same idea, different guard rails. JS hides `WeakMap` contents (no size, no keys) so code can't observe GC timing; Java exposes them. Java also has `SoftReference` (cleared only under memory pressure) — JS has nothing like it.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Reachability rules | roots → mark → sweep | same |
| Cycles | collected | collected |
| Force a GC | `gc()` with `--expose-gc` | `System.gc()` hint |
| Finaliser | `FinalizationRegistry` | `Cleaner` (`finalize()` deprecated) |
| Guaranteed cleanup | `try/finally` (`using` in newer runtimes) | try-with-resources |
| Weak reference | `WeakRef.deref()` | `WeakReference.get()` |
| Weak-keyed map | `WeakMap` (hidden contents) | `WeakHashMap` (iterable) |
| Soft reference | ❌ | `SoftReference` |
| GC stats from code | `PerformanceObserver` `'gc'` entries | `GarbageCollectorMXBean` |
