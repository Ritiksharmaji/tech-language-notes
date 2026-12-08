# Date-Time API (java.time) in Java

**Source:** https://www.geeksforgeeks.org/java/new-date-time-api-java8/
**Date studied:** 2026-12-08

## Key points
- Java 8 added the `java.time` package (JSR-310, inspired by Joda-Time) to replace the old `java.util.Date`, `java.util.Calendar` and `java.text.SimpleDateFormat`.
- Problems with the old API it fixes (my addition — the article only says "shortcomings"):

| Old API problem | java.time answer |
|---|---|
| `Date` is mutable → not thread-safe | every class is **immutable** and thread-safe |
| `SimpleDateFormat` not thread-safe | `DateTimeFormatter` is immutable, share as a constant |
| months 0-based (`Calendar.JANUARY == 0`), years offset from 1900 in `Date` | months 1–12 (or `Month` enum), real years |
| `Date` is really an instant but prints in the local zone | separate types for "local", "zoned" and "instant" |
| no date-only or time-only type | `LocalDate`, `LocalTime` |

- Main building blocks:

| Group | Classes | Meaning |
|---|---|---|
| Local (no zone) | `LocalDate`, `LocalTime`, `LocalDateTime` | wall-calendar / wall-clock values, e.g. a birthday or "shop opens 09:00" |
| Zoned | `ZonedDateTime`, `ZoneId` (region like `Asia/Kolkata`), `ZoneOffset` (fixed like `+05:30`) | a date-time in a specific place, handles DST rules |
| Offset (my addition) | `OffsetDateTime`, `OffsetTime` | date-time + fixed offset, common in APIs/DBs |
| Machine time (my addition) | `Instant` | a point on the UTC timeline (nanos since 1970-01-01T00:00Z) |
| Amounts | `Period` (years/months/days), `Duration` (seconds/nanos) | "how long" |
| Units/fields | `ChronoUnit` (DAYS, WEEKS, MONTHS, ...), `ChronoField` | used with `plus`, `minus`, `between`, `get` |
| Adjusters | `TemporalAdjusters` | "first day of month", "next Monday", "last Friday of month" |
| Enums | `Month`, `DayOfWeek` | readable and type-safe |
| Other (my addition) | `Year`, `YearMonth`, `MonthDay`, `Clock` | partial values; `Clock` for testable "now" |
| Formatting | `DateTimeFormatter` (in `java.time.format`) | format/parse; ISO-8601 by default |

- Common design:
  - No public constructors — static factories: `now()`, `of(...)`, `parse(...)`, `from(...)`.
  - "Modifying" methods (`plusDays`, `withMonth`, ...) return **new** objects.
  - `toString()` prints ISO-8601 (`2026-03-15`, `10:30`, `2026-03-15T10:30`, `P1Y2M`, `PT5H`).
- **Same instant, different zones**: `zdt.withZoneSameInstant(ZoneId.of("Asia/Tokyo"))` converts; `withZoneSameLocal` keeps the wall time and changes the instant.
- Choosing a type (my addition): store timestamps as `Instant`/UTC; use `LocalDate` for dates without time (birthdays); use `ZonedDateTime` when a user's zone matters (meetings); use `LocalDateTime` only when the zone is truly implied.
- `now()` reads the system clock and default zone → output varies. For tests use `now(Clock.fixed(...))` (my addition).
- Interop with legacy code (my addition): `date.toInstant()`, `Date.from(instant)`, `calendar.toInstant()`, `java.sql.Date.valueOf(localDate)`.
- The article skips `Instant`, parsing details, and daylight-saving gaps/overlaps; covered briefly here and in the next notes.

