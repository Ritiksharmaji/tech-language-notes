# Introduction to Java

**Source:** https://www.geeksforgeeks.org/java/introduction-to-java/
**Date studied:** 2026-12-08

## Key points
- Java is a **high-level, statically typed, class-based, object-oriented** language. Released by Sun Microsystems in **1995**, owned by **Oracle** since 2010 (Sun acquisition). The reference implementation is **OpenJDK** (open source).
- **"Write once, run anywhere"**: `javac` compiles `.java` source into **bytecode** (`.class` files). Bytecode is not machine code — it runs on a **JVM**, and each OS/CPU has its own JVM. So the *bytecode* is portable; the *JVM* is platform-specific.

```
Hello.java  --javac-->  Hello.class (bytecode)  --java (JVM)-->  runs on Windows / Linux / macOS
```

- Main features:

| Feature | What it means in practice |
|---|---|
| Object-oriented | Code lives in classes; encapsulation, inheritance, polymorphism, abstraction |
| Platform independent | Same `.class` / `.jar` runs on any JVM |
| Strongly / statically typed | Type errors caught at compile time |
| Robust | Exceptions, no pointer arithmetic, array bounds checks |
| Automatic memory management | **Garbage collector** frees unreachable objects — no `free()`/`delete` |
| Multithreaded | Threads built into the language and library (`Thread`, `java.util.concurrent`) |
| Fast (enough) | Interpreter + **JIT compiler** turns hot bytecode into native code at runtime |
| Secure | Bytecode verifier, no direct memory access |
| Huge standard library | Collections, I/O, networking, JDBC, `java.time`, HTTP client... |
| Ecosystem | Spring / Spring Boot, Hibernate, Jakarta EE, Maven/Gradle |

- Classic program shape: a class containing `public static void main(String[] args)`. The JVM looks for exactly this method as the **entry point**.
  - `public` → JVM can call it from outside; `static` → no object needed; `void` → returns nothing; `String[] args` → command-line arguments.
- **Newer, shorter entry points** — the article mentions these:
  - Java 21–24: "unnamed classes and instance main methods" were **preview** features (need `--enable-preview`).
  - **Java 25**: finalized as **compact source files + instance main methods** — you can write just `void main() { IO.println("Hi"); }` in a file with no class declaration. (my addition: the article calls it "Simple Source Files" and its "classless" example still declares a class — the real compact form has no `class` line at all.)
  - My notes target **Java 17**, so I still use the classic `public class Main { public static void main(String[] args) }` form.
- Structure of a Java source file (my addition, the article only shows a diagram):
  1. optional `package` statement
  2. `import` statements
  3. one or more type declarations (class / interface / enum / record) — **at most one `public` top-level type**, and its name must match the file name.
- Where Java is used: Android (though Kotlin is now Google's preferred language — my addition), backend web/REST APIs (Spring Boot), enterprise systems (banking, e-commerce), big data (Hadoop, Spark, Kafka are JVM-based), desktop (JavaFX; Swing is legacy), games (LibGDX, Minecraft), cloud/microservices, embedded/IoT.
- Release model (my addition): a new version every **6 months**; **LTS** versions are 8, 11, 17, 21, 25. Most companies run an LTS. Modern Java (17+) features worth knowing early: `var`, records, text blocks, switch expressions, pattern matching for `instanceof`.
- Java ≠ JavaScript — totally different languages; the name was a 1990s marketing thing (my addition).

## Example
```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");                       // Hello, Java!

        // args holds command-line arguments; empty when none are passed
        System.out.println("args given: " + args.length);         // args given: 0

        // which Java am I running?
        int feature = Runtime.version().feature();
        System.out.println("Running on Java " + (feature >= 17 ? "17+" : "old")); // Running on Java 17+

        // a taste of OOP: an object with state + behaviour
        Student asha = new Student("Asha", 91);
        System.out.println(asha.describe());                      // Asha scored 91 (pass)

        // a taste of modern Java (17): record + var + text block
        var marks = List.of(new Mark("Ravi", 72), new Mark("Meera", 38));
        for (Mark m : marks) {
            System.out.println(m);                                // Mark[name=Ravi, score=72]
        }                                                         // Mark[name=Meera, score=38]

        String banner = """
                Write once,
                run anywhere""";
        System.out.println(banner);                               // Write once,
                                                                  // run anywhere
    }
}

class Student {
    private final String name;
    private final int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }

    String describe() {
        return name + " scored " + score + (score >= 40 ? " (pass)" : " (fail)");
    }
}

record Mark(String name, int score) {}
```

## Common mistakes / gotchas
- File name must match the **public** class name exactly (case too): `public class Main` → `Main.java`, otherwise `error: class Main is public, should be declared in a file named Main.java`.
- Writing `public static void main(String args)` (missing `[]`) compiles but the JVM says `Error: Main method not found in class Main`.
- "Java is platform independent" — the **bytecode** is; you still need a JVM built for your OS.
- "Java is slow because it's interpreted" — outdated; the JIT compiles hot code to native code.
- Copying Java 25 compact-source examples (`void main()` with no class) into a Java 17 project won't compile.
- Thinking Java has pointers you can manipulate — it has references, no pointer arithmetic.

## My doubts / to revisit
- [ ] How exactly does the JIT decide what is "hot" (C1 vs C2 tiers)?
- [ ] Try a Java 25 compact source file with `IO.println` once I install JDK 25.
- [ ] Which LTS should I target for new projects — 21 or 25?
