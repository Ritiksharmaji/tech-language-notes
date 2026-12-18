# Duration — JavaScript vs Java

> Companion to [05-duration.md](../../geeksforgeeks-notes/13-date-and-time-api/05-duration.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java `Duration` |
|---|---|---|
| Type for "how long" | a plain number (usually ms) | `Duration` (seconds + nanos) |
| Make 90 seconds | `90 * 1000` | `Duration.ofSeconds(90)` |
| Between two times | `b - a` (two `Date`s → ms) | `Duration.between(a, b)` |
| Text form | none — format it yourself | ISO-8601 `PT1M30S` (`toString` / `parse`) |
| Total in a unit | `ms / 60000` (with `Math.floor`) | `toMinutes()`, `toHours()`, ... |
| "1h 5m 3s" parts | `%` and `Math.floor` | `toHoursPart()`, `toMinutesPart()`, ... (Java 9+) |
| Add to a date-time | `new Date(d.getTime() + ms)` | `dateTime.plus(duration)` |

## 1. Creating durations

**JavaScript**
```js
const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN;

const twoHours = 2 * HOUR;
const ninety = 90 * SEC;
const fromMs = 1500;

console.log(twoHours);   // 7200000
console.log(ninety);     // 90000
console.log(fromMs / SEC); // 1.5
// Is 7200000 ms, seconds or minutes? The number doesn't say.
```

**Java**
```java
import java.time.*;
import java.time.temporal.ChronoUnit;

System.out.println(Duration.ofHours(2));                    // PT2H
System.out.println(Duration.ofSeconds(90));                 // PT1M30S
System.out.println(Duration.ofMillis(1500));                // PT1.5S
System.out.println(Duration.of(3, ChronoUnit.HALF_DAYS));   // PT36H
System.out.println(Duration.parse("P2DT3H"));               // PT51H
System.out.println(Duration.ZERO);                          // PT0S
```

**What changed:** in JS a duration is just a number and the unit lives in your head (or the variable name). Java's `Duration` carries its unit and prints in ISO-8601 (`PT` = "period of time").

## 2. Time between two moments

**JavaScript**
```js
const start = new Date(Date.UTC(2026, 2, 5, 9, 15));
const end = new Date(Date.UTC(2026, 2, 5, 17, 45, 30));

const ms = end - start;              // Date minus Date = number of ms
console.log(ms);                     // 30630000
console.log(Math.floor(ms / 60000)); // 510  (whole minutes)
console.log(start - end);            // -30630000
```

**Java**
```java
import java.time.*;

LocalDateTime start = LocalDateTime.of(2026, 3, 5, 9, 15);
LocalDateTime end = LocalDateTime.of(2026, 3, 5, 17, 45, 30);

Duration d = Duration.between(start, end);
System.out.println(d);                    // PT8H30M30S
System.out.println(d.toMinutes());        // 510
System.out.println(d.toMillis());         // 30630000
System.out.println(Duration.between(end, start)); // PT-8H-30M-30S
System.out.println(Duration.between(end, start).isNegative()); // true
```

**What changed:** JS gets the number for free by subtracting `Date`s. Java returns a `Duration` object, and gives you conversion methods instead of dividing by magic numbers.

## 3. Totals vs parts ("1h 5m 3s")

**JavaScript**
```js
const totalSec = 3903;                       // 1h 5m 3s
const h = Math.floor(totalSec / 3600);
const m = Math.floor((totalSec % 3600) / 60);
const s = totalSec % 60;
console.log(`${h}h ${m}m ${s}s`);            // 1h 5m 3s
console.log(Math.floor(totalSec / 60));      // 65  (total minutes)
```

**Java**
```java
import java.time.*;

Duration d = Duration.ofSeconds(3903);
System.out.println(d);                         // PT1H5M3S
System.out.println(d.toMinutes());             // 65   (total)
System.out.println(d.toMinutesPart());         // 5    (just the minutes component)
System.out.printf("%dh %dm %ds%n", d.toHoursPart(), d.toMinutesPart(), d.toSecondsPart()); // 1h 5m 3s
```

**What changed:** `toMinutes()` is the **total**, `toMinutesPart()` is the leftover component — the same split JS does with `/` and `%`, but named.

## 4. Arithmetic and comparison

**JavaScript**
```js
const MIN = 60 * 1000;
const talk = 45 * MIN, breakTime = 15 * MIN;

const block = talk + breakTime;
console.log(block / MIN);              // 60
console.log(talk * 3 / MIN);           // 135
console.log(talk > breakTime);         // true

const start = new Date(Date.UTC(2026, 2, 5, 10, 0));
console.log(new Date(start.getTime() + block).toISOString()); // 2026-03-05T11:00:00.000Z
```

**Java**
```java
import java.time.*;

Duration talk = Duration.ofMinutes(45), breakTime = Duration.ofMinutes(15);

Duration block = talk.plus(breakTime);
System.out.println(block);                         // PT1H
System.out.println(talk.multipliedBy(3));          // PT2H15M
System.out.println(talk.compareTo(breakTime) > 0); // true
System.out.println(LocalTime.of(10, 0).plus(block)); // 11:00
// talk + breakTime                                // ❌ bad operand types for binary operator '+'
```

**What changed:** JS uses `+`, `*`, `>` on numbers. Java has no operator overloading, so it is `plus`, `multipliedBy`, `compareTo` — and like the date types, every `Duration` is immutable.

## 5. Measuring elapsed time

**JavaScript**
```js
const t0 = performance.now();
let sum = 0;
for (let i = 0; i < 1e6; i++) sum += i;
const elapsed = performance.now() - t0;   // ms as a float

console.log(sum);              // 499999500000
console.log(elapsed >= 0);     // true  (actual value varies)
```

**Java**
```java
import java.time.*;

long t0 = System.nanoTime();
long sum = 0;
for (int i = 0; i < 1_000_000; i++) sum += i;
Duration elapsed = Duration.ofNanos(System.nanoTime() - t0);

System.out.println(sum);                     // 499999500000
System.out.println(!elapsed.isNegative());   // true  (actual value varies)
```

**What changed:** both use a monotonic clock (`performance.now()` / `System.nanoTime()`), not wall-clock time. Java wraps the result in a `Duration` so it can be printed or converted.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Make one | `n * 1000` (ms number) | `Duration.ofSeconds(n)`, `ofMinutes`, ... |
| Between | `end - start` | `Duration.between(start, end)` |
| Text | build it yourself | `PT1H5M3S` via `toString` / `parse` |
| Total minutes | `Math.floor(ms / 60000)` | `toMinutes()` |
| Minutes part | `Math.floor(ms / 60000) % 60` | `toMinutesPart()` |
| Add / compare | `+`, `>` | `plus`, `compareTo`, `isNegative` |
| Elapsed time | `performance.now()` | `System.nanoTime()` → `Duration.ofNanos` |
