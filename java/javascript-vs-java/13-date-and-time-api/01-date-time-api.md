# Date-Time API — JavaScript vs Java

> Companion to [01-date-time-api.md](../../geeksforgeeks-notes/13-date-and-time-api/01-date-time-api.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java (`java.time`) |
|---|---|---|
| Main type(s) | one `Date` (an instant in ms since 1970 UTC) | many: `LocalDate`, `LocalTime`, `LocalDateTime`, `ZonedDateTime`, `Instant`, ... |
| Mutable? | yes — `setDate`, `setHours` change the object | no — every `plusX` / `withX` returns a new object |
| Month numbers | 0–11 (`0` = January) | 1–12, or the `Month` enum |
| Date-only / time-only value | none built in (strings or a `Date` at midnight) | `LocalDate`, `LocalTime` |
| Time zones | the machine's zone, or `Intl.DateTimeFormat({ timeZone })` for display | `ZoneId`, `ZonedDateTime`, `Instant` |
| Amounts of time | plain numbers (milliseconds) | `Duration`, `Period` |
| Formatting | `toISOString()`, `Intl.DateTimeFormat` | `toString()` (ISO), `DateTimeFormatter` |
| Modern replacement in progress | `Temporal` proposal (not in Node 22 by default) | `java.time` itself (since Java 8) |

## 1. One `Date` vs a family of types

**JavaScript**
```js
// A Date is always "a moment in time", even when you only care about the day.
const birthday = new Date(Date.UTC(2026, 1, 14)); // 14 Feb 2026, midnight UTC
console.log(birthday.toISOString());              // 2026-02-14T00:00:00.000Z
console.log(typeof birthday.getTime());           // number
console.log(birthday.getTime());                  // 1771027200000
```

**Java**
```java
import java.time.*;

LocalDate birthday = LocalDate.of(2026, 2, 14);              // just a calendar day
LocalTime opens = LocalTime.of(9, 0);                         // just a wall-clock time
LocalDateTime meeting = LocalDateTime.of(2026, 2, 14, 9, 0);  // both, no zone
Instant moment = Instant.parse("2026-02-14T00:00:00Z");        // a point on the UTC timeline

System.out.println(birthday);                // 2026-02-14
System.out.println(opens);                   // 09:00
System.out.println(meeting);                 // 2026-02-14T09:00
System.out.println(moment);                  // 2026-02-14T00:00:00Z
System.out.println(moment.toEpochMilli());   // 1771027200000
```

**What changed:** JS squeezes everything into one millisecond counter. Java picks a type for what you actually mean — a day, a time, both, or an exact instant — so a birthday can't accidentally carry a time or zone.

## 2. Mutable vs immutable

**JavaScript**
```js
const start = new Date(Date.UTC(2026, 0, 31));
const due = start;                   // same object, not a copy
due.setUTCDate(due.getUTCDate() + 7);

console.log(start.toISOString().slice(0, 10)); // 2026-02-07  (start changed too!)
console.log(due === start);                    // true

const safe = new Date(start.getTime());        // manual copy to avoid this
safe.setUTCDate(1);
console.log(start.toISOString().slice(0, 10)); // 2026-02-07
```

**Java**
```java
import java.time.*;

LocalDate start = LocalDate.of(2026, 1, 31);
LocalDate due = start.plusDays(7);     // returns a NEW object

System.out.println(start);             // 2026-01-31  (unchanged)
System.out.println(due);               // 2026-02-07

start.plusDays(100);                   // result thrown away — start is still the same
System.out.println(start);             // 2026-01-31
```

**What changed:** in JS a shared `Date` can be changed behind your back, so you copy defensively. Java's date objects can never change; forgetting to use the returned value is the usual mistake instead.

## 3. Month numbering

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 2, 5)); // 2 means MARCH
console.log(d.getUTCMonth());             // 2
console.log(d.toISOString().slice(0, 10)); // 2026-03-05

// Overflow silently rolls over instead of failing:
const odd = new Date(Date.UTC(2026, 1, 30)); // "30 February"
console.log(odd.toISOString().slice(0, 10)); // 2026-03-02
```

**Java**
```java
import java.time.*;

LocalDate d = LocalDate.of(2026, 3, 5);        // 3 means March
System.out.println(d.getMonthValue());         // 3
System.out.println(d.getMonth());              // MARCH
System.out.println(LocalDate.of(2026, Month.MARCH, 5)); // 2026-03-05

try {
    LocalDate.of(2026, 2, 30);
} catch (DateTimeException e) {
    System.out.println(e.getMessage());        // Invalid date 'FEBRUARY 30'
}

