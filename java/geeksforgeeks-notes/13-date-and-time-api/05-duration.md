# Duration in Java

**Source:** https://www.geeksforgeeks.org/java/duration-ofminuteslong-method-in-java-with-examples/
**Date studied:** 2026-12-08

> The linked GfG page only covers one factory method, `Duration.ofMinutes(long)`. These notes cover the whole `java.time.Duration` class; the page's content is the "ofMinutes" part below.

## Key points
- `java.time.Duration` (Java 8) is an **exact, time-based amount**: stored as `seconds` (long) + `nanos` (0–999,999,999). A "day" in a Duration is always exactly 24 h. Immutable, thread-safe, `final`, implements `TemporalAmount`, `Comparable<Duration>`, `Serializable`.
- Use it for elapsed time, timeouts, delays, rate limits; use `Period` for calendar amounts ("1 month", "2 years").
- **From the GfG page — `ofMinutes(long minutes)`:**
  - `public static Duration ofMinutes(long minutes)` → minutes × 60 seconds.
  - Accepts positive, zero and negative values: `ofMinutes(5).getSeconds()` = 300, `ofMinutes(-15).getSeconds()` = -900.
  - Throws `ArithmeticException` if the value overflows the seconds range.
  - Companions mentioned: `getSeconds()`, `toMinutes()`, `toHours()`, `plus`, `minus`, `isNegative()`, `isZero()`.
- Creating (my addition — the rest of the class):

| Factory | Example | `toString()` |
|---|---|---|
| `ofDays/ofHours/ofMinutes` | `Duration.ofHours(2)` | `PT2H` |
| `ofSeconds(s)`, `ofSeconds(s, nanoAdj)` | `Duration.ofSeconds(90)` | `PT1M30S` |
| `ofMillis`, `ofNanos` | `Duration.ofMillis(1500)` | `PT1.5S` |
| `of(amount, unit)` | `Duration.of(3, ChronoUnit.HALF_DAYS)` | `PT36H` |
| `between(start, end)` | between two `LocalTime`/`LocalDateTime`/`Instant` | |
| `parse(text)` | `Duration.parse("PT1H30M")`, `"P2DT3H"` | |
| `Duration.ZERO` | | `PT0S` |

- ISO-8601 format: `PnDTnHnMn.nS`. `toString()` never prints days — 48 h prints as `PT48H`.
- Reading values:

| Method | Meaning |
|---|---|
| `getSeconds()` / `getNano()` | raw stored parts |
| `toDays()`, `toHours()`, `toMinutes()`, `toSeconds()` (9), `toMillis()`, `toNanos()` | **total** in that unit (truncated) |
| `toDaysPart()`, `toHoursPart()`, `toMinutesPart()`, `toSecondsPart()`, `toMillisPart()` (Java 9) | the component for "1h 5m 3s" display |
| `isZero()`, `isNegative()`, `isPositive()` (Java 18) | sign checks |
| `compareTo`, `equals` | ordering / equality |

- Arithmetic (new object each time): `plus(d)`, `minus(d)`, `plusHours/Minutes/Seconds/Millis/Nanos/Days`, `multipliedBy(n)`, `dividedBy(n)`, `dividedBy(Duration)` (9) → how many fit, `negated()`, `abs()`, `withSeconds`, `withNanos`, `truncatedTo(unit)` (9).
- Applying: `localDateTime.plus(duration)`, `instant.plus(duration)`, `time.minus(duration)`. Adding a Duration to a `LocalDate` fails — dates don't have seconds (`UnsupportedTemporalTypeException`).
- Measuring code: `Duration.between(Instant.now(), ...)` or `System.nanoTime()`; results vary per run.
- Across DST in a `ZonedDateTime`, `plus(Duration.ofDays(1))` adds exactly 24 h, while `plusDays(1)` / `Period.ofDays(1)` keeps the same wall-clock time.

