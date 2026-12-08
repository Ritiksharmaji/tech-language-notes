# Matcher Class in Java

**Source:** https://www.geeksforgeeks.org/java/matcher-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.util.regex.Matcher` runs a compiled `Pattern` against a `CharSequence` (String, StringBuilder...). It does full/partial matching, searching, reports positions, extracts groups and replaces text.
- Declaration: `public final class Matcher implements MatchResult`. **No public constructor** — get one from `pattern.matcher(input)`.
- A `Matcher` is **stateful and mutable** (current position, last match, region) → **not thread-safe**. `Pattern` is immutable and safe to share.

### Match methods
| Method | Question it answers |
|---|---|
| `matches()` | does the **entire** region match? |
| `lookingAt()` | does the region **start** with a match? (needn't reach the end) |
| `find()` | is there a **next** match after the previous one? |
| `find(int start)` | reset, then search from index `start` |

### Index methods
- `start()` — index of the first char of the match (inclusive); `end()` — index **after** the last char (exclusive). Zero-based.
- `start(int group)` / `end(int group)` and `start(String name)` / `end(String name)` for groups.
- Return **-1** for a group that didn't take part in the match; throw `IllegalStateException` if there's no current match.

### Group methods
- `group()` = `group(0)` = whole match. Capturing groups are numbered **from 1** by their opening `(` left to right.
- `group(String name)` for named groups `(?<year>\d{4})`.
- `groupCount()` — number of capturing groups, **not counting** group 0. Known from the pattern, works even before matching.
- A group that didn't participate returns `null`.
- `hitEnd()` — did the engine look at the end of input during the last match? (useful for "need more input" checks)
- `requireEnd()` — could more input turn a match into a non-match?
- `toMatchResult()` — immutable snapshot of the current match.

### Replacement methods
- `replaceAll(String)` / `replaceFirst(String)` — `$1`, `${name}` refer to groups; `\` escapes.
- `replaceAll(Function<MatchResult,String>)` (Java 9, my addition) — compute each replacement in code.
- `appendReplacement(sb, repl)` + `appendTail(sb)` — build the result step by step; Java 9 added **`StringBuilder`** overloads (the article only shows `StringBuffer`).
- `Matcher.quoteReplacement(s)` — escape `$` and `\` so a string is used literally.

### Configuration methods
- `reset()` / `reset(CharSequence)` — start over (optionally on new input).
- `pattern()` / `usePattern(Pattern)` — get / swap the pattern, keeping the position.
- `region(start, end)`, `regionStart()`, `regionEnd()` — restrict matching to part of the input.
- (my addition) `results()` (Java 9) — `Stream<MatchResult>` of all matches; `useAnchoringBounds`, `useTransparentBounds` for regions.

## Example
```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        // 1. matches vs lookingAt vs find
        Pattern word = Pattern.compile("Java");
        Matcher m = word.matcher("Java and JavaScript");
        System.out.println(m.matches());     // false  (whole string isn't "Java")
        System.out.println(m.lookingAt());   // true   (starts with "Java")
        m.reset();
        int n = 0;
        while (m.find()) n++;
        System.out.println(n);               // 2

        // 2. groups, positions, named groups
        Pattern date = Pattern.compile("(?<day>\\d{2})-(?<month>\\d{2})-(\\d{4})");
        Matcher d = date.matcher("Joined on 08-12-2026, renewed 01-01-2027");
        System.out.println(d.groupCount());  // 3
        while (d.find()) {
            System.out.println(d.group() + " day=" + d.group("day") + " year=" + d.group(3)
                    + " [" + d.start() + "," + d.end() + ")");
        }
        // 08-12-2026 day=08 year=2026 [10,20)
        // 01-01-2027 day=01 year=2027 [30,40)

        // 3. optional group that didn't participate -> null and -1
        Matcher opt = Pattern.compile("(\\d+)(kg)?").matcher("25");
        if (opt.matches()) {
            System.out.println(opt.group(2) + " " + opt.start(2)); // null -1
        }

        // 4. no match yet -> IllegalStateException
        Matcher none = word.matcher("Python");
        try {
            none.group();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());                    // No match found
        }

        // 5. replacements
        Matcher dm = date.matcher("Due 08-12-2026");
        System.out.println(dm.replaceAll("$3/${month}/${day}"));   // Due 2026/12/08
        Matcher prices = Pattern.compile("\\d+").matcher("pen 10, book 250");
        System.out.println(prices.replaceAll(r -> String.valueOf(Integer.parseInt(r.group()) * 2))); // pen 20, book 500
        System.out.println(Pattern.compile("cost").matcher("cost").replaceAll(Matcher.quoteReplacement("$5"))); // $5

        // 6. appendReplacement / appendTail with StringBuilder (Java 9+)
        Matcher names = Pattern.compile("\\b[a-z]").matcher("asha and ravi");
        StringBuilder sb = new StringBuilder();
        while (names.find()) names.appendReplacement(sb, names.group().toUpperCase());
        names.appendTail(sb);
        System.out.println(sb);                                    // Asha And Ravi

        // 7. region: only look at part of the input
        Matcher reg = Pattern.compile("\\d").matcher("a1b2c3");
        reg.region(2, 6);
        System.out.println(reg.results().map(r -> r.group()).collect(Collectors.joining(","))); // 2,3

        // 8. hitEnd: could more input extend the match?
        Matcher partial = Pattern.compile("hello").matcher("hel");
        System.out.println(partial.matches() + " " + partial.hitEnd()); // false true
    }
}
```

## Common mistakes / gotchas
- Calling `group()`/`start()` without a successful `matches()`/`find()`/`lookingAt()` first → `IllegalStateException`.
- After `matches()` returns false, a following `find()` continues from an unexpected position — call `reset()` between styles of matching.
- `groupCount()` doesn't include group 0, so loop `for (i = 0; i <= groupCount(); i++)`.
- `(?:...)` groups are **not** counted; only capturing `( )` and named groups are.
- Replacement strings with `$` from user input → `IllegalArgumentException` / wrong groups; use `quoteReplacement`.
- Sharing a `Matcher` between threads — create one per thread/use (they're cheap).

## My doubts / to revisit
- [ ] Practical use of `hitEnd()` / `requireEnd()` in tokenizers?
- [ ] Difference between transparent and anchoring bounds with `region()`?
- [ ] Is `results()` lazy, and what happens if I modify the matcher while streaming?
