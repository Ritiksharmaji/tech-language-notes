# DateTimeFormatter in Java

**Source:** https://www.geeksforgeeks.org/java/java-time-format-datetimeformatterbuilder-class-in-java/
**Date studied:** 2026-12-08

> The linked GfG page is about `DateTimeFormatterBuilder` (the class that *builds* custom formatters). These notes cover the whole `java.time.format.DateTimeFormatter` class first, then the builder part from that page.

## Key points
### DateTimeFormatter (my addition — the main class)
- `java.time.format.DateTimeFormatter` (Java 8) formats date-time objects to text and parses text back. It replaces `SimpleDateFormat`, and unlike it, is **immutable and thread-safe** → keep formatters as `static final` constants.
- Two equivalent ways to use it: `date.format(f)` / `f.format(date)`, and `LocalDate.parse(text, f)` / `f.parse(text, LocalDate::from)`.
- Ways to get one:

| Kind | Example | Output for 2026-03-05T14:07:09 |
|---|---|---|
| Predefined ISO | `ISO_LOCAL_DATE`, `ISO_LOCAL_TIME`, `ISO_LOCAL_DATE_TIME`, `ISO_DATE`, `ISO_INSTANT`, `ISO_OFFSET_DATE_TIME`, `BASIC_ISO_DATE` | `2026-03-05`, `14:07:09`, `2026-03-05T14:07:09`, `20260305` |
| Other predefined | `RFC_1123_DATE_TIME` (HTTP headers) | `Thu, 5 Mar 2026 14:07:09 GMT` (for a UTC value) |
| Pattern | `ofPattern("dd/MM/uuuu HH:mm")`, `ofPattern(p, Locale)` | `05/03/2026 14:07` |
| Localized style | `ofLocalizedDate(FormatStyle.SHORT/MEDIUM/LONG/FULL)` | depends on locale + JDK's CLDR data |
| Builder | `new DateTimeFormatterBuilder()...toFormatter()` | anything |

- Common pattern letters:

| Letter | Meaning | Examples |
|---|---|---|
| `u` / `y` | year / year-of-era | `uuuu` 2026, `yy` 26 |
| `M` / `L` | month | `M` 3, `MM` 03, `MMM` Mar, `MMMM` March |
| `d` | day of month | `d` 5, `dd` 05 |
| `D` | day of year | `DDD` 064 |
| `E` | day name | `EEE` Thu, `EEEE` Thursday |
| `H` / `h` | hour 0–23 / 1–12 | `HH` 14, `hh` 02 |
| `m` / `s` / `S` | minute / second / fraction | `mm` 07, `ss` 09, `SSS` 000 |
| `a` | AM/PM | PM |
| `n` / `N` | nano-of-second / nano-of-day | |
| `VV`, `z`, `O`, `X`, `x`, `Z` | zone id / zone name / offsets | `Asia/Kolkata`, `IST`, `GMT+5:30`, `+0530` |
| `'text'`, `''` | literal text, single quote | `'at'` |
| `[ ]` | optional section | `HH:mm[:ss]` |

