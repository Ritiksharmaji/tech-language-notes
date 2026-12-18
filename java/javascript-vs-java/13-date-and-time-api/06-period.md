# Period — JavaScript vs Java

> Companion to [06-period.md](../../geeksforgeeks-notes/13-date-and-time-api/06-period.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java `Period` |
|---|---|---|
| Type for "3 years 6 months 8 days" | none — a plain object or a day count | `Period` (years, months, days) |
| Between two dates | count ms, or write your own y/m/d loop | `Period.between(a, b)` |
| Text form | — | ISO-8601 `P3Y6M8D` |
| Add "1 month" | `setUTCMonth(m + 1)` (overflows) | `date.plus(Period.ofMonths(1))` (clamps) |
| Calendar vs exact time | same number of ms either way | `Period` (calendar) vs `Duration` (exact seconds) |

## 1. Creating a period

**JavaScript**
```js
// No built-in type: an object is the closest thing
const plan = { years: 1, months: 2, days: 3 };
console.log(plan);                           // { years: 1, months: 2, days: 3 }

const twoWeeksInDays = 2 * 7;
console.log(twoWeeksInDays);                 // 14
```

**Java**
```java
import java.time.*;

System.out.println(Period.of(1, 2, 3));      // P1Y2M3D
System.out.println(Period.ofMonths(18));     // P18M   (not normalised)
System.out.println(Period.ofMonths(18).normalized()); // P1Y6M
System.out.println(Period.ofWeeks(2));       // P14D   (weeks stored as days)
System.out.println(Period.parse("P1Y2M"));   // P1Y2M
System.out.println(Period.parse("P3W"));     // P21D
System.out.println(Period.ZERO);             // P0D
```

**What changed:** Java has a real type with an ISO text form; in JS you invent your own shape.

## 2. Age / time between two dates

**JavaScript**
```js
// Exact y/m/d difference has to be hand-written
function between(a, b) {          // a, b are UTC dates, a <= b
  let y = b.getUTCFullYear() - a.getUTCFullYear();
  let m = b.getUTCMonth() - a.getUTCMonth();
  let d = b.getUTCDate() - a.getUTCDate();
  if (d < 0) {
    m--;
    d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate(); // days in previous month
  }
  if (m < 0) { y--; m += 12; }
  return { years: y, months: m, days: d };
}

const born = new Date(Date.UTC(2022, 0, 1));
const today = new Date(Date.UTC(2025, 6, 9));
console.log(between(born, today));        // { years: 3, months: 6, days: 8 }
console.log((today - born) / 86400000);   // 1285  (total days)
```

**Java**
```java
import java.time.*;
import java.time.temporal.ChronoUnit;

LocalDate born = LocalDate.of(2022, 1, 1);
LocalDate today = LocalDate.of(2025, 7, 9);

Period age = Period.between(born, today);
System.out.println(age);                                // P3Y6M8D
System.out.println(age.getYears() + " years");          // 3 years
System.out.println(age.toTotalMonths());                // 42
System.out.println(ChronoUnit.DAYS.between(born, today)); // 1285
// age.getDays() is NOT the total days — it's just the "8" part
```

**What changed:** the classic "how old is Asha?" question is one call in Java. Note `getDays()` is the days **component** only; use `ChronoUnit.DAYS.between` for a total.

## 3. Adding a period to a date

**JavaScript**
```js
const iso = (d) => d.toISOString().slice(0, 10);
const d = new Date(Date.UTC(2026, 0, 31));

const next = new Date(d);
next.setUTCMonth(next.getUTCMonth() + 1);
console.log(iso(next));    // 2026-03-03  (31 Feb overflowed)

const plan = { years: 1, months: 2, days: 3 };
const later = new Date(Date.UTC(
  d.getUTCFullYear() + plan.years, d.getUTCMonth() + plan.months, d.getUTCDate() + plan.days));
console.log(iso(later));   // 2027-04-03
```

**Java**
```java
import java.time.*;

LocalDate d = LocalDate.of(2026, 1, 31);

System.out.println(d.plus(Period.ofMonths(1)));     // 2026-02-28  (clamped)
System.out.println(d.plus(Period.of(1, 2, 3)));     // 2027-04-03
System.out.println(d.minus(Period.ofWeeks(1)));     // 2026-01-24
System.out.println(Period.of(1, 2, 3).plusDays(10).multipliedBy(2)); // P2Y4M26D
```

**What changed:** Java applies years, then months (clamping to a valid day), then days. JS just feeds everything into `Date.UTC` and lets overflow decide.

## 4. Period vs Duration — calendar day vs 24 hours

**JavaScript**
```js
// In Europe/London, clocks go forward on 2026-03-29 (that day is 23 hours long).
const startUtc = new Date(Date.UTC(2026, 2, 28, 12, 0));   // 12:00 London (GMT)
const plus24h = new Date(startUtc.getTime() + 24 * 3600 * 1000);

const london = (d) => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London", dateStyle: "short", timeStyle: "short",
}).format(d);
console.log(london(startUtc)); // 28/03/2026, 12:00
console.log(london(plus24h));  // 29/03/2026, 13:00  (+24 h is not "same time tomorrow")
```

**Java**
```java
import java.time.*;

ZonedDateTime start = ZonedDateTime.of(2026, 3, 28, 12, 0, 0, 0, ZoneId.of("Europe/London"));

System.out.println(start.plus(Period.ofDays(1)).toLocalDateTime());    // 2026-03-29T12:00  (calendar day)
System.out.println(start.plus(Duration.ofHours(24)).toLocalDateTime()); // 2026-03-29T13:00  (exact 24 h)
System.out.println(Period.ofDays(2) + " vs " + Duration.ofHours(48));  // P2D vs PT48H
```

**What changed:** JS only has "milliseconds", so it can only add exact time. Java separates **calendar** amounts (`Period`) from **exact** amounts (`Duration`), and they differ across a daylight-saving change.

## 5. Reading and checking a period

**JavaScript**
```js
const p = { years: 0, months: 14, days: -2 };
const isZero = p.years === 0 && p.months === 0 && p.days === 0;
const isNegative = p.years < 0 || p.months < 0 || p.days < 0;
console.log(isZero, isNegative);  // false true
```

**Java**
```java
import java.time.*;

Period p = Period.of(0, 14, -2);
System.out.println(p);                 // P14M-2D
System.out.println(p.isZero() + " " + p.isNegative()); // false true
System.out.println(p.normalized());    // P1Y2M-2D  (only years/months are normalised)
System.out.println(p.withDays(5));     // P14M5D
```

**What changed:** Java gives the checks and immutable `withX` copies; `normalized()` folds months into years but never touches days (a month has no fixed number of days).

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Represent 1y 2m 3d | `{ years, months, days }` | `Period.of(1, 2, 3)` → `P1Y2M3D` |
| Difference in y/m/d | hand-written function | `Period.between(a, b)` |
| Total days | `(b - a) / 86400000` | `ChronoUnit.DAYS.between(a, b)` |
| Add 1 month to 31 Jan | 3 Mar (overflow) | 28 Feb (clamped) |
| "1 day" across DST | only exact 24 h exists | `Period.ofDays(1)` ≠ `Duration.ofHours(24)` |
| Normalise | manual | `normalized()` (years/months only) |