## Example
```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;

public class Main {
    public static void main(String[] args) {
        // local values (fixed, so output is deterministic)
        LocalDate date = LocalDate.of(2026, 3, 15);
        LocalTime time = LocalTime.of(10, 30);
        LocalDateTime dt = LocalDateTime.of(date, time);
        System.out.println(date + " | " + time + " | " + dt);   // 2026-03-15 | 10:30 | 2026-03-15T10:30

        // formatting with a pattern
        DateTimeFormatter f = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");
        System.out.println(dt.format(f));                        // 15-03-2026 10:30

        // zones: same instant in different places
        ZonedDateTime utc = dt.atZone(ZoneOffset.UTC);
        ZonedDateTime tokyo = utc.withZoneSameInstant(ZoneId.of("Asia/Tokyo"));
        ZonedDateTime india = utc.withZoneSameInstant(ZoneId.of("Asia/Kolkata"));
        System.out.println(tokyo);                               // 2026-03-15T19:30+09:00[Asia/Tokyo]
        System.out.println(india.toLocalTime());                 // 16:00
        System.out.println(utc.toInstant().equals(tokyo.toInstant())); // true

        // Instant: machine time
        Instant epochPlus = Instant.ofEpochSecond(1_000_000_000);
        System.out.println(epochPlus);                           // 2001-09-09T01:46:40Z

        // Period and Duration
        Period p = Period.between(LocalDate.of(2025, 3, 15), date);
        Duration d = Duration.between(LocalTime.of(9, 0), LocalTime.of(14, 0));
        System.out.println(p + " " + d);                         // P1Y PT5H

        // ChronoUnit
        System.out.println(date.plus(1, ChronoUnit.WEEKS));      // 2026-03-22
        System.out.println(ChronoUnit.DAYS.between(date, LocalDate.of(2026, 12, 25))); // 285

        // TemporalAdjusters
        System.out.println(date.with(TemporalAdjusters.firstDayOfMonth()));          // 2026-03-01
        System.out.println(date.with(TemporalAdjusters.lastDayOfMonth()));           // 2026-03-31
        System.out.println(date.with(TemporalAdjusters.next(DayOfWeek.MONDAY)));     // 2026-03-16
        System.out.println(date.with(TemporalAdjusters.lastInMonth(DayOfWeek.FRIDAY))); // 2026-03-27

        // immutability: the original never changes
        date.plusDays(100);
        System.out.println(date);                                // 2026-03-15

        // DST gap (my addition): 2026-03-08 02:30 does not exist in New York
        ZonedDateTime gap = LocalDateTime.of(2026, 3, 8, 2, 30).atZone(ZoneId.of("America/New_York"));
        System.out.println(gap);                                 // 2026-03-08T03:30-04:00[America/New_York]

        // testable "now" with a fixed Clock
        Clock fixed = Clock.fixed(Instant.parse("2026-12-08T06:00:00Z"), ZoneId.of("Asia/Kolkata"));
        System.out.println(LocalDateTime.now(fixed));            // 2026-12-08T11:30

        // real now() varies every run -> not printed exactly
        System.out.println(LocalDate.now().getYear() > 2000);    // true
    }
}
```

## Common mistakes / gotchas
- Using `LocalDateTime` for timestamps of events across zones — it has no zone, so it can't represent an instant. Use `Instant` / `ZonedDateTime`.
- Ignoring the return value: `date.plusDays(1);` alone does nothing.
- `ZoneId.of("IST")` ❌ — 3-letter IDs are ambiguous; use region IDs (`Asia/Kolkata`) or `ZoneId.of("IST", ZoneId.SHORT_IDS)`.
- Mixing old and new APIs without conversion methods.
- Daylight-saving gaps/overlaps: a local time may not exist or may exist twice; `atZone` silently shifts forward in gaps.
- Calling `now()` all over business code makes it untestable — inject a `Clock`.

## My doubts / to revisit
- [ ] How does the JDK update its time-zone database (tzdata updater)?
- [ ] `OffsetDateTime` vs `ZonedDateTime` — which one to use with JDBC / JSON?
- [ ] Non-ISO chronologies (`HijrahDate`, `JapaneseDate`) — when are they needed?
