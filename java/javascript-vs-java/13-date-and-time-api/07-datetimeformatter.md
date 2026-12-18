# DateTimeFormatter — JavaScript vs Java

> Companion to [07-datetimeformatter.md](../../geeksforgeeks-notes/13-date-and-time-api/07-datetimeformatter.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| ISO text | `toISOString()` (always UTC, with ms and `Z`) | `toString()` / `ISO_LOCAL_DATE`, `ISO_LOCAL_DATE_TIME`, ... |
| Custom pattern like `dd/MM/yyyy` | no pattern strings — use `Intl` options or `formatToParts` / `padStart` | `DateTimeFormatter.ofPattern("dd/MM/uuuu")` |
| Locale-aware styles | `Intl.DateTimeFormat(locale, { dateStyle })` | `ofLocalizedDate(FormatStyle.X).withLocale(...)` |
| Zone for display | `timeZone` option | zone is part of the value (`ZonedDateTime`), or `withZone` |
| Parsing custom text | not built in (only ISO-ish strings) | `LocalDate.parse(text, formatter)` |
| Reuse | create one `Intl.DateTimeFormat` and reuse it | formatter is immutable, share as a constant |
| Builder | — | `DateTimeFormatterBuilder` |

All examples use the moment **2026-03-05 14:07:09** (a Thursday).

## 1. ISO formats

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 2, 5, 14, 7, 9));
console.log(d.toISOString());              // 2026-03-05T14:07:09.000Z
console.log(d.toISOString().slice(0, 10)); // 2026-03-05
console.log(d.toISOString().slice(11, 19)); // 14:07:09
console.log(d.toUTCString());              // Thu, 05 Mar 2026 14:07:09 GMT
```

**Java**
```java
import java.time.*;
import java.time.format.DateTimeFormatter;

LocalDateTime t = LocalDateTime.of(2026, 3, 5, 14, 7, 9);
System.out.println(t);                                                  // 2026-03-05T14:07:09
System.out.println(t.format(DateTimeFormatter.ISO_LOCAL_DATE));         // 2026-03-05
System.out.println(t.format(DateTimeFormatter.ISO_LOCAL_TIME));         // 14:07:09
System.out.println(t.format(DateTimeFormatter.BASIC_ISO_DATE));         // 20260305
System.out.println(t.atZone(ZoneOffset.UTC).format(DateTimeFormatter.RFC_1123_DATE_TIME)); // Thu, 5 Mar 2026 14:07:09 GMT
```

**What changed:** JS has two fixed outputs and you slice strings for parts. Java has a constant for each standard format and `toString()` is already ISO.

## 2. Custom patterns

**JavaScript**
```js
// No "dd/MM/yyyy HH:mm" pattern support — assemble it from parts
const d = new Date(Date.UTC(2026, 2, 5, 14, 7, 9));
const p2 = (n) => String(n).padStart(2, "0");
const out = `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
console.log(out);   // 05/03/2026 14:07

// Or let Intl do it with options + a fixed locale and zone
const f = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
console.log(f.format(d)); // 05/03/2026, 14:07
```

**Java**
```java
import java.time.*;
import java.time.format.DateTimeFormatter;

LocalDateTime t = LocalDateTime.of(2026, 3, 5, 14, 7, 9);

System.out.println(t.format(DateTimeFormatter.ofPattern("dd/MM/uuuu HH:mm")));            // 05/03/2026 14:07
System.out.println(t.format(DateTimeFormatter.ofPattern("EEE, d MMM yy", Locale.ENGLISH))); // Thu, 5 Mar 26
System.out.println(t.format(DateTimeFormatter.ofPattern("EEEE 'at' hh:mm a", Locale.ENGLISH))); // Thursday at 02:07 PM
System.out.println(t.format(DateTimeFormatter.ofPattern("DDD")));                         // 064
```

**What changed:** Java reads a pattern string (`dd`, `MM`, `uuuu`, `HH`, `EEE`, `'literal'`). JS has no pattern language — you either pad numbers yourself or describe the parts as `Intl` options.

## 3. Locale-aware styles

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 2, 5, 14, 7, 9));
for (const locale of ["en-US", "en-GB", "de-DE"]) {
  console.log(locale, new Intl.DateTimeFormat(locale, { timeZone: "UTC", dateStyle: "long" }).format(d));
}
// en-US March 5, 2026
// en-GB 5 March 2026
// de-DE 5. März 2026
```

**Java**
```java
import java.time.*;
import java.time.format.*;

LocalDate d = LocalDate.of(2026, 3, 5);
DateTimeFormatter longStyle = DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG);

