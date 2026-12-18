# LocalDateTime — JavaScript vs Java

> Companion to [04-localdatetime.md](../../geeksforgeeks-notes/13-date-and-time-api/04-localdatetime.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript `Date` | Java `LocalDateTime` |
|---|---|---|
| What it is | an exact instant (UTC ms) | date + wall-clock time, **no zone** |
| Create | `new Date(2026, 11, 8, 17, 30)` (local zone, month 0-based) | `LocalDateTime.of(2026, 12, 8, 17, 30)` |
| Parse `"2026-12-08T17:30"` | read in the **machine's** local zone | read as-is, no zone involved |
| Split into parts | `toISOString().slice(...)` | `toLocalDate()`, `toLocalTime()` |
| Attach a zone | only for display (`Intl` `timeZone`) | `atZone(ZoneId)` → `ZonedDateTime` |
| To epoch | `getTime()` | `toEpochSecond(offset)`, `toInstant(offset)` |

## 1. Creating a date-time

**JavaScript**
```js
// Date.UTC keeps the output the same on every machine
const meeting = new Date(Date.UTC(2026, 11, 8, 17, 30)); // 11 = December
console.log(meeting.toISOString());          // 2026-12-08T17:30:00.000Z

// Combining a "date" and a "time" = string building
const day = "2026-12-08", time = "17:30";
console.log(new Date(`${day}T${time}Z`).toISOString()); // 2026-12-08T17:30:00.000Z
```

**Java**
```java
import java.time.*;

LocalDateTime meeting = LocalDateTime.of(2026, 12, 8, 17, 30);
System.out.println(meeting);                                    // 2026-12-08T17:30

LocalDate day = LocalDate.of(2026, 12, 8);
LocalTime time = LocalTime.of(17, 30);
System.out.println(LocalDateTime.of(day, time));                // 2026-12-08T17:30
System.out.println(day.atTime(time));                           // 2026-12-08T17:30
System.out.println(day.atStartOfDay());                         // 2026-12-08T00:00
System.out.println(LocalDateTime.parse("2026-12-08T17:30"));    // 2026-12-08T17:30
```

**What changed:** Java builds a date-time from parts (`of(date, time)`, `atTime`, `atStartOfDay`). In JS you either pass all numbers or glue strings together, and a `Z` (or `Date.UTC`) is needed to stop the local zone from sneaking in.

## 2. The parsing trap: local zone vs no zone

**JavaScript**
```js
// Same text, two meanings:
console.log(new Date("2026-12-08").toISOString());       // 2026-12-08T00:00:00.000Z  (date-only = UTC)
const noZ = new Date("2026-12-08T17:30");                  // date-time without Z = MACHINE local time
console.log(noZ.getTime() === Date.UTC(2026, 11, 8, 17, 30)); // false on most machines — depends on local zone (true only where offset is 0)
```

**Java**
```java
import java.time.*;

LocalDateTime t = LocalDateTime.parse("2026-12-08T17:30");
System.out.println(t);                                   // 2026-12-08T17:30  on every machine
System.out.println(t.getHour());                         // 17

// Text with an offset needs a type that has one
System.out.println(OffsetDateTime.parse("2026-12-08T17:30+05:30")); // 2026-12-08T17:30+05:30
```

**What changed:** JS's `Date` must turn every input into an instant, so text without a zone gets the machine's zone — results change from laptop to server. `LocalDateTime` simply stores the fields, nothing to guess.

## 3. Reading parts and arithmetic

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 11, 31, 23, 15));
console.log(d.toISOString().slice(0, 10));   // 2026-12-31
console.log(d.toISOString().slice(11, 16));  // 23:15

const later = new Date(d.getTime() + 90 * 60 * 1000); // + 90 minutes in ms
console.log(later.toISOString());            // 2027-01-01T00:45:00.000Z
```

**Java**
```java
import java.time.*;

