# LocalTime in Java

**Source:** https://www.geeksforgeeks.org/java/java-time-localtime-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.time.LocalTime` (Java 8) = a **time of day** only: hour, minute, second, nanosecond. No date, no zone. E.g. "office opens at 09:30", an alarm, a class slot.
- Declaration: `public final class LocalTime implements Temporal, TemporalAdjuster, Comparable<LocalTime>, Serializable` → immutable, thread-safe.
- Range is `00:00` to `23:59:59.999999999`. Arithmetic **wraps around midnight** (23:00 + 2h = 01:00) — no date to carry into (my addition, important!).
- Creating (no public constructor):

| Factory | Example | Result |
|---|---|---|
| `now()` / `now(ZoneId)` / `now(Clock)` | `LocalTime.now()` | varies |
| `of(h, m)`, `of(h, m, s)`, `of(h, m, s, nanos)` | `LocalTime.of(9, 30)` | `09:30` |
| `ofSecondOfDay(n)` | `LocalTime.ofSecondOfDay(3661)` | `01:01:01` |
| `ofNanoOfDay(n)` | `LocalTime.ofNanoOfDay(1_000_000_000L)` | `00:00:01` |
| `parse(text)` / `parse(text, formatter)` | `LocalTime.parse("18:05")` | `18:05` |
| constants (my addition) | `MIDNIGHT` / `MIN` (`00:00`), `NOON` (`12:00`), `MAX` (`23:59:59.999999999`) | |

- Getters: `getHour()` (0–23), `getMinute()`, `getSecond()` (0–59), `getNano()`, `get(ChronoField)`, `getLong(ChronoField)`.
- Modify (new object each time): `plusHours/Minutes/Seconds/Nanos`, `minus...`, `withHour/Minute/Second/Nano`, `plus(Duration)`, `truncatedTo(ChronoUnit.MINUTES)` (my addition).
- Compare: `isBefore`, `isAfter`, `equals`, `compareTo`.
- Convert / format:
  - `atDate(LocalDate)` → `LocalDateTime`
  - `atOffset(ZoneOffset)` → `OffsetTime`
  - `toSecondOfDay()`, `toNanoOfDay()` — counts since midnight
  - `format(formatter)`, `toString()` (ISO: `HH:mm`, seconds/nanos printed **only if non-zero**)
- Time between two times: `Duration.between(t1, t2)` or `ChronoUnit.MINUTES.between(t1, t2)`; negative if `t2` is earlier (my addition).
- "Is the shop open?" check spanning midnight needs special handling because 22:00–02:00 isn't a normal range (my addition, shown below).

## Example
```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoField;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class Main {
    // open-hours check that also works when the range crosses midnight
    static boolean isOpen(LocalTime open, LocalTime close, LocalTime t) {
        if (open.isBefore(close)) return !t.isBefore(open) && t.isBefore(close);
        return !t.isBefore(open) || t.isBefore(close);   // e.g. 22:00 -> 02:00
    }

    public static void main(String[] args) {
        // creating
        LocalTime start = LocalTime.of(9, 30);
        System.out.println(start);                                   // 09:30
        System.out.println(LocalTime.of(9, 30, 15, 500_000_000));    // 09:30:15.500
        System.out.println(LocalTime.ofSecondOfDay(3661));           // 01:01:01
        System.out.println(LocalTime.parse("18:05:30"));             // 18:05:30
        System.out.println(LocalTime.NOON + " " + LocalTime.MIDNIGHT + " " + LocalTime.MAX); // 12:00 00:00 23:59:59.999999999

        // getters
        LocalTime t = LocalTime.parse("14:45:20");
        System.out.println(t.getHour() + ":" + t.getMinute() + ":" + t.getSecond()); // 14:45:20
        System.out.println(t.get(ChronoField.MINUTE_OF_DAY));        // 885

        // modifying (immutable) + wrap-around at midnight
        System.out.println(t.plusMinutes(30));                       // 15:15:20
        System.out.println(t.withSecond(0).minusHours(2));           // 12:45
        System.out.println(LocalTime.of(23, 0).plusHours(2));        // 01:00
        System.out.println(t.truncatedTo(ChronoUnit.HOURS));         // 14:00
        System.out.println(t);                                       // 14:45:20  (unchanged)

        // comparing
        System.out.println(start.isBefore(t) + " " + start.isAfter(t)); // true false
        System.out.println(start.compareTo(t) < 0);                  // true

        // differences
        System.out.println(Duration.between(start, t));              // PT5H15M20S
        System.out.println(ChronoUnit.MINUTES.between(t, start));    // -315

        // open-hours logic
        System.out.println(isOpen(LocalTime.of(9, 0), LocalTime.of(18, 0), LocalTime.of(12, 0)));  // true
        System.out.println(isOpen(LocalTime.of(22, 0), LocalTime.of(2, 0), LocalTime.of(1, 0)));    // true
        System.out.println(isOpen(LocalTime.of(22, 0), LocalTime.of(2, 0), LocalTime.of(12, 0)));   // false

        // conversions and formatting
        System.out.println(start.atDate(LocalDate.of(2026, 12, 8)));  // 2026-12-08T09:30
        System.out.println(start.atOffset(ZoneOffset.ofHoursMinutes(5, 30))); // 09:30+05:30
        System.out.println(start.toSecondOfDay());                    // 34200
        DateTimeFormatter twelveHour = DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);
        System.out.println(t.format(twelveHour));                     // 02:45 PM
        System.out.println(LocalTime.parse("07:05 AM", twelveHour));  // 07:05

        // invalid value
        try {
            LocalTime.of(24, 0);
        } catch (DateTimeException e) {
            System.out.println(e.getMessage()); // Invalid value for HourOfDay (valid values 0 - 23): 24
        }

        // now() varies each run -> only a stable property is printed
        LocalTime now = LocalTime.now();
        System.out.println(!now.isAfter(LocalTime.MAX));              // true
    }
}
```

## Common mistakes / gotchas
- Expecting `23:00 + 2h` to move to the next day — `LocalTime` just wraps; use `LocalDateTime` if the day matters.
- `toString()` hides zero seconds (`09:30`, not `09:30:00`) — use a formatter for a fixed layout.
- `HH` (0–23) vs `hh` (1–12, needs `a` for AM/PM); `a` text depends on locale.
- `LocalTime.of(24, 0)` is invalid; use `LocalTime.MAX` or `LocalTime.MIDNIGHT` of the next day.
- Business hours that cross midnight need two-sided comparison, not `isAfter(open) && isBefore(close)`.

## My doubts / to revisit
- [ ] How precise is `LocalTime.now()` on different OSes (micro vs nano)?
- [ ] Is `OffsetTime` ever useful in practice without a date?
