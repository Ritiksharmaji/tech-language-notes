# Regex Quantifiers in Java

**Source:** https://www.geeksforgeeks.org/java/quantifiers-in-java/
**Date studied:** 2026-12-08

## Key points
- A **quantifier** says **how many times** the item before it may repeat. The item can be a single char, a character class, or a group: `a+`, `[0-9]{3}`, `(ab)*`.
- Basic quantifiers:

| Quantifier | Meaning | Example | Matches |
|---|---|---|---|
| `X*` | zero or more | `ab*` | `a`, `ab`, `abbb` |
| `X+` | one or more | `ab+` | `ab`, `abbb` (not `a`) |
| `X?` | zero or one (optional) | `colou?r` | `color`, `colour` |
| `X{n}` | exactly n | `\d{4}` | `2026` |
| `X{n,}` | at least n | `\d{2,}` | `12`, `12345` |
| `X{n,m}` | between n and m (inclusive) | `[a-z]{3,5}` | `asha`, `ravi` |

- The article's idea: `0*\d` matches `"0007"` — `0*` takes `000`, `\d` takes `7`. On `"000"` it still matches: greedy `0*` first takes all three zeros, `\d` then fails, so the engine **backtracks** (gives one `0` back) for `\d` (my addition).
- Three **modes** for every quantifier:

| Mode | Syntax | Behaviour |
|---|---|---|
| **Greedy** (default) | `X*`, `X+`, `X?`, `X{n,m}` | take as **much** as possible, then **backtrack** (give back) if the rest fails |
| **Reluctant / lazy** | `X*?`, `X+?`, `X??`, `X{n,m}?` | take as **little** as possible, grow only if needed |
| **Possessive** | `X*+`, `X++`, `X?+`, `X{n,m}++` | take as much as possible and **never give back** |

- Greedy vs lazy on HTML-like text: `<.+>` on `<b>Hi</b>` matches the **whole** string; `<.+?>` matches `<b>` then `</b>`.
- Possessive can make a match **fail**: `a+a` matches `"aaaa"` (greedy gives back one `a`), but `a++a` doesn't (nothing is given back for the final `a`).
- Possessive quantifiers (and **atomic groups** `(?>...)`, my addition) avoid useless backtracking → faster failures, protection against catastrophic backtracking.
- Quantifiers apply to the **one** item just before them: `ab+` repeats only `b`; use a group `(ab)+` to repeat both.
- `x{,3}` is **not** "up to 3" in Java — it throws `PatternSyntaxException: Illegal repetition` (my addition). Write `x{0,3}`. A literal `{` must be escaped: `"\\{"` in a Java string.
- With `find()`, a `*` pattern can produce **empty matches** (e.g. `a*` on `"bab"` finds `""`, `"a"`, `""`, `""`) (my addition).
- Prefer a **negated class** over lazy dot when you can: `<[^>]+>` is clearer and faster than `<.+?>` (my addition).

## Example
```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;
import java.util.stream.Collectors;

public class Main {
    static String all(String regex, String input) {
        Matcher m = Pattern.compile(regex).matcher(input);
        return m.results().map(r -> "[" + r.group() + "]").collect(Collectors.joining(" "));
    }

    public static void main(String[] args) {
        // basic quantifiers with matches()
        System.out.println("0007".matches("0*\\d"));            // true
        System.out.println("a".matches("ab*") + " " + "a".matches("ab+")); // true false
        System.out.println("color".matches("colou?r") + " " + "colour".matches("colou?r")); // true true
        System.out.println("411001".matches("\\d{6}"));         // true
        System.out.println("9".matches("\\d{2,}"));             // false
        System.out.println("asha".matches("[a-z]{3,5}"));       // true
        System.out.println("ababab".matches("(ab)+") + " " + "abab".matches("ab+")); // true false

        // greedy vs reluctant vs negated class
        String html = "<b>Hi</b> <i>there</i>";
        System.out.println(all("<.+>", html));                  // [<b>Hi</b> <i>there</i>]
        System.out.println(all("<.+?>", html));                 // [<b>] [</b>] [<i>] [</i>]
        System.out.println(all("<[^>]+>", html));               // [<b>] [</b>] [<i>] [</i>]

        // possessive: never gives back
        System.out.println("aaaa".matches("a+a"));              // true
        System.out.println("aaaa".matches("a++a"));             // false
        System.out.println("aaaa".matches("a+?a"));             // true

        // greedy vs reluctant with find(): how much does the first match take?
        System.out.println(all("\\d+", "12345"));               // [12345]
        System.out.println(all("\\d+?", "123"));                // [1] [2] [3]
        System.out.println(all("\\d{2,3}", "1234567"));         // [123] [456]
        System.out.println(all("\\d{2,3}?", "1234567"));        // [12] [34] [56]

        // empty matches from *
        System.out.println(all("a*", "bab"));                   // [] [a] [] []

        // x{,3} is not a valid quantifier in Java -> PatternSyntaxException
        try {
            Pattern.compile("x{,3}");
        } catch (PatternSyntaxException e) {
            System.out.println(e.getDescription());             // Illegal repetition
        }
        System.out.println("xxx".matches("x{0,3}"));            // true
    }
}
```

## Common mistakes / gotchas
- Using greedy `.*` / `.+` between delimiters and grabbing far too much — use lazy or a negated class.
- Forgetting the quantifier binds to the **previous single item** (`ab+` ≠ `(ab)+`).
- Nested quantifiers like `(a+)+` or `(\w+\s?)*$` on a long non-matching input → catastrophic backtracking (program seems to hang).
- Expecting `x{,3}` to mean "0 to 3" (it works in some other engines; Java throws `PatternSyntaxException`).
- `*` matches **zero** times too — `\d*` is satisfied by an empty string, so `find()` returns empty matches.
- Possessive quantifiers changing the result, not just speed — only use them when giving back can never help.

## My doubts / to revisit
- [ ] Which other engines (Python, JS) accept `{,n}`, and why does Java reject it?
- [ ] How do atomic groups `(?>...)` compare to possessive quantifiers?
- [ ] Measure: how slow does `(a+)+b` get on 30 `a`s in Java?
