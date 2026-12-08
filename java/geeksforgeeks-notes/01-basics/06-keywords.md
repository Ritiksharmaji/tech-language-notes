# Keywords in Java

**Source:** https://www.geeksforgeeks.org/java/java-keywords/
**Date studied:** 2026-12-08

## Key points
- **Keywords** are words with a fixed meaning in the language grammar. **Reserved** keywords can never be used as identifiers. All are **lowercase** and case-sensitive (`if` is a keyword, `If`/`IF` are not).
- Two kinds (the article names both but never lists the contextual ones):
  - **Reserved keywords** — always keywords.
  - **Contextual keywords** — keywords only in a specific position; elsewhere they are normal identifiers.
- Reserved keywords grouped by purpose:

| Group | Keywords |
|---|---|
| Primitive types + void | `boolean byte char short int long float double void` |
| Control flow | `if else switch case default for while do break continue return` |
| Exceptions | `try catch finally throw throws` |
| Classes / OOP | `class interface enum extends implements new this super instanceof` |
| Modifiers | `public private protected static final abstract` |
| Packages | `package import` |
| Concurrency | `synchronized volatile` |
| Serialization | `transient` |
| Other | `native` (method implemented in C/C++ via JNI), `assert`, `strictfp` |
| Reserved but unused | `const`, `goto` |
| Underscore | `_` (keyword since Java 9) |

- `true`, `false`, `null` are **literals**, not keywords — but you still can't use them as names.
- `strictfp` is obsolete: since **Java 17** all floating-point math is strict, so the keyword does nothing (javac warns). The article only calls it "legacy" (my addition: why).
- `enum` (Java 5) and `assert` (Java 1.4) were added later — old code using them as variable names broke (my addition).
- **Contextual keywords** (my addition — the list the article omits, Java 17–21):

| Word | Meaning where it's special | Since |
|---|---|---|
| `var` | local variable type inference | 10 |
| `yield` | return a value from a switch expression block | 14 |
| `record` | declare a record class | 16 |
| `sealed`, `non-sealed`, `permits` | restrict subclasses | 17 |
| `module`, `requires`, `exports`, `opens`, `to`, `uses`, `provides`, `with`, `transitive`, `open` | only inside `module-info.java` | 9 |
| `when` | guard in pattern-matching switch | 21 |

- Because they're contextual, old code like `int record = 3;` keeps compiling.
- Counts like "51 reserved + 17 contextual" depend on the Java version; don't memorize numbers, memorize the groups.
- Some words *look* like keywords but are just class names from `java.lang`: `String`, `Object`, `System`, `Integer`, `main`. You can name a variable `main` or `String` (please don't).

## Example
```java
public class Main {
    // modifiers (keywords): public, static, final
    public static final int LIMIT = 3;

    enum Level { LOW, HIGH }                     // enum keyword

    public static void main(String[] args) {
        // control-flow keywords
        for (int i = 1; i <= LIMIT; i++) {
            if (i == 2) {
                continue;
            }
            System.out.println("i = " + i);      // i = 1
        }                                        // i = 3

        // exception keywords
        try {
            check(-1);
        } catch (IllegalArgumentException e) {
            System.out.println("caught: " + e.getMessage()); // caught: negative: -1
        } finally {
            System.out.println("finally runs");  // finally runs
        }

        // instanceof + new
        Object o = new StringBuilder("hi");
        System.out.println(o instanceof CharSequence);  // true

        // contextual keywords used as keywords...
        var level = Level.HIGH;
        String label = switch (level) {
            case LOW -> "low";
            case HIGH -> {
                String s = "HIGH!";
                yield s.toLowerCase();          // yield = value of this switch branch
            }
        };
        System.out.println(label);              // high!

        // ...and the same words used as plain identifiers
        int record = 7, yield = 8;
        System.out.println(record + yield);     // 15

        // literals true/false/null are not keywords but are still reserved
        String nothing = null;
        System.out.println(nothing == null);    // true

        // ❌ int class = 5;   error: not a statement
        // ❌ int goto = 1;    error: not a statement   (reserved, though unused)
        // ❌ int null = 0;    error: not a statement
    }

    static void check(int n) throws IllegalArgumentException {  // throws vs throw
        if (n < 0) {
            throw new IllegalArgumentException("negative: " + n);
        }
    }
}
```

## Common mistakes / gotchas
- Writing `Boolean`/`String` and thinking they're keywords — they're classes. Conversely `If`, `Class`, `NULL` are *not* keywords (so `int If = 1;` compiles — confusing).
- `throw` (statement that throws one exception) vs `throws` (method declaration listing exceptions).
- `final` (keyword) vs `finally` (block) vs `finalize()` (deprecated method — not a keyword).
- `const` is reserved but useless — use `static final` for constants.
- `goto` doesn't exist — use labeled `break`/`continue`.
- `var` is not a keyword for fields, parameters or return types: `var` only works for local variables with an initializer.

## My doubts / to revisit
- [ ] When are `native` methods used in real projects (JNI vs the newer Foreign Function & Memory API)?
- [ ] Read JLS §3.9 to get the official keyword list for Java 21.
- [ ] What exactly does `volatile` guarantee? (revisit in multithreading)