- Text fields (`MMM`, `EEE`, `a`) use the formatter's **Locale** — default is the JVM's locale, so pass `Locale.ENGLISH` (or the user's locale) explicitly.
- Modifiers return new formatters: `withLocale`, `withZone` (needed to format an `Instant` with a pattern), `withResolverStyle`, `withChronology`.
- **ResolverStyle**: `SMART` (default — `Feb 30` → Feb 28 for `dd`), `STRICT` (rejects invalid dates; needs `uuuu` not `yyyy`), `LENIENT` (rolls over: Feb 30 → Mar 2).
- Errors: `DateTimeParseException` on bad input (has `getErrorIndex()`); `UnsupportedTemporalTypeException` when formatting a field the object doesn't have (e.g. `HH` on a `LocalDate`).

### DateTimeFormatterBuilder (what the GfG page teaches)
- `public final class DateTimeFormatterBuilder` in `java.time.format`, one no-arg constructor. The builder is **mutable** (single-threaded use); the formatter it produces is immutable and thread-safe.
- Workflow: `new DateTimeFormatterBuilder()` → append rules → `toFormatter()` (or `toFormatter(Locale)`) → use it.
- Main methods:

| Group | Methods |
|---|---|
| Content | `appendPattern(String)`, `appendLiteral(char/String)`, `appendValue(field[, width])`, `appendValue(field, min, max, SignStyle)`, `appendText(field[, TextStyle])`, `appendFraction(field, min, max, decimalPoint)`, `append(DateTimeFormatter)`, `appendOptional(DateTimeFormatter)`, `appendOffset(pattern, noOffsetText)`, `appendZoneId()`, `appendInstant()` |
| Optional sections | `optionalStart()`, `optionalEnd()` — can be nested |
| Parsing behaviour | `parseCaseInsensitive()` / `parseCaseSensitive()`, `parseStrict()` / `parseLenient()`, `parseDefaulting(field, value)` |
| Build | `toFormatter()` (default locale, `ResolverStyle.SMART`), `toFormatter(Locale)` |

- Highlights from the page:
  - Mix pattern text with builder calls (literal prefix + `dd-MM-uuuu`).
  - Optional (nested) parts + `parseDefaulting` let one formatter parse `"2026"`, `"2026-07"` and `"2026-07-15"`.
  - `parseCaseInsensitive()` lets `"15 JUNE 2026"` parse with a `MMMM` English month.
  - Defaults: parsing is case-sensitive and strict for text; use `uuuu` + `ResolverStyle.STRICT` to reject impossible dates.
- (my addition) `parseCaseInsensitive()` only affects what is appended **after** it — order of builder calls matters.

## Example
```java
import java.time.*;
import java.time.format.*;
import java.time.temporal.ChronoField;
import java.util.Locale;

public class Main {
    // formatters are immutable + thread-safe: share them as constants
    static final DateTimeFormatter INDIAN = DateTimeFormatter.ofPattern("dd/MM/uuuu", Locale.ENGLISH);

    public static void main(String[] args) {
        LocalDateTime dt = LocalDateTime.of(2026, 3, 5, 14, 7, 9);

        // 1. predefined ISO formatters
        System.out.println(dt.format(DateTimeFormatter.ISO_LOCAL_DATE));      // 2026-03-05
        System.out.println(dt.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)); // 2026-03-05T14:07:09
        System.out.println(dt.format(DateTimeFormatter.BASIC_ISO_DATE));      // 20260305
        System.out.println(dt.atOffset(ZoneOffset.UTC).format(DateTimeFormatter.RFC_1123_DATE_TIME)); // Thu, 5 Mar 2026 14:07:09 GMT

        // 2. patterns (explicit locale for text fields)
        System.out.println(dt.format(INDIAN));                                // 05/03/2026
        DateTimeFormatter longF = DateTimeFormatter.ofPattern("EEEE, d MMMM uuuu 'at' hh:mm a", Locale.ENGLISH);
        System.out.println(dt.format(longF));                                 // Thursday, 5 March 2026 at 02:07 PM
        System.out.println(dt.format(DateTimeFormatter.ofPattern("MMMM", Locale.FRENCH))); // mars
        System.out.println(dt.format(DateTimeFormatter.ofPattern("DDD 'day of' yy"))); // 064 day of 26

        // 3. parsing
        System.out.println(LocalDate.parse("26/01/2027", INDIAN));            // 2027-01-26
        try {
            LocalDate.parse("2027/01/26", INDIAN);
        } catch (DateTimeParseException e) {
            System.out.println("bad input at index " + e.getErrorIndex());    // bad input at index 2
        }

        // 4. optional section in a pattern
        DateTimeFormatter optSec = DateTimeFormatter.ofPattern("HH:mm[:ss]");
        System.out.println(LocalTime.parse("09:15", optSec) + " " + LocalTime.parse("09:15:42", optSec)); // 09:15 09:15:42

        // 5. resolver styles: SMART (default) vs STRICT vs LENIENT
        DateTimeFormatter smart = DateTimeFormatter.ofPattern("uuuu-MM-dd");
        System.out.println(LocalDate.parse("2026-02-30", smart));             // 2026-02-28
        try {
            LocalDate.parse("2026-02-30", smart.withResolverStyle(ResolverStyle.STRICT));
        } catch (DateTimeParseException e) {
            System.out.println("STRICT rejected Feb 30");                     // STRICT rejected Feb 30
        }
        System.out.println(LocalDate.parse("2026-02-30", smart.withResolverStyle(ResolverStyle.LENIENT))); // 2026-03-02

        // 6. formatting an Instant needs a zone
        Instant instant = Instant.parse("2026-03-05T08:37:09Z");
        DateTimeFormatter withZone = DateTimeFormatter.ofPattern("dd MMM HH:mm VV", Locale.ENGLISH)
                .withZone(ZoneId.of("Asia/Kolkata"));
        System.out.println(withZone.format(instant));                         // 05 Mar 14:07 Asia/Kolkata

        // 7. formatting a field the type doesn't have
        try {
            LocalDate.of(2026, 3, 5).format(DateTimeFormatter.ofPattern("HH:mm"));
        } catch (DateTimeException e) {
            System.out.println(e.getClass().getSimpleName());                 // UnsupportedTemporalTypeException
        }

        // ===== DateTimeFormatterBuilder (the GfG page) =====
        // 8. literal + values
        DateTimeFormatter custom = new DateTimeFormatterBuilder()
                .appendLiteral("Day ")
                .appendValue(ChronoField.DAY_OF_MONTH)
                .appendLiteral(" of month ")
                .appendValue(ChronoField.MONTH_OF_YEAR, 2)
                .toFormatter();
        System.out.println(LocalDate.of(2026, 7, 4).format(custom));          // Day 4 of month 07

        // 9. nested optional parts + defaults: parse year / year-month / full date
        DateTimeFormatter flexible = new DateTimeFormatterBuilder()
                .appendPattern("uuuu")
                .optionalStart().appendPattern("-MM")
                    .optionalStart().appendPattern("-dd").optionalEnd()
                .optionalEnd()
                .parseDefaulting(ChronoField.MONTH_OF_YEAR, 1)
                .parseDefaulting(ChronoField.DAY_OF_MONTH, 1)
                .toFormatter();
        System.out.println(LocalDate.parse("2026", flexible));                // 2026-01-01
        System.out.println(LocalDate.parse("2026-07", flexible));             // 2026-07-01
        System.out.println(LocalDate.parse("2026-07-15", flexible));          // 2026-07-15

        // 10. case-insensitive month names with a locale
        DateTimeFormatter monthName = new DateTimeFormatterBuilder()
                .parseCaseInsensitive()                       // must come BEFORE the text field
                .appendPattern("d MMMM uuuu")
                .toFormatter(Locale.ENGLISH);
        System.out.println(LocalDate.of(2026, 6, 15).format(monthName));    // 15 June 2026
        System.out.println(LocalDate.parse("15 JUNE 2026", monthName));      // 2026-06-15

        // 11. fraction + offset
        DateTimeFormatter precise = new DateTimeFormatterBuilder()
                .appendPattern("HH:mm:ss")
                .appendFraction(ChronoField.NANO_OF_SECOND, 0, 3, true)
                .appendOffset("+HH:MM", "Z")
                .toFormatter();
        System.out.println(OffsetTime.of(10, 5, 1, 250_000_000, ZoneOffset.ofHoursMinutes(5, 30)).format(precise)); // 10:05:01.25+05:30
        System.out.println(OffsetTime.of(10, 5, 1, 0, ZoneOffset.UTC).format(precise));                             // 10:05:01Z
    }
}
```

## Common mistakes / gotchas
- `YYYY` is **week-based year** — `ofPattern("YYYY-MM-dd")` prints the wrong year around 29–31 Dec. Use `uuuu` (or `yyyy`).
- `mm` = minutes, `MM` = month; `hh` = 12-hour (needs `a`), `HH` = 24-hour; `DD` = day of year, `dd` = day of month.
- Not passing a `Locale` → month/day names change with the machine's language (and some JDK versions changed English short forms via CLDR, e.g. "Sept").
- `ResolverStyle.STRICT` with `yyyy` fails to parse (needs an era `G`); use `uuuu`.
- Default `SMART` silently changes `2026-02-30` into `2026-02-28` — use `STRICT` for validation.
- Formatting an `Instant` with a pattern throws `UnsupportedTemporalTypeException: Unsupported field: YearOfEra` unless you add `withZone(...)`.
- Still using `SimpleDateFormat` as a shared static field — not thread-safe; `DateTimeFormatter` is.

## My doubts / to revisit
- [ ] How do localized styles (`FormatStyle.MEDIUM`) differ between JDK 8 (JRE data) and 9+ (CLDR)?
- [ ] When to use `appendValueReduced` (two-digit years with a base year)?
- [ ] How does `parseBest` help when the input may or may not have a zone?