for (Locale locale : List.of(Locale.US, Locale.UK, Locale.GERMANY)) {
    System.out.println(locale + " " + d.format(longStyle.withLocale(locale)));
}
// en_US March 5, 2026
// en_GB 5 March 2026
// de_DE 5. März 2026
```

**What changed:** same idea, different spelling — `dateStyle: "long"` vs `FormatStyle.LONG`. Both get their texts from CLDR data, so exact output can differ slightly between Node / JDK versions.

## 4. Time zones in formatting

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 2, 5, 8, 37, 9));
const f = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "long",
});
console.log(f.format(d));                    // 5 Mar 2026, 14:07:09 GMT+5:30
console.log(f.resolvedOptions().timeZone);   // Asia/Calcutta  (Node's ICU reports the older alias name)
```

**Java**
```java
import java.time.*;
import java.time.format.DateTimeFormatter;

Instant i = Instant.parse("2026-03-05T08:37:09Z");
ZonedDateTime z = i.atZone(ZoneId.of("Asia/Kolkata"));

System.out.println(z.format(DateTimeFormatter.ofPattern("d MMM uuuu, HH:mm:ss xxx VV", Locale.ENGLISH))); // 5 Mar 2026, 14:07:09 +05:30 Asia/Kolkata
System.out.println(z.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));    // 2026-03-05T14:07:09+05:30

// An Instant has no zone — the formatter must supply one
DateTimeFormatter f = DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneId.of("Asia/Kolkata"));
System.out.println(f.format(i));             // 14:07
```

**What changed:** in JS the zone is a formatter option. In Java the value usually carries the zone (`ZonedDateTime`); for an `Instant` you add one with `withZone`, otherwise formatting throws `UnsupportedTemporalTypeException`.

## 5. Parsing custom text

**JavaScript**
```js
// Only ISO-like strings are reliably parsed — custom text needs manual work
const text = "05/03/2026";
const [dd, mm, yyyy] = text.split("/").map(Number);
const d = new Date(Date.UTC(yyyy, mm - 1, dd));
console.log(d.toISOString().slice(0, 10));            // 2026-03-05

console.log(Number.isNaN(new Date("not a date").getTime())); // true  (invalid Date, no error)
```

**Java**
```java
import java.time.*;
import java.time.format.*;

DateTimeFormatter f = DateTimeFormatter.ofPattern("dd/MM/uuuu");
System.out.println(LocalDate.parse("05/03/2026", f));     // 2026-03-05

try {
    LocalDate.parse("not a date", f);
} catch (DateTimeParseException e) {
    System.out.println(e.getMessage());                   // Text 'not a date' could not be parsed at index 0
}

DateTimeFormatter strict = f.withResolverStyle(ResolverStyle.STRICT);
try {
    LocalDate.parse("31/02/2026", strict);
} catch (DateTimeParseException e) {
    System.out.println("strict: rejected 31/02/2026");    // strict: rejected 31/02/2026
}
```

**What changed:** the same formatter that prints also parses, and bad input throws `DateTimeParseException`. JS has no custom parser and returns an "Invalid Date" object instead of throwing.

## 6. Building a formatter piece by piece

**JavaScript**
```js
// formatToParts is the closest thing to a builder: pick the pieces you want
const d = new Date(Date.UTC(2026, 2, 5, 14, 7, 9));
const parts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", year: "numeric", month: "short", day: "2-digit",
}).formatToParts(d);
const get = (type) => parts.find((p) => p.type === type).value;
console.log(`${get("year")}-${get("month").toUpperCase()}-${get("day")}`); // 2026-MAR-05
```

**Java**
```java
import java.time.*;
import java.time.format.*;
import java.time.temporal.ChronoField;

DateTimeFormatter f = new DateTimeFormatterBuilder().
        appendValue(ChronoField.YEAR, 4).
        appendLiteral('-').
        parseCaseInsensitive().
        appendPattern("MMM").
        appendLiteral('-').
        appendValue(ChronoField.DAY_OF_MONTH, 2).
        optionalStart().appendLiteral(' ').appendPattern("HH:mm").optionalEnd().
        toFormatter(Locale.ENGLISH);

System.out.println(LocalDate.of(2026, 3, 5).format(f));            // 2026-Mar-05
System.out.println(LocalDate.parse("2026-MAR-05", f));             // 2026-03-05  (case-insensitive)
System.out.println(LocalDateTime.parse("2026-Mar-05 14:07", f));   // 2026-03-05T14:07
```

**What changed:** Java's builder makes formatters that both print and parse, with optional sections and case rules. JS's `formatToParts` only helps with output.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| ISO | `toISOString()` | `toString()`, `ISO_*` constants |
| `dd/MM/yyyy` | `padStart` or `Intl` options | `ofPattern("dd/MM/uuuu")` |
| Locale style | `Intl.DateTimeFormat(loc, { dateStyle })` | `ofLocalizedDate(FormatStyle.X).withLocale(loc)` |
| Zone | `timeZone` option | zoned value, or `withZone` |
| Parse custom text | split by hand | `LocalDate.parse(text, f)` |
| Bad input | Invalid Date (`NaN`) | `DateTimeParseException` |
| Assemble pieces | `formatToParts` | `DateTimeFormatterBuilder` |
