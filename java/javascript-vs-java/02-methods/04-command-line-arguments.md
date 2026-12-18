# Command Line Arguments — JavaScript vs Java

> Companion to [04-command-line-arguments.md](../../geeksforgeeks-notes/02-methods/04-command-line-arguments.md). Each point shows how it looks in **JavaScript** (Node.js) first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Run with args | `node app.js Asha 21` | `java Main Asha 21` / `java Main.java Asha 21` |
| Where they arrive | `process.argv` (global array) | `String[] args` parameter of `main` |
| First real argument | `process.argv[2]` | `args[0]` |
| Includes runtime / script path? | yes — `argv[0]` = node, `argv[1]` = script | no — never the class name |
| No arguments | `process.argv.slice(2)` → `[]` | `args.length == 0` (never `null`) |
| Missing index | `undefined` | `ArrayIndexOutOfBoundsException` |
| Built-in flag parser | `util.parseArgs` (Node 18.3+) | none — hand-parse or a library like picocli |
| Runtime settings | env vars / `node --flag` | `-Dkey=value` system properties, env vars |

## 1. Getting the arguments

**JavaScript**
```js
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Write a tiny app.mjs and run it like `node app.mjs Asha 21 Pune`.
const app = join(tmpdir(), "args-demo.mjs");
writeFileSync(app, "console.log(process.argv.slice(2))");
const out = execFileSync(process.execPath, [app, "Asha", "21", "Pune"]);
rmSync(app);
console.log(out.toString().trim()); // [ 'Asha', '21', 'Pune' ]

// process.argv in THIS file: [path to node, path to script, ...args]
console.log(process.argv.length);   // 2 — no args were passed to this script
```

**Java**
```bash
javac Main.java
java Main Asha 21 Pune         # args = {"Asha", "21", "Pune"}
java Main.java Asha 21 Pune    # same, single-file launcher (Java 11+)
```

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(args.length);                   // 0 — run here with no args
        // simulate what `java Main Asha 21 Pune` would pass in:
        show(new String[]{"Asha", "21", "Pune"});
    }
    static void show(String[] args) {
        System.out.println(java.util.Arrays.toString(args)); // [Asha, 21, Pune]
        System.out.println("first = " + args[0]);             // first = Asha
    }
}
```

**What changed:** Java hands you only the user's words as a parameter; Node gives a global array with two extra entries in front, so you `slice(2)`.

## 2. Everything is a string

**JavaScript**
```js
const args = ["2", "3"];          // what you'd get from process.argv.slice(2)
console.log(args[0] + args[1]);   // 23 — string concatenation
console.log(Number(args[0]) + Number(args[1])); // 5
console.log(Number("abc"));       // NaN — no exception
console.log(Number(" 5 "));       // 5 — whitespace is tolerated
```

**Java**
```java
String[] args = {"2", "3"};
System.out.println(args[0] + args[1]);                                   // 23
System.out.println(Integer.parseInt(args[0]) + Integer.parseInt(args[1])); // 5
try {
    Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println(e.getMessage());   // For input string: "abc"
}
System.out.println(Integer.parseInt(" 5 ".trim())); // 5 — parseInt(" 5 ") would throw
```

**What changed:** both need explicit conversion, but bad input is a quiet `NaN` in JS and a `NumberFormatException` in Java.

## 3. Checking how many were passed

**JavaScript**
```js
function main(args) {
  const name = args[0] ?? "Guest";   // missing → undefined → default
  const times = Number(args[1] ?? 1);
  return `${name} x${times}`;
}
console.log(main([]));              // Guest x1
console.log(main(["Ravi", "3"]));   // Ravi x3
```

**Java**
```java
String run(String[] args) {
    String name = args.length > 0 ? args[0] : "Guest";
    int times = args.length > 1 ? Integer.parseInt(args[1]) : 1;
    return name + " x" + times;
}
System.out.println(run(new String[]{}));            // Guest x1
System.out.println(run(new String[]{"Ravi", "3"})); // Ravi x3
try {
    String[] none = {};
    System.out.println(none[0]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println(e.getMessage()); // Index 0 out of bounds for length 0
}
```

**What changed:** JS just gives `undefined` for a missing slot; Java throws, so you check `args.length` first.

## 4. Flags like `--verbose`

**JavaScript**
```js
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  args: ["--verbose", "--port", "8080", "report.csv"],
  options: {
    verbose: { type: "boolean" },
    port: { type: "string", default: "3000" },
  },
  allowPositionals: true,
});
console.log(values.verbose, values.port, positionals); // true 8080 [ 'report.csv' ]
```

**Java**
```java
// No built-in parser — hand-roll it (or use picocli / JCommander in real tools)
String[] args = {"--verbose", "--port", "8080", "report.csv"};
boolean verbose = false;
String port = "3000";
List<String> positionals = new ArrayList<>();
for (int i = 0; i < args.length; i++) {
    switch (args[i]) {
        case "--verbose" -> verbose = true;
        case "--port" -> port = args[++i];
        default -> positionals.add(args[i]);
    }
}
System.out.println(verbose + " " + port + " " + positionals); // true 8080 [report.csv]
```

**What changed:** Node ships `util.parseArgs`; the JDK doesn't, so Java code loops over `args` or pulls in a library.

## 5. Settings outside the argument list

**JavaScript**
```js
// MODE=dev node app.js        → environment variable
const mode = process.env.MODE ?? "prod";
console.log(mode); // prod (MODE not set here)

// Node has no -Dkey=value; runtime flags like --max-old-space-size go BEFORE the script name
console.log(Array.isArray(process.execArgv)); // true — node's own flags live here, not in argv
```

**Java**
```java
// java -Dmode=dev Main        → system property (must come BEFORE the class name)
// MODE=dev java Main          → environment variable
System.out.println(System.getProperty("mode", "prod"));   // prod (not set here)
String env = System.getenv("MODE");
System.out.println(env == null ? "MODE not set" : env);   // MODE not set
System.setProperty("mode", "dev");
System.out.println(System.getProperty("mode"));           // dev
```

**What changed:** Java has an extra channel — system properties (`-D`) — that Node doesn't. In both, runtime flags go before the program name; anything after it is a program argument.

## Summary

| Topic | JavaScript (Node) | Java |
|---|---|---|
| Read args | `process.argv.slice(2)` | `args` in `main` |
| First arg | `argv[2]` | `args[0]` |
| Numbers | `Number(s)` → may be `NaN` | `Integer.parseInt(s)` → may throw |
| Missing arg | `undefined` | `ArrayIndexOutOfBoundsException` |
| Flag parsing | `util.parseArgs` built in | manual loop / library |
| Env vars | `process.env.X` | `System.getenv("X")` |
| System properties | — (no equivalent) | `-Dk=v` + `System.getProperty("k")` |
| Quoting / globbing | done by the shell | done by the shell — same |
