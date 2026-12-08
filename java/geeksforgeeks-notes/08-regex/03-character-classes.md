# Regex Character Classes in Java

**Source:** https://www.geeksforgeeks.org/java/regex-character-cases-in-java/
**Date studied:** 2026-12-08

## Key points
- A **character class** `[...]` matches **exactly one** character from a set. Combine with quantifiers to match several.
- Used for validation (only digits, only letters...), searching and splitting.

### Custom classes
| Kind | Syntax | Matches |
|---|---|---|
| Simple | `[abc]` | `a`, `b` or `c` |
| Range | `[a-z]`, `[0-9]` | any char in the range |
| Negation | `[^abc]` | any char **except** a, b, c (including digits, spaces, newline) |
| Union | `[a-zA-Z]` or `[a-d[m-p]]` | either set |
| Intersection | `[a-z&&[def]]` | chars in both → `d`, `e`, `f` |
| Subtraction | `[a-z&&[^aeiou]]` | lowercase consonants |

### Predefined classes
| Class | Meaning (default, ASCII) |
|---|---|
| `.` | any char except line terminators (with `DOTALL`: any char) |
| `\d` / `\D` | digit `[0-9]` / non-digit |
| `\w` / `\W` | word char `[a-zA-Z_0-9]` / non-word |
| `\s` / `\S` | whitespace `[ \t\n\x0B\f\r]` / non-whitespace |
| `\h` / `\H` | horizontal whitespace (space, tab, NBSP...) / not (Java 8+) |
| `\v` / `\V` | vertical whitespace (`\n`, `\r`, `\f`, ...) / not (Java 8+) |

- In Java source every `\` must be doubled: `"\\d"`, `"\\s+"`.
- With the `UNICODE_CHARACTER_CLASS` flag (or `(?U)`), `\d`, `\w`, `\s` and their negations follow Unicode (e.g. `\d` also matches Devanagari digits like U+096A).
- (my additions)
  - **POSIX / Unicode classes**: `\p{Lower}`, `\p{Upper}`, `\p{Alpha}`, `\p{Punct}`, `\p{L}` (any Unicode letter), `\p{IsDevanagari}`, `\P{...}` = negation.
  - **Inside `[ ]` most metacharacters lose meaning**: `[.]` is a literal dot, `[+*?]` literal. Special inside a class: `]`, `\`, `^` (only at the start), `-` (between chars), `&&`, `[`.
  - Put `-` first or last (`[-a-z]`, `[a-z-]`) or escape it to make it literal.
  - Predefined classes work inside brackets: `[\d_]` = digit or underscore.
  - **Case-insensitive** `[a-z]` needs `(?i)` or `CASE_INSENSITIVE`.
- Character classes + **quantifiers**: `*` (0+), `+` (1+), `?` (0–1), `{m}`, `{m,}`, `{m,n}` — e.g. `[A-Z]{2}\d{4}` = 2 capitals then 4 digits.

## Example
```java
import java.util.regex.Pattern;

public class Main {
    static void test(String label, String regex, String... inputs) {
        StringBuilder sb = new StringBuilder(label + ":");
        for (String in : inputs) sb.append(' ').append(show(in)).append('=').append(in.matches(regex));
        System.out.println(sb);
    }

    // make invisible / non-ASCII input printable
    static String show(String in) {
        if (in.equals(" ")) return "SPACE";
        if (in.equals("\n")) return "\\n";
        return in.chars().allMatch(c -> c < 128) ? in : "<non-ascii>";
    }

    public static void main(String[] args) {
        // one char at a time with custom classes
        test("simple", "[abc]", "a", "d");                    // simple: a=true d=false
        test("range", "[a-f]", "c", "z");                     // range: c=true z=false
        test("negation", "[^0-9]", "x", "7");                 // negation: x=true 7=false
        test("union", "[a-c[x-z]]", "b", "y", "m");           // union: b=true y=true m=false
        test("intersect", "[a-z&&[def]]", "e", "a");          // intersect: e=true a=false
        test("subtract", "[a-z&&[^aeiou]]", "k", "o");        // subtract: k=true o=false

        // predefined classes
        test("\\d", "\\d", "5", "x");                         // \d: 5=true x=false
        test("\\w", "\\w", "_", "-");                         // \w: _=true -=false
        test("\\s", "\\s", " ", "a");                         // \s: SPACE=true a=false
        test("dot", ".", "@", "\n");                          // dot: @=true \n=false

        // literal characters inside a class
        test("literal", "[.+-]", ".", "+", "-", "x");         // literal: .=true +=true -=true x=false

        // classes + quantifiers: validation
        test("vehicle", "[A-Z]{2}\\d{2}[A-Z]{1,2}\\d{4}", "MH12AB1234", "mh12ab1234");
        // vehicle: MH12AB1234=true mh12ab1234=false
        test("username", "[a-z][a-z0-9_]{2,9}", "asha_01", "1ravi");
        // username: asha_01=true 1ravi=false

        // case-insensitive and Unicode (escapes keep the source ASCII: "\u096a\u0968" = Devanagari 42)
        test("ci", "(?i)[a-z]+", "AsHa");                     // ci: AsHa=true
        String hindi42 = "\u096a\u0968";
        test("ascii \\d", "\\d+", hindi42);                  // ascii \d: <non-ascii>=false
        test("unicode \\d", "(?U)\\d+", hindi42);            // unicode \d: <non-ascii>=true
        String raviHindi = "\u0930\u0935\u093f";              // "Ravi" in Devanagari; last char is a vowel sign (a Mark)
        test("\\p{L}+", "\\p{L}+", "Ravi", raviHindi);         // \p{L}+: Ravi=true <non-ascii>=false
        test("[\\p{L}\\p{M}]+", "[\\p{L}\\p{M}]+", raviHindi);  // [\p{L}\p{M}]+: <non-ascii>=true

        // counting with a class
        long vowels = Pattern.compile("[aeiouAEIOU]").matcher("Asha Ravi").results().count();
        System.out.println("vowels: " + vowels);              // vowels: 4
    }
}
```

## Common mistakes / gotchas
- Forgetting a class matches **one** character: `"abc".matches("[a-z]")` is `false` — add `+`.
- `[^abc]` also matches newlines, digits, spaces — negation is "anything else", not "other letters".
- Writing `[a-Z]` → `PatternSyntaxException: Illegal character range` (`a` comes after `Z` in ASCII).
- `[A-z]` silently includes the six symbols between `Z` and `a` in ASCII (`[`, `\`, `]`, `^`, `_` and the backtick) — use `[A-Za-z]`.
- `\w` doesn't include letters like `é` or Hindi letters unless `UNICODE_CHARACTER_CLASS` is on.
- `\p{L}` alone fails on many Indic words because vowel signs are **marks** (`\p{M}`), not letters — use `[\p{L}\p{M}]` (my addition).
- Escaping things that don't need it inside `[ ]` is harmless, but forgetting to escape `]` or `\` breaks the pattern.

## My doubts / to revisit
- [ ] Exactly which Unicode categories does `(?U)\w` include (marks, connectors)?
- [ ] Do intersections/subtractions have a performance cost vs writing the set out?
- [ ] How do surrogate pairs (emoji) behave with `.` and `[^...]`?
