# Period in Java

**Source:** https://www.geeksforgeeks.org/java/java-time-period-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.time.Period` (Java 8) is a **date-based amount**: years, months, days (three separate `int`s). Immutable, thread-safe, `final`, implements `ChronoPeriod` and `Serializable`.
- Use it for human calendar amounts: age, subscription length, "3 months notice". Months have different lengths, so a Period's real length depends on the date it's applied to.
- Creating (no public constructor):

| Factory | Example | `toString()` |
|---|---|---|
| `between(start, end)` | `Period.between(LocalDate.of(2022,1,1), LocalDate.of(2025,7,9))` | `P3Y6M8D` |
| `of(y, m, d)` | `Period.of(1, 2, 3)` | `P1Y2M3D` |
| `ofYears`, `ofMonths`, `ofDays` | `Period.ofMonths(18)` | `P18M` |
| `ofWeeks(w)` | `Period.ofWeeks(2)` → stored as days | `P14D` |
| `parse(text)` | `Period.parse("P1Y2M")`, `"P3W"`, `"-P1M"` | |
| `from(amount)` | from another `TemporalAmount` | |
| `Period.ZERO` | | `P0D` |

- Reading: `getYears()`, `getMonths()`, `getDays()`, `get(ChronoUnit.X)`, `getUnits()` → `[Years, Months, Days]`, `getChronology()` → `ISO`, `toTotalMonths()` → years×12 + months (**days ignored**).
- Changing (new object): `plus(amount)`, `minus(amount)`, `plusYears/Months/Days`, `minus...`, `withYears/Months/Days`, `multipliedBy(n)`, `negated()`, `normalized()`.
- **No automatic normalization**: `P0M` + 14 months is `P14M`. `normalized()` turns 12 months into a year (`P1Y2M`) but **never touches days** (days can't be converted — months vary).
- Checks: `isZero()` (all parts zero), `isNegative()` (**any** part negative).
- Applying to dates: `date.plus(period)`, `date.minus(period)`, or `period.addTo(date)` / `subtractFrom(date)`. Years and months are applied **first**, then days (my addition — matters near month-end).
- `between(a, b)`: `b` exclusive; negative if `b < a`. Its `getDays()` is only the leftover days, not total days — use `ChronoUnit.DAYS.between` for that.
- Period vs Duration:

| | Period | Duration |
|---|---|---|
| Based on | calendar: years, months, days | time: seconds + nanos |
| Works with | `LocalDate`, date-times | `LocalTime`, date-times, `Instant` |
| "1 day" | one calendar day (23/24/25 h across DST) | exactly 24 h |
| Example | `Period.ofDays(2)` → `P2D` | `Duration.ofHours(48)` → `PT48H` |

- `Period` can't be added to `LocalTime` or `Instant` (with years/months) → `UnsupportedTemporalTypeException` (my addition).

## Example
```java
import java.time.*;
import java.time.temporal.ChronoUnit;

public class Main {
    public static void main(String[] args) {
        // difference between two dates
        LocalDate joined = LocalDate.of(2022, 1, 1);
        LocalDate today = LocalDate.of(2025, 7, 9);
        Period served = Period.between(joined, today);
        System.out.println(served);                                        // P3Y6M8D
        System.out.println(served.getYears() + "y " + served.getMonths() + "m " + served.getDays() + "d"); // 3y 6m 8d
        System.out.println(served.toTotalMonths());                        // 42
        System.out.println(ChronoUnit.DAYS.between(joined, today));        // 1285  (total days, different from getDays)

        // factories and parsing
        System.out.println(Period.of(1, 2, 3));                            // P1Y2M3D
        System.out.println(Period.ofWeeks(2));                             // P14D
        System.out.println(Period.parse("P2Y3W").getDays());               // 21
        System.out.println(Period.ZERO + " " + Period.ZERO.isZero());      // P0D true
        System.out.println(Period.ofYears(1).getUnits());                  // [Years, Months, Days]

        // arithmetic without normalization, then normalized()
        Period p = Period.ofMonths(14).plusYears(1).plusDays(40);
        System.out.println(p);                                             // P1Y14M40D
        System.out.println(p.normalized());                                // P2Y2M40D  (days untouched)
        System.out.println(p.multipliedBy(2) + " " + p.negated());         // P2Y28M80D P-1Y-14M-40D
        System.out.println(Period.of(0, 1, -3).isNegative());              // true  (any part negative)

        // applying to a date
        LocalDate start = LocalDate.of(2026, 7, 9);
        Period trial = Period.ofDays(24);
        System.out.println(start.plus(trial));                             // 2026-08-02
        System.out.println(trial.subtractFrom(start));                     // 2026-06-15

        // months first, then days (month-end effect)
        LocalDate jan30 = LocalDate.of(2026, 1, 30);
        System.out.println(jan30.plus(Period.of(0, 1, 1)));                // 2026-03-01  (Feb 28 + 1 day)
        System.out.println(jan30.plusDays(1).plusMonths(1));               // 2026-02-28  (Jan 31 + 1 month, clamped)
        System.out.println(LocalDate.of(2026, 3, 31).minus(Period.ofMonths(1))); // 2026-02-28

        // negative period when end < start
        System.out.println(Period.between(today, joined));                 // P-3Y-6M-8D

        // Period vs Duration across a DST change (New York, 2026-03-08)
        ZonedDateTime sat = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ZoneId.of("America/New_York"));
        System.out.println(sat.plus(Period.ofDays(1)).toLocalTime());      // 12:00
        System.out.println(sat.plus(Duration.ofDays(1)).toLocalTime());    // 13:00

        // Period can't be applied to a time-only value
        try {
            LocalTime.NOON.plus(Period.ofDays(1));
        } catch (java.time.temporal.UnsupportedTemporalTypeException e) {
            System.out.println("LocalTime + Period -> " + e.getMessage()); // LocalTime + Period -> Unsupported unit: Days
        }
    }
}
```

## Common mistakes / gotchas
- Using `period.getDays()` as "total days" — it's only the day component; use `ChronoUnit.DAYS.between`.
- Expecting `Period.ofDays(45)` to become `P1M15D` — days are never converted to months.
- `normalized()` only merges months into years (`P1Y-2M` → `P10M`, `P14M` → `P1Y2M`); days always stay separate.
- `isNegative()` is true if *any* part is negative, even if overall it "feels" positive (`P1Y-1D`).
- Comparing Periods: there's no `compareTo` (P1M vs P30D isn't well-defined); `equals` compares the three fields exactly, so `P12M` ≠ `P1Y`.

## My doubts / to revisit
- [ ] How to compute an exact age that is correct on Feb 29 birthdays?
- [ ] Why can't Period implement `Comparable` while Duration can?
