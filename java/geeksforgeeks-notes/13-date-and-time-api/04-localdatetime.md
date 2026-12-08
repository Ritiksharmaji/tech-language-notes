# LocalDateTime in Java

**Source:** https://www.geeksforgeeks.org/java/java-time-localdatetime-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.time.LocalDateTime` (Java 8) = **date + time**, without a zone or offset. Internally it's just a `LocalDate` plus a `LocalTime`.
- Declaration: `public final class LocalDateTime implements Temporal, TemporalAdjuster, ChronoLocalDateTime<LocalDate>, Serializable` → immutable, thread-safe.
- Important (my addition): because it has **no zone**, a `LocalDateTime` is **not an instant**. "2026-03-08T02:30" means different moments in Pune and New York (and doesn't exist at all in New York that day). Use it for local schedules; use `ZonedDateTime`/`Instant` for real event timestamps.
- Creating:

| Factory | Example |
|---|---|
| `now()` / `now(ZoneId)` / `now(Clock)` | current wall-clock date-time (varies) |
| `of(y, m, d, h, min[, s[, nanos]])` | `LocalDateTime.of(2026, 12, 8, 17, 30)` — month as int or `Month` |
| `of(LocalDate, LocalTime)` | combine parts |
| `parse(text)` / `parse(text, formatter)` | `LocalDateTime.parse("2026-12-08T17:30")` (ISO uses `T`) |
| `from(temporal)` | e.g. from a `ZonedDateTime` |
| `date.atTime(...)` / `time.atDate(...)` / `date.atStartOfDay()` (my addition) | build from a part |
| `ofEpochSecond(sec, nanos, offset)`, `ofInstant(instant, zone)` (Java 9) (my addition) | from machine time |

- Getters: everything from both parts — `getYear`, `getMonth`/`getMonthValue`, `getDayOfMonth`, `getDayOfWeek`, `getDayOfYear`, `getHour`, `getMinute`, `getSecond`, `getNano`, `get(field)`, `getLong(field)`.
- Modify: `plusYears/Months/Weeks/Days/Hours/Minutes/Seconds/Nanos`, matching `minus...`, `withYear/Month/DayOfMonth/DayOfYear/Hour/Minute/Second/Nano`, `with(adjuster)`, `truncatedTo(unit)`. Time arithmetic **carries into the date** (23:00 + 2h → next day), unlike `LocalTime`.
- Compare: `isBefore`, `isAfter`, `isEqual`, `equals`, `compareTo`.
- Convert:

| Method | Result |
|---|---|
| `toLocalDate()`, `toLocalTime()` | the parts |
| `atZone(ZoneId)` | `ZonedDateTime` |
| `atOffset(ZoneOffset)` | `OffsetDateTime` |
| `toInstant(ZoneOffset)` (inherited from `ChronoLocalDateTime`) | `Instant` |
| `toEpochSecond(ZoneOffset)` | seconds since epoch |
| `format(formatter)` / `toString()` | text (ISO by default) |

- Parsing and formatting with the same formatter round-trips the value (as long as the pattern includes every field).
- Uses: appointment slots, local bookings, shop schedules, log display in a known zone, form inputs from `<input type="datetime-local">` (my addition).

## Example
```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        // creating
        LocalDateTime meeting = LocalDateTime.of(2026, Month.DECEMBER, 8, 17, 30);
        System.out.println(meeting);                                    // 2026-12-08T17:30
        LocalDateTime combined = LocalDateTime.of(LocalDate.of(2027, 1, 1), LocalTime.MIDNIGHT);
        System.out.println(combined);                                   // 2027-01-01T00:00
        System.out.println(LocalDateTime.parse("2026-08-15T09:00:45")); // 2026-08-15T09:00:45
        System.out.println(LocalDate.of(2026, 5, 1).atTime(8, 15));     // 2026-05-01T08:15

        // getters
        System.out.println(meeting.getDayOfWeek() + " " + meeting.getHour() + "h"); // TUESDAY 17h

        // arithmetic carries across midnight / month / year
        System.out.println(meeting.plusHours(8));                       // 2026-12-09T01:30
        System.out.println(meeting.plusDays(24).plusHours(7));          // 2027-01-02T00:30
        System.out.println(meeting.minusMonths(10));                    // 2026-02-08T17:30
        System.out.println(meeting.withMinute(0).truncatedTo(ChronoUnit.HOURS)); // 2026-12-08T17:00
        System.out.println(meeting);                                    // 2026-12-08T17:30  (unchanged)

        // comparing and differences
        LocalDateTime deadline = LocalDateTime.of(2026, 12, 10, 9, 0);
        System.out.println(meeting.isBefore(deadline));                 // true
        System.out.println(Duration.between(meeting, deadline));        // PT39H30M
        System.out.println(ChronoUnit.DAYS.between(meeting, deadline)); // 1   (complete days only)

        // parts
        System.out.println(meeting.toLocalDate() + " / " + meeting.toLocalTime()); // 2026-12-08 / 17:30

        // zone / offset / instant conversions
        ZonedDateTime inIndia = meeting.atZone(ZoneId.of("Asia/Kolkata"));
        System.out.println(inIndia);                                    // 2026-12-08T17:30+05:30[Asia/Kolkata]
        System.out.println(inIndia.withZoneSameInstant(ZoneId.of("Europe/London")).toLocalDateTime()); // 2026-12-08T12:00
        OffsetDateTime odt = meeting.atOffset(ZoneOffset.ofHours(-5));
        System.out.println(odt);                                        // 2026-12-08T17:30-05:00
        Instant instant = meeting.toInstant(ZoneOffset.UTC);
        System.out.println(instant);                                    // 2026-12-08T17:30:00Z
        System.out.println(LocalDateTime.ofInstant(instant, ZoneId.of("Asia/Tokyo"))); // 2026-12-09T02:30

        // formatting and parsing round-trip (12-hour clock)
        DateTimeFormatter f = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a", Locale.ENGLISH);
        String text = meeting.format(f);
        System.out.println(text);                                       // 08 Dec 2026, 05:30 PM
        System.out.println(LocalDateTime.parse(text, f).equals(meeting)); // true

        // same local value, different instants in different zones
        Instant inPune = meeting.atZone(ZoneId.of("Asia/Kolkata")).toInstant();
        Instant inNewYork = meeting.atZone(ZoneId.of("America/New_York")).toInstant();
        System.out.println(Duration.between(inPune, inNewYork));        // PT10H30M

        // now() changes every run -> show only a stable fact
        System.out.println(LocalDateTime.now().getYear() >= 2026);      // true
    }
}
```

## Common mistakes / gotchas
- Using `LocalDateTime` to store when something *happened* globally (logs, payments) — it loses the zone; prefer `Instant`/`OffsetDateTime`.
- ISO parse needs the `T`: `LocalDateTime.parse("2026-12-08 17:30")` ❌ `DateTimeParseException` — use a formatter with a space.
- `LocalDateTime.parse("2026-12-08")` ❌ — a date alone can't become a date-time; parse as `LocalDate` then `atStartOfDay()`.
- `ChronoUnit.DAYS.between` counts **complete** 24-hour-ish days between local date-times (truncates), not calendar date changes.
- Patterns: `mm` is minutes, `MM` is month; `hh` without `a` loses AM/PM.
- `toInstant(ZoneOffset)` needs an offset — choosing the wrong one silently shifts the instant.

## My doubts / to revisit
- [ ] How does `atZone` resolve a DST overlap (earlier vs later offset), and how to choose with `withLaterOffsetAtOverlap()`?
- [ ] Mapping `LocalDateTime` to SQL `TIMESTAMP` vs `TIMESTAMP WITH TIME ZONE`.