// The OLD API had the JS problem too:
Calendar c = new GregorianCalendar(2026, Calendar.MARCH, 5);
System.out.println(Calendar.MARCH);            // 2  (0-based, like JS)
```

**What changed:** Java's new API numbers months like humans do and throws on impossible dates; JS (and Java's old `Calendar`) count from 0 and quietly roll over.

## 4. Time zones: display trick vs real types

**JavaScript**
```js
const instant = new Date(Date.UTC(2026, 2, 5, 8, 37, 9)); // 08:37:09 UTC

// A Date has no zone of its own — you choose one only when displaying it.
const fmt = (tz) => new Intl.DateTimeFormat("en-GB", {
  timeZone: tz, dateStyle: "short", timeStyle: "medium",
}).format(instant);

console.log(fmt("UTC"));          // 05/03/2026, 08:37:09
console.log(fmt("Asia/Kolkata")); // 05/03/2026, 14:07:09
console.log(fmt("America/New_York")); // 05/03/2026, 03:37:09
```

**Java**
```java
import java.time.*;

Instant instant = Instant.parse("2026-03-05T08:37:09Z");

ZonedDateTime india = instant.atZone(ZoneId.of("Asia/Kolkata"));
ZonedDateTime ny = instant.atZone(ZoneId.of("America/New_York"));

System.out.println(india);                   // 2026-03-05T14:07:09+05:30[Asia/Kolkata]
System.out.println(ny);                      // 2026-03-05T03:37:09-05:00[America/New_York]
System.out.println(india.toLocalTime());     // 14:07:09
System.out.println(india.toInstant().equals(ny.toInstant())); // true — same moment
```

**What changed:** in JS the zone is only a formatting option. In Java a zoned value is its own object you can do arithmetic on, and `Instant` vs `ZonedDateTime` makes "same moment, different wall clock" explicit.

## 5. Units and adjusters

**JavaScript**
```js
const DAY = 24 * 60 * 60 * 1000;
const a = Date.UTC(2026, 0, 1);
const b = Date.UTC(2026, 2, 5);
console.log((b - a) / DAY);       // 63

// "first day of next month" by hand (Date.UTC overflow does the work)
const d = new Date(Date.UTC(2026, 0, 31));
const firstNext = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
console.log(firstNext.toISOString().slice(0, 10)); // 2026-02-01
```

**Java**
```java
import java.time.*;
import java.time.temporal.*;

LocalDate a = LocalDate.of(2026, 1, 1);
LocalDate b = LocalDate.of(2026, 3, 5);
System.out.println(ChronoUnit.DAYS.between(a, b));   // 63
System.out.println(ChronoUnit.WEEKS.between(a, b));  // 9

LocalDate d = LocalDate.of(2026, 1, 31);
System.out.println(d.with(TemporalAdjusters.firstDayOfNextMonth()));             // 2026-02-01
System.out.println(d.with(TemporalAdjusters.next(DayOfWeek.MONDAY)));            // 2026-02-02
System.out.println(d.with(TemporalAdjusters.lastInMonth(DayOfWeek.FRIDAY)));     // 2026-01-30
```

**What changed:** JS math is "milliseconds divided by a constant". Java ships named units (`ChronoUnit`) and ready-made adjusters for common calendar questions.

## 6. What about `Temporal` in JS?

JavaScript is getting its own `java.time`-like API called **Temporal** (`Temporal.PlainDate`, `Temporal.PlainTime`, `Temporal.PlainDateTime`, `Temporal.ZonedDateTime`, `Temporal.Instant`, `Temporal.Duration`). It is immutable, uses 1-based months, and separates local from zoned values — very close to Java's design. It is not available in Node 22 without flags or a polyfill, so these notes stick to `Date` + `Intl.DateTimeFormat` for runnable JS.

**JavaScript**
```js
console.log(typeof globalThis.Temporal); // undefined  (in Node 22)
```

**Java**
```java
// java.time has been standard since Java 8 — nothing to install.
System.out.println(java.time.LocalDate.of(2026, 3, 5).getClass().getName()); // java.time.LocalDate
```

**What changed:** the "good" date API is built into Java today; in JS it is still arriving.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Calendar day | `Date` at midnight, or a string | `LocalDate` |
| Wall-clock time | no type | `LocalTime` |
| Exact moment | `Date` | `Instant` |
| Moment in a place | `Date` + `Intl` `timeZone` for display | `ZonedDateTime` |
| Changing a value | mutates (`setDate`) | returns new (`plusDays`) |
| Month for March | `2` | `3` / `Month.MARCH` |
| Invalid date | silently rolls over | `DateTimeException` |
| Future API | `Temporal` (proposal) | already here: `java.time` |
