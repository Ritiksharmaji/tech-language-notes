# LocalTime — JavaScript vs Java

> Companion to [03-localtime.md](../../geeksforgeeks-notes/13-date-and-time-api/03-localtime.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java `LocalTime` |
|---|---|---|
| Time-only type | none — use a string `"09:30"`, minutes-since-midnight, or a `Date` | `LocalTime` |
| Create | `{ h: 9, m: 30 }` / `9 * 60 + 30` | `LocalTime.of(9, 30)` |
| Parse | `"18:05".split(":").map(Number)` | `LocalTime.parse("18:05")` |
| Precision | milliseconds (in `Date`) | nanoseconds |
| Add past midnight | your own `% (24 * 60)` | wraps automatically |
| Compare | compare numbers / `"HH:mm"` strings | `isBefore`, `isAfter`, `compareTo` |
| Constants | — | `MIDNIGHT`, `NOON`, `MIN`, `MAX` |

## 1. Creating a time

**JavaScript**
```js
// No time-only type: a common choice is "minutes since midnight"
const toMin = (h, m) => h * 60 + m;
const show = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

const opens = toMin(9, 30);
console.log(opens);        // 570
console.log(show(opens));  // 09:30

const [h, m] = "18:05".split(":").map(Number);
console.log(show(toMin(h, m))); // 18:05

const s = 3661;            // seconds of day
console.log(new Date(s * 1000).toISOString().slice(11, 19)); // 01:01:01
```

**Java**
```java
import java.time.*;

LocalTime opens = LocalTime.of(9, 30);
System.out.println(opens);                               // 09:30
System.out.println(LocalTime.of(9, 30, 15));             // 09:30:15
System.out.println(LocalTime.parse("18:05"));            // 18:05
System.out.println(LocalTime.ofSecondOfDay(3661));       // 01:01:01
System.out.println(LocalTime.ofNanoOfDay(1_000_000_000L)); // 00:00:01
System.out.println(LocalTime.NOON + " " + LocalTime.MIDNIGHT); // 12:00 00:00
System.out.println(LocalTime.MAX);                       // 23:59:59.999999999
```

**What changed:** Java gives "a time on the wall clock" its own type with factories and constants; JS makes you pick and hand-roll a representation.

## 2. Reading parts and precision

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 2, 5, 14, 7, 9, 123));
console.log(d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds()); // 14 7 9 123
// Nothing finer than milliseconds:
console.log(new Date("2026-03-05T14:07:09.123456Z").getUTCMilliseconds()); // 123
```

**Java**
```java
import java.time.*;

LocalTime t = LocalTime.of(14, 7, 9, 123_456_789);
System.out.println(t.getHour() + " " + t.getMinute() + " " + t.getSecond()); // 14 7 9
System.out.println(t.getNano());          // 123456789
System.out.println(t);                    // 14:07:09.123456789
System.out.println(t.toSecondOfDay());    // 50829
```

**What changed:** Java keeps nanoseconds; JS `Date` silently drops anything past milliseconds.

## 3. Arithmetic wraps around midnight

**JavaScript**
```js
const DAY = 24 * 60;
const show = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

const late = 23 * 60 + 30;               // 23:30
console.log(show((late + 90) % DAY));    // 01:00
console.log(show((((30 - 45) % DAY) + DAY) % DAY)); // 23:45  (00:30 minus 45 min, careful with negatives)
```

**Java**
```java
import java.time.*;

LocalTime late = LocalTime.of(23, 30);
System.out.println(late.plusMinutes(90));                // 01:00
System.out.println(LocalTime.of(0, 30).minusMinutes(45)); // 23:45
System.out.println(late.withHour(8));                    // 08:30
System.out.println(late.truncatedTo(java.time.temporal.ChronoUnit.HOURS)); // 23:00
System.out.println(late);                                // 23:30  (unchanged)
```

**What changed:** `LocalTime` wraps around the 24-hour clock for you (and doesn't remember the day changed). In JS the modulo and the negative-number fix are your job.

## 4. Comparing times and time between them

**JavaScript**
```js
const opens = "09:30", closes = "18:00", now = "12:15";

// Zero-padded "HH:mm" strings compare correctly as text
console.log(now >= opens && now < closes); // true

const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
console.log(toMin(closes) - toMin(opens)); // 510  (minutes open)
```

**Java**
```java
import java.time.*;
import java.time.temporal.ChronoUnit;

LocalTime opens = LocalTime.of(9, 30), closes = LocalTime.of(18, 0), now = LocalTime.of(12, 15);

System.out.println(!now.isBefore(opens) && now.isBefore(closes));  // true
System.out.println(ChronoUnit.MINUTES.between(opens, closes));     // 510
System.out.println(Duration.between(opens, closes));               // PT8H30M
```

**What changed:** the JS string trick only works because of zero-padding; Java compares real time values and returns a `Duration` you can print or convert.

## 5. A night shift: when `LocalTime` isn't enough

**JavaScript**
```js
const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const start = toMin("22:00"), end = toMin("06:00");
console.log(end - start);                          // -960  (wrong: crossed midnight)
console.log((end - start + 24 * 60) % (24 * 60));  // 480
```

**Java**
```java
import java.time.*;

LocalTime start = LocalTime.of(22, 0), end = LocalTime.of(6, 0);
System.out.println(Duration.between(start, end));  // PT-16H  (also "wrong")

// Attach dates when a span can cross midnight
LocalDateTime s = LocalDate.of(2026, 3, 5).atTime(start);
LocalDateTime e = LocalDate.of(2026, 3, 6).atTime(end);
System.out.println(Duration.between(s, e));        // PT8H
```

**What changed:** neither language can guess that "06:00" means tomorrow. JS fixes it with modulo; in Java the clean fix is to move up to `LocalDateTime`.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Represent 09:30 | `"09:30"` or `570` minutes | `LocalTime.of(9, 30)` |
| Parse | split + `Number` | `LocalTime.parse("09:30")` |
| Finest unit | ms | ns |
| Add / subtract | manual `% 1440` | `plusMinutes`, `minusHours` (wraps) |
| Compare | padded strings / numbers | `isBefore`, `isAfter` |
| Difference | subtract numbers | `Duration.between`, `ChronoUnit.X.between` |
| Across midnight | modulo fix | use `LocalDateTime` |
