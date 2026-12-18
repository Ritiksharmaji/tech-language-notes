# First Application in IntelliJ IDEA — JavaScript vs Java

> Companion to [02-first-app-intellij.md](../../geeksforgeeks-notes/01-basics/02-first-app-intellij.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Typical editor | VS Code / WebStorm | IntelliJ IDEA (Community is free) |
| New project | `npm init -y` → `package.json` | *New Project* → pick a JDK → `src/` folder |
| Code grouping | files + folders, `import` by path | **packages** (`package com.asha.hello;`) mapped to folders |
| Run | `node app.mjs` | ▶ next to `main`, or `java Main.java` |
| Ship it | npm package / bundle | `.jar` file (`java -jar app.jar`) |
| Runtime choice | Node version (nvm) | project **JDK** (Project Structure → SDK) |

## 1. Creating a project

**JavaScript**
```bash
mkdir hello && cd hello
npm init -y              # creates package.json
echo 'console.log("hi")' > app.mjs
node app.mjs
```

**Java**
```text
hello/                         IntelliJ: New Project → Java → JDK 17
└── src/
    └── com/asha/hello/
        └── Hello.java         right-click src → New → Package, then New → Java Class
```

**What changed:** a Java project needs a JDK picked up front, and source files live under a source root (`src`) in folders that match their package.

## 2. Files and modules vs packages

**JavaScript**
```js
// greet.mjs would hold:  export function greet(name) { ... }
// app.mjs would do:      import { greet } from "./greet.mjs";
// (shown in one file here so it runs on its own)
function greet(name) {
  return `Hello, ${name}!`;
}
console.log(greet("Asha")); // Hello, Asha!
```

**Java**
```java
// no-run  (two files; package declarations need the folder layout above)
// src/com/asha/hello/Greeter.java
package com.asha.hello;

public class Greeter {
    public static String greet(String name) {
        return "Hello, " + name + "!";
    }
}

// src/com/asha/hello/Hello.java
package com.asha.hello;          // same package → no import needed

public class Hello {
    public static void main(String[] args) {
        System.out.println(Greeter.greet("Asha"));   // Hello, Asha!
    }
}
```

**What changed:** JS imports a *file path*; Java refers to a *class name* inside a package. Classes in the same package see each other without imports, and the public class name must equal the file name.

## 3. The first program, with an optional argument

**JavaScript**
```js
console.log("Hello from my first JS app!");      // Hello from my first JS app!
const name = process.argv[2] ?? "Asha";          // node app.mjs Ravi → "Ravi"
console.log(`Welcome, ${name}!`);                // Welcome, Asha!
```

**Java**
```java
public class Main {
    public static void main(String[] args) {     // IntelliJ: type psvm + Tab
        System.out.println("Hello from my first Java app!"); // sout + Tab  → Hello from my first Java app!
        String name = args.length > 0 ? args[0] : "Asha";    // java Main.java Ravi → "Ravi"
        System.out.println("Welcome, " + name + "!");         // Welcome, Asha!
    }
}
```

**What changed:** `args[0]` is the first *user* argument (no `node` / script path in front), and there is no `??` — check `args.length` instead.

## 4. Running from the terminal

**JavaScript**
```bash
node app.mjs Ravi              # source in, output out
```

**Java**
```bash
javac Main.java && java Main Ravi                 # compile, then run the class (no .class suffix!)
java Main.java Ravi                               # single-file launcher (Java 11+)
javac -d out src/com/asha/hello/*.java            # with packages: compile into out/
java -cp out com.asha.hello.Hello                 # run by fully qualified class name
```

**What changed:** you run a **class name** on a **classpath**, not a file path — the common "Could not find or load main class" error is almost always a wrong name or `-cp`.

## 5. Packaging the app

**JavaScript**
```bash
# package.json:  "bin": { "hello": "./app.mjs" }
npm pack                        # → hello-1.0.0.tgz, installable with npm
```

**Java**
```bash
jar --create --file hello.jar --main-class com.asha.hello.Hello -C out .
java -jar hello.jar             # IntelliJ: Project Structure → Artifacts → JAR, then Build Artifacts
```

**What changed:** a JAR is a zip of `.class` files plus a manifest naming the `Main-Class`; without it `java -jar` says "no main manifest attribute".

## 6. Checking which runtime the IDE picked

**JavaScript**
```js
console.log("node binary found:", process.execPath.length > 0); // node binary found: true
console.log("Node 20+:", Number(process.versions.node.split(".")[0]) >= 20); // Node 20+: true
```

**Java**
```java
System.out.println("java.home set: " + !System.getProperty("java.home").isEmpty()); // java.home set: true
System.out.println("JDK 17+: " + (Runtime.version().feature() >= 17));             // JDK 17+: true
```

**What changed:** nothing conceptually — but in IntelliJ a wrong *Project SDK* turns every file red, so this check is worth knowing.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Start project | `npm init -y` | IntelliJ *New Project* + JDK |
| Group code | folders + `import "./x.mjs"` | `package a.b.c;` + folders |
| Snippets | `log` / editor snippets | `psvm`, `sout` live templates |
| Run | `node app.mjs` | `java Main.java` or `javac` + `java Main` |
| Arguments | `process.argv[2]` | `args[0]` |
| Distribute | npm package | runnable `.jar` |
