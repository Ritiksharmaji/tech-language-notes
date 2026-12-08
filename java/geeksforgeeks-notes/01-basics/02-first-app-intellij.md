# Creating First Java Application in IntelliJ IDEA in Java

**Source:** https://www.geeksforgeeks.org/java/creating-first-java-application-in-intellij-idea/
**Date studied:** 2026-12-08

## Key points
- **IntelliJ IDEA** (JetBrains) is the most popular Java IDE: smart completion, inline errors, debugger, refactoring, Maven/Gradle + Git integration, JAR building. Runs on Windows, macOS, Linux. Also supports Kotlin, Scala, Groovy.
  - **Community Edition** is free and enough for plain Java; **Ultimate** (paid) adds Spring, web, database tools (my addition).
- Overall flow the article follows: new project → package → class → write code → run → build a JAR artifact → run the JAR.

### Steps in IntelliJ (current UI, my wording)
1. **New Project** on the welcome screen (or *File → New → Project*).
   - Pick **Java**, give it a name, choose a **JDK** (IntelliJ can download one for you — pick 17 or 21), build system = **IntelliJ** (or Maven/Gradle).
   - Tick "Add sample code" if you want a ready-made `Main` class.
2. Right-click **`src`** → *New → Package* → e.g. `com.asha.hello`.
3. Right-click the package → *New → Java Class* → name it `Hello`. IntelliJ creates `Hello.java` with `package com.asha.hello;` at the top.
4. Type `psvm` + Tab → expands to `public static void main(String[] args) {}`; `sout` + Tab → `System.out.println();` (my addition — live templates).
5. **Run**: green ▶ in the gutter next to `main`, or the Run button in the toolbar, or `Ctrl+Shift+F10` (Win/Linux) / `Ctrl+Shift+R` (macOS). Output appears in the **Run** tool window ending with `Process finished with exit code 0`.
6. **JAR (optional)**: *File → Project Structure → Artifacts → + → JAR → From modules with dependencies* → choose the main class. Defining the artifact does **not** build it.
7. *Build → Build Artifacts → Build* → the JAR lands in `out/artifacts/...`.
8. Run it: add a **JAR Application** run configuration (*Run → Edit Configurations → + → JAR Application*), or simply from a terminal: `java -jar Hello.jar`.

### Without an IDE (my addition — worth knowing what the IDE does for you)

| Goal | Command |
|---|---|
| Compile | `javac Hello.java` → creates `Hello.class` |
| Run compiled class | `java Hello` (class name, **no** `.class`) |
| Run source directly (Java 11+, single file) | `java Hello.java` — compiles in memory, no `.class` left behind |
| Compile with packages | `javac -d out src/com/asha/hello/Hello.java` then `java -cp out com.asha.hello.Hello` |
| Make a runnable JAR | `jar --create --file hello.jar --main-class com.asha.hello.Hello -C out .` then `java -jar hello.jar` |
| Pass arguments | `java Hello Asha 21` → `args = ["Asha", "21"]` |

- Packages map to folders: `package com.asha.hello;` ⇒ the class file must sit at `com/asha/hello/Hello.class` relative to the classpath root.
- The article's sample has a few issues: unused `import java.io.*;`, and the class name in the code differs in case from the file name it told you to create, which would not compile (a public class must match its file name exactly). Screenshots are from ~2020, so menu positions have moved.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // the classic first program
        System.out.println("Hello from my first Java app!");   // Hello from my first Java app!

        // greet using a command-line argument if one is given
        String name = args.length > 0 ? args[0] : "Asha";
        System.out.println("Welcome, " + name + "!");           // Welcome, Asha!

        // where am I running? (useful to confirm the JDK IntelliJ picked)
        boolean modern = Runtime.version().feature() >= 17;
        System.out.println("JDK 17 or newer: " + modern);       // JDK 17 or newer: true
    }
}
// Save as Main.java, then either:
//   javac Main.java && java Main      (two steps, leaves Main.class)
//   java Main.java                    (one step, single-file launcher)
//   java Main.java Ravi               → Welcome, Ravi!
```

## Common mistakes / gotchas
- `java Hello.class` → `Error: Could not find or load main class Hello.class`. Give the **class name**, not the file name.
- Running `java Hello` from the wrong folder (or forgetting `-cp`) for a class inside a package → "Could not find or load main class". Run from the classpath root with the fully qualified name.
- Public class name ≠ file name (even only by case) → `error: class Hello is public, should be declared in a file named Hello.java`.
- Project SDK not set in IntelliJ → everything red, "Project JDK is not defined". Fix in *Project Structure → Project*.
- Creating classes outside `src` (a folder not marked as Sources Root) → IntelliJ won't compile them.
- `java -jar app.jar` → "no main manifest attribute" means the JAR was built without a `Main-Class` entry.

## My doubts / to revisit
- [ ] Learn the Maven/Gradle project layout (`src/main/java`) — that's what real projects use instead of plain `src`.
- [ ] How does `java Main.java` handle multiple files? (Java 22+ supports multi-file source launching.)
- [ ] Try the IntelliJ debugger: breakpoints, step over/into, evaluate expression.
