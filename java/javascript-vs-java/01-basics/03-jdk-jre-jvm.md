# JDK vs JRE vs JVM — JavaScript vs Java

> Companion to [03-jdk-jre-jvm.md](../../geeksforgeeks-notes/01-basics/03-jdk-jre-jvm.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

The closest JavaScript picture: **V8 ≈ JVM**, **Node.js ≈ JRE** (engine + standard library), **Node + npm/tsc/debugger ≈ JDK**. The match is rough — JS has no bytecode file you ship.

| | JavaScript (Node) | Java |
|---|---|---|
| Engine that executes code | V8 (Ignition interpreter + TurboFan JIT) | JVM, e.g. HotSpot (interpreter + C1/C2 JIT) |
| Runtime = engine + libraries | Node.js (`node:fs`, `node:http`...) | JRE: JVM + `java.lang`, `java.util`... |
| Developer kit | Node + npm, `tsc`, `node --inspect` | JDK: `javac`, `jar`, `jshell`, `jdb`, `javap` |
| What you ship | source `.js` (maybe bundled) | bytecode `.class` / `.jar` |
| Separate "runtime only" download | Node is one download | no separate JRE since Java 11 — install a JDK or `jlink` a runtime |
| Garbage collector | V8 GC (Orinoco) | G1 by default |

## 1. Which engine is running?

**JavaScript**
```js
console.log("has V8:", typeof process.versions.v8 === "string"); // has V8: true
console.log("Node 20+:", Number(process.versions.node.split(".")[0]) >= 20); // Node 20+: true
```

**Java**
```java
String vm = System.getProperty("java.vm.name");             // e.g. "OpenJDK 64-Bit Server VM"
System.out.println("VM name mentions VM: " + vm.contains("VM")); // VM name mentions VM: true
System.out.println("Java 17+: " + (Runtime.version().feature() >= 17)); // Java 17+: true
```

**What changed:** the JVM is a *specification* with several implementations (HotSpot, OpenJ9, GraalVM); Node always runs V8.

## 2. Source → something the engine runs

**JavaScript**
```js
// No separate compile step: the engine compiles source text whenever it meets it.
const add = new Function("a", "b", "return a + b"); // compiled at runtime by V8
console.log(add(2, 3)); // 5
```

**Java**
```java
// The compiler (javac) is a JDK tool; a JRE-only / jlink runtime would return null here.
boolean hasCompiler = javax.tools.ToolProvider.getSystemJavaCompiler() != null;
System.out.println("javac available (this is a JDK): " + hasCompiler); // javac available (this is a JDK): true
```

**What changed:** in Java, compiling (`javac`, source → bytecode) and running (JVM, bytecode → machine code via JIT) are two separate tools; in Node both happen inside V8.

## 3. Loading code — module loader vs class loaders

**JavaScript**
```js
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const fs1 = require("node:fs");
const fs2 = require("node:fs");
console.log("built-in modules are cached:", fs1 === fs2); // built-in modules are cached: true
console.log("this module's URL starts with file:", import.meta.url.startsWith("file:")); // this module's URL starts with file: true
```

**Java**
```java
// core classes come from the bootstrap loader, shown as null
System.out.println(String.class.getClassLoader());          // null
class Mine {}
System.out.println(Mine.class.getClassLoader() != null);     // true
```

**What changed:** Java loads **classes** lazily through a chain of class loaders (bootstrap → platform → application); Node loads **modules** by path/URL and caches them.

## 4. Memory managed by the runtime

**JavaScript**
```js
import v8 from "node:v8";
const limit = v8.getHeapStatistics().heap_size_limit;
console.log("heap limit > 0:", limit > 0);                   // heap limit > 0: true
console.log("heap used > 0:", process.memoryUsage().heapUsed > 0); // heap used > 0: true
// raise it with:  node --max-old-space-size=4096 app.mjs
```

**Java**
```java
Runtime rt = Runtime.getRuntime();
System.out.println("max heap > 0: " + (rt.maxMemory() > 0));   // max heap > 0: true
System.out.println("used > 0: " + (rt.totalMemory() - rt.freeMemory() > 0)); // used > 0: true
// raise it with:  java -Xmx4g Main
```

**What changed:** same idea — a GC'd heap with a configurable limit. The JVM also gives each thread its own stack and keeps class metadata in *metaspace*.

## 5. Hot code gets JIT-compiled

**JavaScript**
```js
function square(n) { return n * n; }
let sum = 0;
for (let i = 0; i < 1_000_000; i++) sum += square(i % 10); // "hot": TurboFan optimises it
console.log(sum); // 28500000
```

**Java**
```java
int square(int n) { return n * n; }
long sum = 0;
for (int i = 0; i < 1_000_000; i++) sum += square(i % 10);   // "hot": C1/C2 compile it to native code
System.out.println(sum); // 28500000
```

**What changed:** nothing you can see — both start by interpreting and compile hot functions. Java's JIT works on bytecode, V8's on its own internal bytecode built from source.

## 6. Platform-specific runtime, portable program

**JavaScript**
```js
console.log(["darwin", "linux", "win32"].includes(process.platform) || "other"); // true (on these OSes)
console.log("arch known:", process.arch.length > 0);  // arch known: true
```

**Java**
```java
System.out.println("os.name set: " + !System.getProperty("os.name").isEmpty()); // os.name set: true
System.out.println("os.arch set: " + !System.getProperty("os.arch").isEmpty()); // os.arch set: true
```

**What changed:** in both worlds you install a runtime built for your OS/CPU; the `.js` source or the `.class` bytecode is what stays the same everywhere.

## Summary

| Java term | Closest JS / Node thing | Difference |
|---|---|---|
| JVM | V8 engine | JVM runs bytecode files; V8 compiles source itself |
| JRE | Node.js runtime | no separate JRE download since Java 11 |
| JDK | Node + npm + `tsc` + inspector | `javac` is part of the JDK, not the runtime |
| `.class` / `.jar` | `.js` / bundle | Java ships compiled bytecode |
| Class loaders | ESM loader / `require` cache | loads classes lazily by name |
| `-Xmx4g` | `--max-old-space-size=4096` | same job: heap limit |
| HotSpot C1/C2 JIT | Ignition + TurboFan | both tiered JITs |