## Example
```java
import java.time.*;
import java.time.temporal.ChronoUnit;

public class Main {
    static String pretty(Duration d) {           // human-friendly using the Java 9 *Part methods
        return d.toHoursPart() + "h " + d.toMinutesPart() + "m " + d.toSecondsPart() + "s";
    }

    public static void main(String[] args) {
        // --- the GfG page: ofMinutes(long) ---
        Duration ten = Duration.ofMinutes(10);
        System.out.println(ten + " " + ten.toMinutes() + " " + ten.getSeconds()); // PT10M 10 600
        Duration back = Duration.ofMinutes(-15);
        System.out.println(back + " " + back.getSeconds() + " " + back.isNegative()); // PT-15M -900 true
        System.out.println(Duration.ofMinutes(0).isZero());                // true
        try {
            Duration.ofMinutes(Long.MAX_VALUE);
        } catch (ArithmeticException e) {
            System.out.println("overflow: " + e.getMessage());             // overflow: long overflow
        }

        // --- other factories ---
        System.out.println(Duration.ofHours(2));                            // PT2H
        System.out.println(Duration.ofSeconds(90));                         // PT1M30S
        System.out.println(Duration.ofMillis(1500));                        // PT1.5S
        System.out.println(Duration.of(3, ChronoUnit.HALF_DAYS));           // PT36H
        System.out.println(Duration.ofDays(2));                             // PT48H
        System.out.println(Duration.parse("P1DT2H30M").toMinutes());        // 1590

        // --- between ---
        Duration shift = Duration.between(LocalTime.of(9, 15), LocalTime.of(17, 45, 30));
        System.out.println(shift + " -> " + pretty(shift));                // PT8H30M30S -> 8h 30m 30s
        System.out.println(shift.toHours() + " " + shift.toMinutes());     // 8 510

        // --- arithmetic ---
        Duration total = shift.multipliedBy(5).plusMinutes(45);
        System.out.println(total + " = " + total.toDaysPart() + "d " + pretty(total)); // PT43H17M30S = 1d 19h 17m 30s
        System.out.println(total.dividedBy(Duration.ofHours(8)));          // 5
        System.out.println(Duration.ofMinutes(7).dividedBy(2));            // PT3M30S
        System.out.println(back.abs().compareTo(ten) > 0);                 // true

        // --- applying to date-times ---
        LocalDateTime start = LocalDateTime.of(2026, 12, 8, 22, 0);
        System.out.println(start.plus(Duration.ofMinutes(150)));           // 2026-12-09T00:30
        try {
            LocalDate.of(2026, 12, 8).plus(Duration.ofHours(1));
        } catch (java.time.temporal.UnsupportedTemporalTypeException e) {
            System.out.println("LocalDate + Duration -> " + e.getMessage()); // LocalDate + Duration -> Unsupported unit: Seconds
        }

        // --- Duration vs plusDays across DST (New York, 2026-03-08) ---
        ZonedDateTime beforeDst = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ZoneId.of("America/New_York"));
        System.out.println(beforeDst.plus(Duration.ofDays(1)).toLocalTime()); // 13:00  (exactly 24h later)
        System.out.println(beforeDst.plusDays(1).toLocalTime());            // 12:00  (same wall clock)

        // --- measuring elapsed time: value varies every run ---
        Instant t0 = Instant.now();
        long sum = 0;
        for (int i = 0; i < 1_000_000; i++) sum += i;
        Duration took = Duration.between(t0, Instant.now());
        System.out.println(sum + " computed, took negative? " + took.isNegative()); // 499999500000 computed, took negative? false
    }
}
```

## Common mistakes / gotchas
- `toMinutes()` is the **total** minutes (truncated), not the "minutes part" — use `toMinutesPart()` for display.
- `getSeconds()` of a negative duration with nanos can be surprising: `-0.5s` is stored as seconds = -1, nanos = 500,000,000.
- Duration for months/years doesn't exist (`Duration.of(1, ChronoUnit.MONTHS)` → `UnsupportedTemporalTypeException`: estimated duration) — use `Period`.
- Adding a Duration to `LocalDate` fails; to a `ZonedDateTime` it's exact time, not calendar days.
- `Thread.sleep(Duration)` exists only since Java 19; on 17 use `Thread.sleep(d.toMillis())`.

## My doubts / to revisit
- [ ] Why does `toString()` never show days (`PT48H` not `P2D`) while `parse("P2D")` works?
- [ ] `Instant.now()` vs `System.nanoTime()` for benchmarking accuracy.
