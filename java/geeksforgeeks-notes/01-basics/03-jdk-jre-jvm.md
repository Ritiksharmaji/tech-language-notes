# JDK vs JRE vs JVM in Java

**Source:** https://www.geeksforgeeks.org/java/differences-jdk-jre-jvm/
**Date studied:** 2026-12-08

## Key points
- Three nested layers: **JDK ⊃ JRE ⊃ JVM**.

```
┌──────────────────── JDK ────────────────────┐
│ javac, jar, javadoc, jdb, jshell, jlink ... │
│  ┌──────────────── JRE ─────────────────┐   │
│  │ class libraries (java.lang, util...) │   │
│  │  ┌──────────── JVM ─────────────┐    │   │
│  │  │ class loader, verifier,      │    │   │
│  │  │ interpreter + JIT, GC        │    │   │
│  │  └──────────────────────────────┘    │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

- **JDK (Java Development Kit)** — everything a *developer* needs: the runtime plus tools.

| Tool | Job |
|---|---|
| `javac` | compile `.java` → `.class` bytecode |
| `java` | launch the JVM and run a class / JAR / single source file |
| `jar` | package classes + resources into a `.jar` |
| `javadoc` | generate HTML docs from `/** */` comments |
| `jdb` | command-line debugger |
| `jshell` | REPL for trying snippets (Java 9+, my addition) |
| `javap` | disassemble a `.class` to see bytecode (my addition) |
| `jlink` | build a trimmed custom runtime (Java 9+, my addition) |
| `jcmd`, `jstack`, `jconsole` | inspect running JVMs (my addition) |

- **JRE (Java Runtime Environment)** — what an *end user* needed to **run** Java: JVM + core class libraries (`java.lang`, `java.util`, `java.io`...) + supporting files. No compiler.
  - **Outdated concept**: since **Java 11**, Oracle (and most OpenJDK vendors) no longer ship a separate JRE. Today you install a JDK, or ship your app with a custom runtime made by `jlink`. Some vendors (Temurin, Zulu) still offer JRE-style builds. The article notes this but still presents the JRE as a normal separate download in its table.
- **JVM (Java Virtual Machine)** — the engine that executes bytecode. Responsibilities:
  1. **Class loading** — Bootstrap → Platform → Application class loaders load classes lazily, on first use.
  2. **Bytecode verification** — checks the code is type-safe and won't corrupt memory.
  3. **Execution** — starts by interpreting; the **JIT** (just-in-time) compiler compiles frequently run ("hot") methods into native machine code.
  4. **Memory management** — heap (objects), stack per thread (frames, locals), metaspace (class metadata).
  5. **Garbage collection** — frees objects that are no longer reachable (G1 is the default collector since Java 9).
- The JVM is a **specification**; HotSpot (in OpenJDK) is the main implementation. OpenJ9 and GraalVM are others (my addition).
- **Platform (in)dependence**: bytecode is platform-independent; JDK, JRE and JVM binaries are **platform-specific** (you download the macOS/aarch64 build, the Windows/x64 build...).
- The JVM runs any language that compiles to bytecode — Kotlin, Scala, Groovy, Clojure (my addition).

| | JDK | JRE | JVM |
|---|---|---|---|
| Purpose | develop + run | run only | execute bytecode |
| Who needs it | developers | end users (historically) | everyone (inside the other two) |
| Contains compiler | ✅ `javac` | ❌ | ❌ (JIT compiles bytecode → native, not source) |
| Contains libraries | ✅ | ✅ | ❌ (just the engine) |
| Separately downloadable today | ✅ | mostly ❌ (since 11) | ❌ (always bundled) |
| Platform-specific | ✅ | ✅ | ✅ |

- Lifecycle: `Hello.java` →(`javac`, part of JDK)→ `Hello.class` →(class loader → verifier → interpreter/JIT, all JVM)→ native instructions.

## Example
```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // Info the running JVM exposes about itself
        int feature = Runtime.version().feature();
        System.out.println("Java feature version >= 17: " + (feature >= 17)); // Java feature version >= 17: true

        String vmName = System.getProperty("java.vm.name");
        System.out.println("VM name mentions VM: " + vmName.contains("VM")); // VM name mentions VM: true

        // Class loaders: core classes come from the bootstrap loader (shown as null)
        System.out.println("String loader: " + String.class.getClassLoader()); // String loader: null
        ClassLoader mine = Main.class.getClassLoader();
        System.out.println("Main has a loader: " + (mine != null));           // Main has a loader: true

        // The JVM manages memory for us: heap numbers come from the runtime
        Runtime rt = Runtime.getRuntime();
        System.out.println("max heap > 0: " + (rt.maxMemory() > 0));          // max heap > 0: true
        System.out.println("cpus > 0: " + (rt.availableProcessors() > 0));     // cpus > 0: true

        // Is the compiler (a JDK tool) available in this runtime?
        // javax.tools.ToolProvider.getSystemJavaCompiler() returns null on a JRE-only/jlink runtime
        boolean hasCompiler = javax.tools.ToolProvider.getSystemJavaCompiler() != null;
        System.out.println("javac available (so this is a JDK): " + hasCompiler); // javac available (so this is a JDK): true

        // Bytecode is the same everywhere; only the JVM differs per OS
        List<String> sameClassRunsOn = List.of("Windows", "Linux", "macOS");
        System.out.println("Main.class runs on " + sameClassRunsOn);            // Main.class runs on [Windows, Linux, macOS]
    }
}
```

## Common mistakes / gotchas
- "I'll install just the JRE" — for Java 11+ there usually isn't one; install a JDK (e.g. Temurin 17/21).
- `JAVA_HOME` pointing at an old JDK while `java -version` on the PATH shows another → confusing "class file version" errors like `UnsupportedClassVersionError: ... class file version 61.0` (= compiled for 17, running on older JVM).
- Thinking the JVM is platform-independent — the *bytecode* is; the JVM is native code built per platform.
- Confusing the **JIT** (inside the JVM, bytecode → machine code at runtime) with **javac** (in the JDK, source → bytecode).
- Mixing up `javac` version and `java` version: always check both `javac -version` and `java -version`.

## My doubts / to revisit
- [ ] Try `jlink --add-modules java.base --output myruntime` and see how small a custom runtime gets.
- [ ] Use `javap -c Main.class` to read the bytecode of a small method.
- [ ] Learn the three class loaders and parent-delegation in more depth.
