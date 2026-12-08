# Command Line Arguments in Java

**Source:** https://www.geeksforgeeks.org/java/command-line-arguments-in-java/
**Date studied:** 2026-12-08

## Key points
- **Command line arguments** are the words you type after the class name when starting a program. The JVM puts them into the `String[] args` parameter of `main`.
  ```
  javac Main.java
  java Main Asha 21 Pune        →  args = {"Asha", "21", "Pune"}
  java Main.java Asha 21 Pune   →  same, using the single-file launcher (Java 11+)
  ```
- They let you change a program's input (file names, settings, counts) **without editing code**.
- `args` **never** contains the program/class name — unlike C's `argv[0]` (my addition). `args[0]` is the first real argument.
- With no arguments, `args` is an **empty array** (`args.length == 0`), never `null` (my addition).
- **Everything is a `String`.** For numbers, convert: `Integer.parseInt(args[0])`, `Double.parseDouble(...)`, `Boolean.parseBoolean(...)`. Bad input → `NumberFormatException`.
- Valid indices are `0` to `args.length - 1`. Reading `args[0]` when nothing was passed → `ArrayIndexOutOfBoundsException`, so **check `args.length` first** (or fall back to defaults).
- Loop over all of them with `for (String a : args)`.
- **Spaces split arguments.** Quotes group them: `java Main "Asha Rao" 21` → 2 args. The quotes are removed by the **shell** (bash, zsh, cmd), not by Java — quoting rules differ between OSes (my addition).
- Shell gotchas (my addition): `*` gets glob-expanded by the shell before Java sees it, and `$HOME` gets substituted — quote them (`'*'`) to pass them literally.
- **IDE** (my addition): IntelliJ → *Run → Edit Configurations → Program arguments*; VS Code → `"args"` in `launch.json`.
- **Related but different** (my addition):

| Mechanism | Pass with | Read with |
|---|---|---|
| Program arguments | `java Main a b` | `args[]` |
| System properties | `java -Dmode=dev Main` (before the class name!) | `System.getProperty("mode")` |
| Environment variables | `export MODE=dev` | `System.getenv("MODE")` |

- Anything after the class name goes to `args`; JVM options (`-Xmx`, `-D...`) must come **before** it (my addition).
- For real CLI tools with flags like `--verbose`, a library such as picocli is easier than hand-parsing (my addition).
- `main` signature variants: `String[] args`, `String args[]`, `String... args` all work.

## Example
```java
import java.util.Arrays;

// How to pass arguments:
//   java Main.java                   → uses defaults (this is how the auto-check runs it)
//   java Main.java Ravi 3 2.5        → name=Ravi, times=3, rate=2.5
//   java Main.java "Asha Rao" 2      → quotes keep "Asha Rao" as ONE argument
// After compiling (javac Main.java):  java Main Ravi 3 2.5
public class Main {
    public static void main(String[] args) {
        System.out.println("Argument count: " + args.length);   // Argument count: 0
        System.out.println("Raw: " + Arrays.toString(args));    // Raw: []

        // fall back to defaults when an argument is missing
        String name = args.length > 0 ? args[0] : "Asha";
        int times = args.length > 1 ? parseIntOr(args[1], 1) : 1;
        double rate = args.length > 2 ? parseDoubleOr(args[2], 1.5) : 1.5;

        System.out.println("name=" + name + ", times=" + times + ", rate=" + rate);
        // name=Asha, times=1, rate=1.5
        for (int i = 0; i < times; i++) {
            System.out.println("Hello, " + name);               // Hello, Asha
        }
        System.out.println("rate x 4 = " + rate * 4);           // rate x 4 = 6.0

        // looping through every argument (prints nothing when args is empty)
        for (int i = 0; i < args.length; i++) {
            System.out.println("args[" + i + "] = " + args[i]);
        }

        // what happens with bad numeric input
        System.out.println(parseIntOr("ten", -1));              // Invalid number 'ten', using -1
                                                                // -1

        // system property: java -Dgreeting=Namaste Main.java  (the -D goes BEFORE Main.java)
        System.out.println(System.getProperty("greeting", "Hello")); // Hello

        // ❌ System.out.println(args[0]);   with no arguments passed:
        //    Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException:
        //    Index 0 out of bounds for length 0
        // ❌ int n = args[1];
        //    error: incompatible types: String cannot be converted to int
    }

    static int parseIntOr(String text, int fallback) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            System.out.println("Invalid number '" + text + "', using " + fallback);
            return fallback;
        }
    }

    static double parseDoubleOr(String text, double fallback) {
        try {
            return Double.parseDouble(text);
        } catch (NumberFormatException e) {
            System.out.println("Invalid number '" + text + "', using " + fallback);
            return fallback;
        }
    }
}
```

## Common mistakes / gotchas
- Accessing `args[0]` without checking `args.length`.
- Adding numeric args directly: `args[0] + args[1]` with `"2"` and `"3"` gives `"23"` (string concatenation), not `5`.
- Expecting the class name in `args[0]`.
- Putting `-Dkey=value` after the class name — it then becomes a normal argument instead of a system property.
- Forgetting to quote arguments that contain spaces or `*`.
- `Integer.parseInt(" 5")` fails on the space — `trim()` first if input may be padded.

## My doubts / to revisit
- [ ] Try picocli for a small CLI with `--help` and flags.
- [ ] How do argument encoding/Unicode work on Windows `cmd` vs PowerShell?
- [ ] Can `args` be modified inside `main`, and does anything else see the change?
