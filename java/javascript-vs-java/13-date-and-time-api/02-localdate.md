# LocalDate — JavaScript vs Java

> Companion to [02-localdate.md](../../geeksforgeeks-notes/13-date-and-time-api/02-localdate.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (`Date`, read in UTC) | Java `LocalDate` |
|---|---|---|
| Create a day | `new Date(Date.UTC(2026, 1, 14))` (month 0-based) | `LocalDate.of(2026, 2, 14)` |
| Parse ISO text | `new Date("2026-02-14")` → midnight **UTC** | `LocalDate.parse("2026-02-14")` |
| Today | `new Date()` (includes time) | `LocalDate.now()` / `now(ZoneId)` |
| Read parts | `getUTCFullYear()`, `getUTCMonth()` (0–11), `getUTCDate()`, `getUTCDay()` (0 = Sunday) | `getYear()`, `getMonthValue()` (1–12), `getDayOfMonth()`, `getDayOfWeek()` (enum) |
| Add days | `setUTCDate(getUTCDate() + n)` — mutates | `plusDays(n)` — new object |
| Compare | `a.getTime() < b.getTime()` | `isBefore`, `isAfter`, `isEqual`, `compareTo` |
| Leap year | write it yourself | `isLeapYear()` |
| Print | `toISOString().slice(0, 10)` | `toString()` → `2026-02-14` |

> JS tip used below: work in **UTC** (`Date.UTC`, `getUTC...`) so a "date-only" value never shifts because of the machine's time zone.

## 1. Creating a date

**JavaScript**
```js
const iso = (d) => d.toISOString().slice(0, 10);

const a = new Date(Date.UTC(2026, 1, 14));   // 1 = February
const b = new Date("2026-02-14");            // ISO date-only text is read as UTC
const c = new Date(Date.UTC(2026, 0, 100));  // "day 100 of 2026" via overflow
const epoch = new Date(0);

console.log(iso(a));     // 2026-02-14
console.log(iso(b));     // 2026-02-14
console.log(iso(c));     // 2026-04-10
console.log(iso(epoch)); // 1970-01-01
```

**Java**
```java
import java.time.*;

LocalDate a = LocalDate.of(2026, 2, 14);                 // 2 = February
LocalDate b = LocalDate.parse("2026-02-14");
LocalDate c = LocalDate.ofYearDay(2026, 100);
LocalDate epoch = LocalDate.ofEpochDay(0);
LocalDate typed = LocalDate.of(2026, Month.FEBRUARY, 14);

System.out.println(a);              // 2026-02-14
System.out.println(b);              // 2026-02-14
System.out.println(c);              // 2026-04-10
System.out.println(epoch);          // 1970-01-01
System.out.println(a.equals(typed)); // true
```

**What changed:** Java has a named factory for each way of building a day (`of`, `parse`, `ofYearDay`, `ofEpochDay`), and the month is 1-based or an enum. JS has one constructor and relies on overflow tricks.

## 2. Reading the parts

**JavaScript**
```js
const d = new Date(Date.UTC(2026, 1, 14));
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

console.log(d.getUTCFullYear());       // 2026
console.log(d.getUTCMonth());          // 1   (February!)
console.log(d.getUTCDate());           // 14
console.log(days[d.getUTCDay()]);      // Saturday

const startOfYear = Date.UTC(2026, 0, 1);
console.log((d - startOfYear) / 86400000 + 1); // 45  (day of year, by hand)
```

**Java**
```java
import java.time.*;
import java.time.temporal.ChronoField;

LocalDate d = LocalDate.of(2026, 2, 14);

System.out.println(d.getYear());        // 2026
System.out.println(d.getMonthValue());  // 2
System.out.println(d.getMonth());       // FEBRUARY
System.out.println(d.getDayOfMonth());  // 14
System.out.println(d.getDayOfWeek());   // SATURDAY
System.out.println(d.getDayOfYear());   // 45
System.out.println(d.get(ChronoField.ALIGNED_WEEK_OF_YEAR)); // 7
```

**What changed:** Java returns enums (`FEBRUARY`, `SATURDAY`) instead of numbers you must look up, and has getters for things JS makes you compute.

## 3. Arithmetic: mutate vs return new

**JavaScript**
```js
const iso = (d) => d.toISOString().slice(0, 10);

const d = new Date(Date.UTC(2026, 0, 31));
const plusMonth = new Date(d);
plusMonth.setUTCMonth(plusMonth.getUTCMonth() + 1); // "31 Feb" rolls over
console.log(iso(plusMonth));  // 2026-03-03

const plus10 = new Date(d);
plus10.setUTCDate(plus10.getUTCDate() + 10);
console.log(iso(plus10));     // 2026-02-10
console.log(iso(d));          // 2026-01-31  (only because we copied first)
```

**Java**
```java
import java.time.*;

LocalDate d = LocalDate.of(2026, 1, 31);

System.out.println(d.plusMonths(1));   // 2026-02-28  (clamped to the last valid day)
System.out.println(d.plusDays(10));    // 2026-02-10
System.out.println(d.minusWeeks(1));   // 2026-01-24
System.out.println(d.plusYears(1).withDayOfMonth(1)); // 2027-01-01
System.out.println(d);                 // 2026-01-31  (never changes)
```

**What changed:** "add one month" to 31 January gives 3 March in JS (overflow) but 28 February in Java (clamped). Java also never touches the original.

## 4. Comparing and leap years

**JavaScript**
```js
const a = new Date(Date.UTC(2026, 1, 14));
const b = new Date(Date.UTC(2026, 2, 5));
const a2 = new Date(Date.UTC(2026, 1, 14));

console.log(a < b);                          // true  (compares the numbers)
console.log(a === a2);                       // false (different objects)
console.log(a.getTime() === a2.getTime());   // true

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
console.log(isLeap(2026), isLeap(2028));     // false true
```

**Java**
```java
import java.time.*;

LocalDate a = LocalDate.of(2026, 2, 14);
LocalDate b = LocalDate.of(2026, 3, 5);
LocalDate a2 = LocalDate.of(2026, 2, 14);

System.out.println(a.isBefore(b));   // true
System.out.println(a.isEqual(a2));   // true
System.out.println(a.equals(a2));    // true
System.out.println(a.compareTo(b) < 0); // true
System.out.println(a.isLeapYear() + " " + LocalDate.of(2028, 1, 1).isLeapYear()); // false true
System.out.println(a.lengthOfMonth()); // 28
// a < b                              // ❌ bad operand types for binary operator '<'
```

**What changed:** JS `<` works on `Date` because it converts to numbers, but `===` compares references. Java has no operator overloading, so you use `isBefore` / `isAfter` / `equals`.

## 5. "Today" and time zones

**JavaScript**
```js
// "Today" depends on WHERE you are. Fixed instant: 2026-03-05 20:00 UTC.
const instant = new Date(Date.UTC(2026, 2, 5, 20, 0));

const dayIn = (tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(instant);
console.log(dayIn("UTC"));           // 2026-03-05
console.log(dayIn("Asia/Kolkata"));  // 2026-03-06  (already next day there)
console.log(dayIn("Asia/Tokyo"));    // 2026-03-06
```

**Java**
```java
import java.time.*;

// Fixed clock so the output is the same every run
Clock clock = Clock.fixed(Instant.parse("2026-03-05T20:00:00Z"), ZoneOffset.UTC);

System.out.println(LocalDate.now(clock));                                      // 2026-03-05
System.out.println(LocalDate.now(clock.withZone(ZoneId.of("Asia/Kolkata")))); // 2026-03-06
System.out.println(LocalDate.ofInstant(clock.instant(), ZoneId.of("Asia/Tokyo"))); // 2026-03-06
```

**What changed:** both languages need a zone to answer "what day is it?". Java lets you pass it in (`ZoneId` or a `Clock`), which also makes "now" testable; JS gets the day from `Intl.DateTimeFormat` with a `timeZone` (the `en-CA` locale prints `yyyy-MM-dd`).

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Make a day | `new Date(Date.UTC(y, m - 1, d))` | `LocalDate.of(y, m, d)` |
| Parse | `new Date("2026-02-14")` | `LocalDate.parse("2026-02-14")` |
| Month / weekday | numbers (0-based / 0 = Sunday) | `Month` / `DayOfWeek` enums |
| Add | `setUTCDate(...)` (mutates, overflows) | `plusDays`, `plusMonths` (new object, clamps) |
| Compare | `<`, `getTime()` | `isBefore`, `isAfter`, `isEqual` |
| Leap year | hand-written | `isLeapYear()` |
| Today | `new Date()` + `Intl` `timeZone` | `LocalDate.now(zone or clock)` |
