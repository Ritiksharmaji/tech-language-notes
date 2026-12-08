# LocalDate in Java

**Source:** https://www.geeksforgeeks.org/java/java-time-localdate-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.time.LocalDate` (Java 8) = a date only: **year, month, day**. No time, no zone. Think "a box on a wall calendar" — birthdays, holidays, due dates.
- Declaration: `public final class LocalDate implements Temporal, TemporalAdjuster, ChronoLocalDate, Serializable` → immutable, thread-safe, comparable (`ChronoLocalDate` extends `Comparable`).
- No public constructor; create with static factories:

| Factory | Example | Result |
|---|---|---|
| `now()` / `now(ZoneId)` / `now(Clock)` | `LocalDate.now(ZoneId.of("Asia/Kolkata"))` | today (varies) |
| `of(y, m, d)` | `LocalDate.of(2026, 2, 14)` | month as int 1–12 |
| `of(y, Month, d)` (my addition) | `LocalDate.of(2026, Month.FEBRUARY, 14)` | type-safe month |
| `ofYearDay(y, n)` | `LocalDate.ofYearDay(2026, 100)` | 100th day → 2026-04-10 |
| `ofEpochDay(n)` | `LocalDate.ofEpochDay(0)` | 1970-01-01 |
| `parse(text)` | `LocalDate.parse("2026-02-14")` | ISO `yyyy-MM-dd` only |
| `parse(text, formatter)` | `LocalDate.parse("14/02/2026", f)` | custom format |
| `from(temporal)` | `LocalDate.from(someLocalDateTime)` | extract date part |
| constants (my addition) | `LocalDate.MIN`, `MAX`, `EPOCH` (Java 9) | |

- Invalid values throw `DateTimeException` (e.g. `of(2026, 2, 30)`).
- Getters:

| Method | Returns |
|---|---|
| `getYear()`, `getMonthValue()` (1–12), `getDayOfMonth()` | `int` |
| `getMonth()` | `Month` enum (`FEBRUARY`) |
| `getDayOfWeek()` | `DayOfWeek` enum (`SATURDAY`) |
| `getDayOfYear()` | `int` 1–366 |
| `get(ChronoField)` / `getLong(ChronoField)` | `int` / `long` |

- Modify (all return a new object):
  - `plusDays/Weeks/Months/Years`, `minus...`, `plus(amount, unit)`, `plus(Period)`
  - `withDayOfMonth`, `withDayOfYear`, `withMonth`, `withYear`, `with(TemporalAdjuster)`
  - Month arithmetic **clamps to the last valid day**: Jan 31 + 1 month = Feb 28 (or 29).
- Compare / check:
  - `isBefore`, `isAfter`, `isEqual`, `equals`, `compareTo`
  - `isLeapYear()`, `lengthOfMonth()`, `lengthOfYear()`, `isSupported(field)` (e.g. `HOUR_OF_DAY` → false)
