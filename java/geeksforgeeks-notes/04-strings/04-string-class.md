# String Class in Java

**Source:** https://www.geeksforgeeks.org/java/string-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `public final class String` in `java.lang` — **`final`** so nobody can subclass it and break its guarantees.
- **Properties:** immutable, thread-safe *because* immutable, literals are pooled, text is modelled as UTF-16 (stored compactly as Latin-1 bytes when possible since Java 9).
- **Implements:**

| Interface | Gives | Since |
|---|---|---|
| `CharSequence` | `length`, `charAt`, `subSequence`, `chars` | 1.4 |
| `Comparable<String>` | natural (lexicographic) order → `Collections.sort`, `TreeSet` | 1.2 |
| `Serializable` | can be serialized | 1.0 |
| `Constable`, `ConstantDesc` | constant-pool descriptors (low-level API) | 12 — the article doesn't mention the version |

- **Constructors** (most code just uses literals, but these exist):

| Constructor | Builds from |
|---|---|
| `String()` | empty string `""` |
| `String(String original)` | a copy (rarely useful) |
| `String(char[] value)` / `String(char[] v, int offset, int count)` | chars (whole / a slice) |
| `String(byte[] bytes)` | bytes decoded with the **default charset** |
| `String(byte[] bytes, Charset cs)` / `(byte[], String charsetName)` | bytes with an explicit charset ✅ prefer this |
| `String(byte[] b, int offset, int length, Charset cs)` | slice of bytes |
| `String(int[] codePoints, int offset, int count)` | Unicode code points (for emoji etc.) |
| `String(StringBuilder)` / `String(StringBuffer)` | builder contents (same as `.toString()`) |

- **Method families** (details → [String Methods](03-string-methods.md)):
  - length/empty: `length`, `isEmpty`, `isBlank` (11)
  - char access: `charAt`, `codePointAt`, `toCharArray`
  - compare: `equals`, `equalsIgnoreCase`, `compareTo`, `compareToIgnoreCase`, `contentEquals`
  - search: `indexOf`, `lastIndexOf`, `contains`, `startsWith`, `endsWith`
  - extract: `substring`, `subSequence`
  - transform: `concat`, `replace`, `replaceAll`, `repeat` (11), `toUpperCase`, `toLowerCase`
  - whitespace: `trim`, `strip`/`stripLeading`/`stripTrailing` (11)
  - split/join: `split`, `String.join`
  - convert: `String.valueOf`, `toCharArray`, `getBytes`
  - format: `String.format`, `formatted` (15)
- **Version notes** the article leaves out (my addition): `isBlank`, `strip`, `repeat`, `lines` need Java 11; `formatted`, `stripIndent`, `translateEscapes` need Java 15. On Java 17 all are available.
- **Charset default** (my addition): since **Java 18** the default charset is UTF-8 everywhere (JEP 400). On Java 17 it still depends on the OS, so always pass `StandardCharsets.UTF_8` to `getBytes`/`new String(bytes, ...)`.
- **Code points vs chars** (my addition): characters outside the Basic Multilingual Plane (emoji, some scripts) take **two** `char`s (a surrogate pair). `length()` counts chars; `codePointCount(0, length())` counts real characters.
- **`hashCode`** is computed from the content and cached in the object — cheap to call repeatedly (my addition).
- **Static factories** (my addition): `String.valueOf(...)`, `String.join(...)`, `String.format(...)`, `String.copyValueOf(char[])`.
- Because `String` is `final`, "adding a method to String" is impossible — write a static utility method instead (my addition).

## Example
```java
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        // constructors
        char[] letters = {'J', 'a', 'v', 'a', '!'};
        System.out.println(new String(letters));              // Java!
        System.out.println(new String(letters, 0, 4));        // Java
        System.out.println("[" + new String() + "]");         // []

        byte[] utf8 = "naïve".getBytes(StandardCharsets.UTF_8);
        System.out.println(utf8.length);                      // 6  (ï takes 2 bytes)
        System.out.println(new String(utf8, StandardCharsets.UTF_8));    // naïve
        System.out.println(new String(utf8, StandardCharsets.ISO_8859_1).length()); // 6 (wrong charset → garbled)

        int[] codePoints = {0x1F600, 0x41};                   // 😀 and A
        String emoji = new String(codePoints, 0, 2);
        System.out.println(emoji.length());                   // 3  (emoji = 2 chars)
        System.out.println(emoji.codePointCount(0, emoji.length())); // 2

        StringBuilder sb = new StringBuilder("built");
        System.out.println(new String(sb).equals(sb.toString())); // true

        // Comparable<String> → natural ordering
        TreeSet<String> names = new TreeSet<>(List.of("Ravi", "asha", "Meera"));
        System.out.println(names);                            // [Meera, Ravi, asha] (uppercase first)

        // CharSequence view
        CharSequence cs = "Hello";
        System.out.println(cs.subSequence(1, 4));             // ell

        // method family tour
        String s = "  Learn Java 17  ";
        System.out.println(s.isBlank());                      // false
        System.out.println(s.strip().toLowerCase());          // learn java 17
        System.out.println(s.strip().split(" ").length);      // 3
        System.out.println(String.valueOf(42).length());      // 2
        System.out.println(Arrays.toString("hey".toCharArray())); // [h, e, y]
        System.out.println(String.format("%-5s|%3d|", "Om", 7));  // Om   |  7|
        System.out.println("x".repeat(3).concat("!"));        // xxx!

        // hashCode depends only on content
        System.out.println("Asha".hashCode() == new String("Asha").hashCode()); // true

        // ❌ class MyString extends String { }
        //    error: cannot inherit from final String
    }
}
```

## Common mistakes / gotchas
- `getBytes()` / `new String(bytes)` without a charset — results differ across machines on Java 17.
- `new String("literal")` — wasteful extra object.
- Assuming `length()` = number of visible characters (emoji, combining accents).
- Forgetting `TreeSet<String>` / `sort` order is by char code → uppercase before lowercase. Use `String.CASE_INSENSITIVE_ORDER` or a `Collator` for human sorting.
- Trying to extend `String`.

## My doubts / to revisit
- [ ] What do `Constable`/`ConstantDesc` actually enable (java.lang.constant API)?
- [ ] `Collator` for locale-aware sorting — how does it rank accents?
- [ ] How do Compact Strings decide Latin-1 vs UTF-16 and can it be turned off (`-XX:-CompactStrings`)?
