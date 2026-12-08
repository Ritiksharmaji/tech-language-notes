# Regular Expressions in Java

**Source:** https://www.geeksforgeeks.org/java/regular-expressions-in-java/
**Date studied:** 2026-12-08

## Key points
- A **regular expression (regex)** is a pattern describing a set of strings. Used to **validate** formats (email, phone, PIN), **search**, **extract**, **split** and **replace** text.
- Java's regex API lives in **`java.util.regex`**:

| Type | Role |
|---|---|
| `Pattern` | a **compiled** regex; immutable, thread-safe, reusable |
| `Matcher` | the engine that runs a `Pattern` over one input; holds state (position, groups); **not** thread-safe |
| `PatternSyntaxException` | unchecked exception for an invalid regex |
| `MatchResult` | interface for a read-only view of one match (`start`, `end`, `group`) |

- Typical flow: `Pattern p = Pattern.compile(regex); Matcher m = p.matcher(input); while (m.find()) { ... }`.
- **`Pattern` methods:**

| Method | Does |
|---|---|
| `compile(regex)` / `compile(regex, flags)` | compile into a `Pattern` |
| `matcher(input)` | create a `Matcher` |
| `matches(regex, input)` (static) | does the **whole** input match? (compiles every call) |
| `split(input)` | split around matches |
| `pattern()` | the original regex string |
| `flags()` | the flags as an int |
| `quote(s)` (my addition) | escape a literal string so special chars are not special |
| `asPredicate()` / `asMatchPredicate()` (my addition) | `find`-style / `matches`-style `Predicate<String>` |
| `splitAsStream(input)` (my addition) | split into a `Stream<String>` |

- **`Matcher` methods:** `find()`, `start()`, `end()`, `group()`, `groupCount()`, `matches()`, `lookingAt()`, `replaceAll()`, `replaceFirst()`, `reset()` (details in the Matcher note).
- **`String` shortcuts** (my addition): `s.matches(regex)`, `s.replaceAll(regex, repl)`, `s.replaceFirst(...)`, `s.split(regex)` — convenient, but they recompile the pattern each call.
- **Syntax overview:**

| Category | Examples |
|---|---|
| Character classes | `[abc]`, `[^abc]`, `[a-z]`, `[a-d[m-p]]` (union), `[a-z&&[def]]` (intersection) |
| Predefined classes | `.` any char, `\d` digit, `\D` non-digit, `\s` whitespace, `\S`, `\w` word char `[a-zA-Z_0-9]`, `\W` |
| Quantifiers | `?` 0–1, `*` 0+, `+` 1+, `{n}`, `{n,}`, `{n,m}` |
| Boundaries | `^` start, `$` end, `\b` word boundary, `\B` non-boundary |
| Logic / groups | `a|b` alternation, `( )` capturing group, `(?:...)` non-capturing, `(?<name>...)` named (my addition) |

- **Flags** change matching: `CASE_INSENSITIVE` (`(?i)`), `MULTILINE` (`^`/`$` per line, `(?m)`), `DOTALL` (`.` matches newline, `(?s)`), `UNICODE_CHARACTER_CLASS` (`\w`, `\d` cover Unicode), `COMMENTS` (`(?x)`, whitespace & `#` comments ignored).
- **Escaping:** a regex backslash must be **doubled** in a Java string: regex `\d` → `"\\d"`; a literal dot → `"\\."`; a literal backslash → `"\\\\"`. **Text blocks** don't remove that need (they still process `\` escapes).
- **`matches()` vs `find()`**: `matches` needs the **entire** input to match (like an implicit `^...$`); `find` looks for the pattern **anywhere**.
- Reuse compiled patterns: store as `private static final Pattern` instead of calling `String.matches` in a loop.
- Java regex is a backtracking engine — some patterns (e.g. `(a+)+b`) can take exponential time on bad input ("ReDoS") (my addition).

## Example
```java
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;
import java.util.stream.Collectors;

public class Main {
    // compile once, reuse many times
    private static final Pattern PIN = Pattern.compile("\\d{6}");
    private static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+");

    public static void main(String[] args) {
        // 1. validation: whole input must match
        System.out.println(PIN.matcher("411001").matches());       // true
        System.out.println(PIN.matcher("4110").matches());         // false
        System.out.println(Pattern.matches("[A-Z][a-z]+", "Asha")); // true
        System.out.println("ravi@example.com".matches(EMAIL.pattern())); // true

        // 2. matches vs find
        Matcher m = Pattern.compile("\\d+").matcher("order 42 has 3 items");
        System.out.println(m.matches());                           // false (whole string isn't digits)
        m.reset();
        while (m.find()) {
            System.out.println(m.group() + " at " + m.start() + "-" + m.end()); // 42 at 6-8
        }                                                                       // 3 at 13-14

        // 3. replace and split
        System.out.println("call  me   now".replaceAll("\\s+", " "));          // call me now
        System.out.println(Arrays.toString("a1b22c333".split("\\d+")));        // [a, b, c]
        System.out.println(Pattern.compile(",\\s*").splitAsStream("x, y,z")
                .collect(Collectors.toList()));                                // [x, y, z]

        // 4. flags
        Pattern hello = Pattern.compile("^hello", Pattern.CASE_INSENSITIVE | Pattern.MULTILINE);
        Matcher hm = hello.matcher("Hello Asha\nHELLO Ravi");
        int count = 0;
        while (hm.find()) count++;
        System.out.println("hello lines: " + count);                           // hello lines: 2

        // 5. quote: treat special characters literally
        String price = "Total: 5.00 (approx)";
        System.out.println(price.matches(".*" + Pattern.quote("(approx)")));    // true

        // 6. asPredicate for filtering
        List<String> codes = List.of("AB12", "xyz", "CD34");
        System.out.println(codes.stream().filter(Pattern.compile("[A-Z]{2}\\d{2}").asMatchPredicate())
                .collect(Collectors.toList()));                                 // [AB12, CD34]

        // 7. invalid regex -> PatternSyntaxException (unchecked)
        try {
            Pattern.compile("[a-z");
        } catch (PatternSyntaxException e) {
            System.out.println("bad regex: " + e.getDescription() + " at index " + e.getIndex());
            // bad regex: Unclosed character class at index 3
        }
        // String bad = "\d";   // ❌ error: illegal escape character
    }
}
```

## Common mistakes / gotchas
- Writing `"\d"` instead of `"\\d"` — compile error (illegal escape character).
- `"a.b".split(".")` → empty array, because `.` means "any char". Use `"\\."` or `Pattern.quote(".")`.
- `split("|")` splits between every character — escape it: `"\\|"`.
- Expecting `String.matches("\\d+")` to find digits inside text — it must match the **whole** string; use `find()`.
- Calling `group()` before `find()`/`matches()` succeeds → `IllegalStateException: No match found`.
- `replaceAll` treats `$` and `\` in the **replacement** specially — use `Matcher.quoteReplacement`.
- Sharing one `Matcher` across threads.

## My doubts / to revisit
- [ ] How to recognise and avoid catastrophic backtracking patterns?
- [ ] Lookahead / lookbehind (`(?=...)`, `(?<=...)`) — when are they worth it?
- [ ] Performance: when does a hand-written parser beat a regex?