- Convert / format:
  - `atStartOfDay()` → `LocalDateTime` midnight; `atStartOfDay(zone)` → `ZonedDateTime` (handles zones where midnight doesn't exist)
  - `atTime(h, m[, s])` / `atTime(LocalTime)` → `LocalDateTime`
  - `toEpochDay()`, `format(formatter)`, `toString()` (ISO)
- Differences between dates (my addition): `Period.between(a, b)` → y/m/d parts; `ChronoUnit.DAYS.between(a, b)` → total days; `a.until(b, ChronoUnit.MONTHS)`.
- Iterating (my addition, Java 9): `start.datesUntil(end)` → `Stream<LocalDate>` (end exclusive).
- Uses: birthdays/age, subscription expiry, due dates, holidays, billing cycles, reservations.

## Example
```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoField;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.Locale;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        // creating
        LocalDate d = LocalDate.of(2026, Month.FEBRUARY, 14);
        System.out.println(d);                                        // 2026-02-14
        System.out.println(LocalDate.ofYearDay(2026, 100));           // 2026-04-10
        System.out.println(LocalDate.ofEpochDay(0));                  // 1970-01-01
        System.out.println(LocalDate.parse("2026-08-15"));            // 2026-08-15
        DateTimeFormatter in = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        System.out.println(LocalDate.parse("26/01/2027", in));        // 2027-01-26

        // getters
        System.out.println(d.getYear() + " " + d.getMonthValue() + " " + d.getDayOfMonth()); // 2026 2 14
        System.out.println(d.getMonth() + " " + d.getDayOfWeek());   // FEBRUARY SATURDAY
        System.out.println(d.getDayOfYear());                        // 45
        System.out.println(d.get(ChronoField.ALIGNED_WEEK_OF_YEAR)); // 7

        // modifying returns new objects
        LocalDate later = d.plusDays(20).plusMonths(1);
        System.out.println(later + " (original still " + d + ")");   // 2026-04-06 (original still 2026-02-14)
        System.out.println(d.withDayOfMonth(1).minusYears(1));       // 2025-02-01
        System.out.println(d.with(TemporalAdjusters.lastDayOfYear())); // 2026-12-31

        // month-end clamping
        System.out.println(LocalDate.of(2026, 1, 31).plusMonths(1)); // 2026-02-28
        System.out.println(LocalDate.of(2028, 1, 31).plusMonths(1)); // 2028-02-29

        // comparing and calendar info
        LocalDate due = LocalDate.of(2026, 3, 1);
        System.out.println(d.isBefore(due) + " " + d.isAfter(due) + " " + d.compareTo(due) ); // true false -1
        System.out.println(d.isLeapYear() + " " + d.lengthOfMonth() + " " + d.lengthOfYear()); // false 28 365
        System.out.println(d.isSupported(ChronoField.HOUR_OF_DAY));  // false

        // differences
        LocalDate birthday = LocalDate.of(1999, 7, 21);
        LocalDate today = LocalDate.of(2026, 12, 8);                  // fixed "today"
        Period age = Period.between(birthday, today);
        System.out.println("Age: " + age.getYears() + "y " + age.getMonths() + "m " + age.getDays() + "d"); // Age: 27y 4m 17d
        System.out.println(ChronoUnit.DAYS.between(d, due));         // 15

        // conversions
        System.out.println(d.atStartOfDay());                        // 2026-02-14T00:00
        System.out.println(d.atTime(18, 45));                        // 2026-02-14T18:45
        System.out.println(d.toEpochDay());                          // 20498
        System.out.println(d.format(DateTimeFormatter.ofPattern("EEE, d MMM uuuu", Locale.ENGLISH))); // Sat, 14 Feb 2026

        // iterate over a week (Java 9 datesUntil, end exclusive)
        System.out.println(d.datesUntil(d.plusDays(3)).map(LocalDate::toString)
                .collect(Collectors.joining(", ")));                 // 2026-02-14, 2026-02-15, 2026-02-16

        // invalid date
        try {
            LocalDate.of(2026, 2, 30);
        } catch (DateTimeException e) {
            System.out.println(e.getMessage());                      // Invalid date 'FEBRUARY 30'
        }

        // now() varies per run — only show something stable about it
        System.out.println(LocalDate.now().isAfter(LocalDate.of(2000, 1, 1))); // true
    }
}
```

## Common mistakes / gotchas
- `date.plusDays(5);` without assigning the result → no change (immutable).
- `LocalDate.parse("14/02/2026")` without a formatter → `DateTimeParseException` (default is ISO).
- Comparing with `==` — use `equals`/`isEqual`.
- `getMonth()` returns an enum, `getMonthValue()` an int — mixing them up in arithmetic.
- `Period.between(...).getDays()` is **not** the total day count — use `ChronoUnit.DAYS.between`.
- `LocalDate.now()` uses the JVM default zone — near midnight two servers in different zones disagree on "today".
- Default `DateTimeFormatter` uses the default `Locale` for `EEE`/`MMM` — pass `Locale.ENGLISH` if output must be stable.

## My doubts / to revisit
- [ ] Why does `atStartOfDay(ZoneId)` exist separately — which zones have no midnight on DST days?
- [ ] `ALIGNED_WEEK_OF_YEAR` vs ISO week (`IsoFields.WEEK_OF_WEEK_BASED_YEAR`).