LocalDateTime d = LocalDateTime.of(2026, 12, 31, 23, 15);
System.out.println(d.toLocalDate());          // 2026-12-31
System.out.println(d.toLocalTime());          // 23:15
System.out.println(d.getDayOfWeek());         // THURSDAY

System.out.println(d.plusMinutes(90));        // 2027-01-01T00:45
System.out.println(d.plusMonths(2));          // 2027-02-28T23:15
System.out.println(d.withHour(9).withMinute(0)); // 2026-12-31T09:00
```

**What changed:** JS arithmetic is milliseconds; Java has `plusX` / `withX` for every unit and rolls the date over naturally (unlike `LocalTime`, which just wraps).

## 4. Attaching a zone

**JavaScript**
```js
// "17:30 in Kolkata" → instant: you must know the offset yourself
const instant = new Date(Date.UTC(2026, 11, 8, 17 - 5, 30 - 30)); // IST is UTC+05:30
console.log(instant.toISOString()); // 2026-12-08T12:00:00.000Z

const show = (tz) => new Intl.DateTimeFormat("en-GB", {
  timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
}).format(instant);
console.log(show("Asia/Kolkata"));  // 17:30
console.log(show("Europe/London")); // 12:00
```

**Java**
```java
import java.time.*;

LocalDateTime local = LocalDateTime.of(2026, 12, 8, 17, 30);
ZonedDateTime kolkata = local.atZone(ZoneId.of("Asia/Kolkata"));

System.out.println(kolkata);                 // 2026-12-08T17:30+05:30[Asia/Kolkata]
System.out.println(kolkata.toInstant());     // 2026-12-08T12:00:00Z
System.out.println(kolkata.withZoneSameInstant(ZoneId.of("Europe/London")).toLocalDateTime()); // 2026-12-08T12:00
System.out.println(local.toEpochSecond(ZoneOffset.ofHoursMinutes(5, 30))); // 1796731200
```

**What changed:** JS has no "local wall time in zone X → instant" function on `Date`; you work out the offset or use a library. Java's `atZone` looks up the zone rules for you.

## 5. Comparing and sorting

**JavaScript**
```js
const slots = [
  new Date(Date.UTC(2026, 11, 8, 17, 30)),
  new Date(Date.UTC(2026, 11, 8, 9, 0)),
  new Date(Date.UTC(2026, 11, 7, 20, 0)),
];
slots.sort((a, b) => a - b);
console.log(slots.map((d) => d.toISOString().slice(0, 16)).join(" | "));
// 2026-12-07T20:00 | 2026-12-08T09:00 | 2026-12-08T17:30
console.log(slots[0] < slots[1]); // true
```

**Java**
```java
import java.time.*;

List<LocalDateTime> slots = new ArrayList<>(List.of(
    LocalDateTime.of(2026, 12, 8, 17, 30),
    LocalDateTime.of(2026, 12, 8, 9, 0),
    LocalDateTime.of(2026, 12, 7, 20, 0)));
Collections.sort(slots);                 // LocalDateTime is Comparable
System.out.println(slots);               // [2026-12-07T20:00, 2026-12-08T09:00, 2026-12-08T17:30]
System.out.println(slots.get(0).isBefore(slots.get(1))); // true
```

**What changed:** JS sorts by subtracting (dates turn into numbers). Java's date-times are `Comparable`, so the natural sort just works.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Date + time | `new Date(Date.UTC(...))` | `LocalDateTime.of(...)` |
| From parts | string building | `LocalDateTime.of(date, time)`, `date.atTime(time)` |
| Parse zone-less text | uses machine zone | stores fields, no zone |
| Get parts | `toISOString().slice` | `toLocalDate()`, `toLocalTime()` |
| Add | `+ ms` | `plusMinutes`, `plusMonths`, ... |
| Put in a zone | manual offset / `Intl` for display | `atZone(ZoneId)` |
| Sort | `(a, b) => a - b` | `Collections.sort` (Comparable) |
