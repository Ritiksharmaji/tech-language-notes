# String Methods in Java

**Source:** https://www.geeksforgeeks.org/java/java-string-methods/
**Date studied:** 2026-12-08

## Key points
- Strings are **zero-indexed** and **immutable** → every "changing" method returns a **new** String.
- Ranges are `[begin, end)`: `substring(1, 4)` gives indices 1, 2, 3.
- **Accessing / extracting:**

| Method | Returns | Example (`s = "Hello Java"`) |
|---|---|---|
| `length()` | number of UTF-16 units | `10` |
| `charAt(i)` | char at index | `charAt(6)` → `'J'` |
| `substring(begin)` | from begin to end | `substring(6)` → `"Java"` |
| `substring(begin, end)` | begin inclusive, end exclusive | `substring(0, 5)` → `"Hello"` |
| `toCharArray()` (my addition) | `char[]` copy | |
| `chars()` (my addition) | `IntStream` of chars | |

- **Searching:**

| Method | Notes |
|---|---|
| `indexOf(str)` / `indexOf(ch)` | first position, or `-1` |
| `indexOf(str, fromIndex)` | **first** match at or after `fromIndex` (the article's table wrongly calls it "last occurrence") |
| `lastIndexOf(str)` (my addition) | last position, or `-1` — this is the "last occurrence" one |
| `contains(CharSequence)` | `true`/`false` |
| `startsWith(prefix)`, `endsWith(suffix)` | `startsWith(prefix, offset)` also exists |
| `matches(regex)` (my addition) | whole string must match the regex |

- **Comparing:**

| Method | Notes |
|---|---|
| `equals(Object)` | exact content |
| `equalsIgnoreCase(String)` | ignores case |
| `compareTo(String)` | `<0`, `0`, `>0` — dictionary order by char codes (uppercase sorts before lowercase) |
| `compareToIgnoreCase(String)` | same, ignoring case |

- **Manipulation:**

| Method | Notes |
|---|---|
| `concat(str)` | like `+`, but NPE on null argument |
| `toLowerCase()` / `toUpperCase()` | use `Locale.ROOT` for keys/IDs — e.g. Turkish locale turns `"TITLE".toLowerCase()` into a dotless ı (my addition) |
| `trim()` | removes chars `<= U+0020` at both ends (ASCII only) |
| `strip()`, `stripLeading()`, `stripTrailing()` (11+) | Unicode-aware whitespace |
| `replace(char, char)` | all occurrences |
| `replace(CharSequence, CharSequence)` (my addition) | literal text, all occurrences — the article only shows the char version |
| `replaceAll(regex, repl)` / `replaceFirst` (my addition) | **regex** — `.` means "any char"! |

- **More useful methods the article skips** (my addition):

| Method | Since | Does |
|---|---|---|
| `isEmpty()` | 6 | `length() == 0` |
| `isBlank()` | 11 | empty or only whitespace |
| `split(regex)` / `split(regex, limit)` | 1.4 | `"a,b,,c".split(",")` → 4 parts; trailing empty strings dropped |
| `String.join(sep, parts...)` | 8 | opposite of split |
| `repeat(n)` | 11 | `"ab".repeat(3)` → `"ababab"` |
| `lines()` | 11 | stream of lines |
| `String.valueOf(x)` | 1.0 | any type → String, `"null"` for null objects |
| `String.format(...)` / `"...".formatted(...)` | 5 / 15 | printf-style |
| `chars()`, `codePoints()` | 8 / 8 | streams |
| `indent(n)`, `stripIndent()`, `translateEscapes()` | 12 / 15 / 15 | text-block helpers |

## Example
```java
import java.util.Arrays;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        String s = "Hello Java";

        // accessing / extracting
        System.out.println(s.length());                  // 10
        System.out.println(s.charAt(6));                 // J
        System.out.println(s.substring(6));              // Java
        System.out.println(s.substring(0, 5));           // Hello

        // searching
        String path = "docs/notes/java/notes.md";
        System.out.println(path.indexOf("notes"));       // 5
        System.out.println(path.indexOf("notes", 6));    // 16  (first match from 6 on)
        System.out.println(path.lastIndexOf("notes"));   // 16
        System.out.println(path.indexOf("python"));      // -1
        System.out.println(path.contains("java"));       // true
        System.out.println(path.startsWith("docs") + " " + path.endsWith(".md")); // true true

        // comparing
        System.out.println("asha".equals("Asha"));                // false
        System.out.println("asha".equalsIgnoreCase("Asha"));      // true
        System.out.println("apple".compareTo("banana"));          // -1
        System.out.println("Zebra".compareTo("apple"));           // -7 ('Z'=90, 'a'=97)
        System.out.println("Zebra".compareToIgnoreCase("apple")); // 25

        // manipulation (original never changes)
        String raw = "  Ravi Kumar \t";
        System.out.println("[" + raw.trim() + "]");      // [Ravi Kumar]
        System.out.println("[" + raw.strip() + "]");     // [Ravi Kumar]
        System.out.println("[" + raw.stripTrailing() + "]"); // [  Ravi Kumar]
        String em = " Om ";                    // em-space (Unicode whitespace)
        System.out.println(em.trim().length() + " " + em.strip().length()); // 4 2

        System.out.println(s.toUpperCase(Locale.ROOT));  // HELLO JAVA
        System.out.println(s.replace('a', '@'));         // Hello J@v@
        System.out.println(s.replace("Java", "World"));  // Hello World
        System.out.println("1.2.3".replace(".", "-"));   // 1-2-3
        System.out.println("1.2.3".replaceAll(".", "-")); // -----  (regex: . = any char)
        System.out.println("1.2.3".replaceAll("\\.", "-")); // 1-2-3
        System.out.println(s);                           // Hello Java (unchanged)

        // extra handy methods
        System.out.println("   ".isBlank() + " " + "   ".isEmpty()); // true false
        System.out.println(Arrays.toString("a,b,,c,,".split(",")));  // [a, b, , c]
        System.out.println(String.join(" | ", "Asha", "Ravi", "Meera")); // Asha | Ravi | Meera
        System.out.println("=".repeat(5));               // =====
        System.out.println("line1\nline2\nline3".lines().count()); // 3
        System.out.println(String.valueOf(3.5) + String.valueOf(true)); // 3.5true
        System.out.println("%s is %d".formatted("Om", 9)); // Om is 9

        // ❌ s.charAt(10);  → at run time:
        //    java.lang.StringIndexOutOfBoundsException: String index out of range: 10
        // ❌ char c = s.substring(0, 1);
        //    error: incompatible types: String cannot be converted to char
    }
}
```

## Common mistakes / gotchas
- Ignoring the return value: `s.trim();` alone does nothing.
- `substring(begin, end)` — `end` is exclusive, and `end < begin` throws.
- `replaceAll` / `split` take **regex**: `split(".")` returns an empty array; `split("|")` splits between every char. Escape: `split("\\.")`, or `Pattern.quote(...)`.
- `split` drops **trailing** empty strings unless you pass a negative limit: `split(",", -1)`.
- `compareTo` isn't limited to -1/0/1 — check the sign only.
- Locale-sensitive `toLowerCase()` on machine identifiers.
- `trim()` doesn't remove Unicode spaces like ` ` — `strip()` does.

## My doubts / to revisit
- [ ] Locale rules for `toUpperCase` beyond the Turkish example (German ß → SS?).
- [ ] When to use `Pattern`/`Matcher` instead of `String.matches` (pre-compiling).
- [ ] Code points vs chars: how to safely reverse a string with emoji.
