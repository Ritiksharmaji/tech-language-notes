# Matcher Class — JavaScript vs Java

> Companion to [02-matcher-class.md](../../geeksforgeeks-notes/08-regex/02-matcher-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no `Matcher` class**. The "current position" lives inside the `RegExp` itself (`lastIndex`, only with the `g`/`y` flags), and each match comes back as an array with extra properties (`index`, `groups`). Java splits the job: an immutable `Pattern` plus a stateful `Matcher` per input.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Who holds the position | the `RegExp` (`lastIndex`, with `g`) | the `Matcher` |
| Getting a match | `re.exec(s)` → array or `null` | `m.find()` → `boolean`, then read `m.group()` |
| Whole input | `/^...$/` | `m.matches()` |
| Prefix only | `/^.../` | `m.lookingAt()` |
| Positions | `match.index`, end = `index + match[0].length` | `m.start()`, `m.end()` (exclusive) |
| Named groups | `match.groups.name` | `m.group("name")` |
| Group that didn't take part | `undefined` | `null` (and `start(g)` = `-1`) |
| Start over | `re.lastIndex = 0` | `m.reset()` |

## 1. matches vs lookingAt vs find

**JavaScript**
```js
const s = "Java and JavaScript";
console.log(/^Java$/.test(s));                 // false — whole string
console.log(/^Java/.test(s));                  // true  — starts with
console.log((s.match(/Java/g) || []).length);  // 2     — count all
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("Java").matcher("Java and JavaScript");
System.out.println(m.matches());    // false — whole input
System.out.println(m.lookingAt());  // true  — starts with
m.reset();
int n = 0;
while (m.find()) n++;
System.out.println(n);              // 2     — count all
```

**What changed:** JS expresses "whole" and "prefix" with anchors in the pattern; Java keeps one pattern and picks a `Matcher` method. `reset()` is needed because `find()` continues from where the last call stopped.

## 2. Groups and positions

**JavaScript**
```js
const re = /(?<day>\d{2})-(?<month>\d{2})-(\d{4})/g;
const text = "Joined 08-12-2026, renewed 01-01-2027";
let m;
while ((m = re.exec(text)) !== null) {
  console.log(m[0], m.groups.day, m[3], m.index, m.index + m[0].length);
}
// 08-12-2026 08 2026 7 17
// 01-01-2027 01 2027 27 37
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("(?<day>\\d{2})-(?<month>\\d{2})-(\\d{4})").
        matcher("Joined 08-12-2026, renewed 01-01-2027");
System.out.println(m.groupCount());   // 3 — known before any match
while (m.find()) {
    System.out.println(m.group() + " " + m.group("day") + " " + m.group(3) + " " + m.start() + " " + m.end());
}
// 08-12-2026 08 2026 7 17
// 01-01-2027 01 2027 27 37
```

**What changed:** in JS each `exec` returns a fresh match array; in Java the `Matcher` *is* the current match and you query it. Both number groups from 1 by their `(`; group 0 is the whole match. JS has no `groupCount()` — you'd count from a match array (`m.length - 1`).

## 3. Optional groups that did not match

**JavaScript**
```js
const m = /(\d+)(kg)?/.exec("weight 70");
console.log(m[1], m[2]);   // 70 undefined
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("(\\d+)(kg)?").matcher("weight 70");
m.find();
System.out.println(m.group(1) + " " + m.group(2)); // 70 null
System.out.println(m.start(2));                    // -1
try {
    Pattern.compile("x").matcher("y").group();     // no match yet
} catch (IllegalStateException e) {
    System.out.println("IllegalStateException");   // IllegalStateException
}
```

**What changed:** missing group = `undefined` in JS, `null` in Java (plus `-1` for its position). Asking a Java `Matcher` for a group before a successful match throws instead of returning nothing.

## 4. Replacing — templates and computed replacements

**JavaScript**
```js
const s = "Asha:21 Ravi:35";
console.log(s.replace(/(\w+):(\d+)/g, "$2-$1"));                     // 21-Asha 35-Ravi
console.log(s.replace(/\d+/g, age => String(Number(age) + 1)));      // Asha:22 Ravi:36
console.log("cost 5".replace(/\d/, "$$5"));                          // cost $5
```

**Java**
```java
import java.util.regex.*;

String s = "Asha:21 Ravi:35";
System.out.println(Pattern.compile("(\\w+):(\\d+)").matcher(s).replaceAll("$2-$1")); // 21-Asha 35-Ravi
System.out.println(Pattern.compile("\\d+").matcher(s)
        .replaceAll(r -> String.valueOf(Integer.parseInt(r.group()) + 1)));        // Asha:22 Ravi:36
System.out.println("cost 5".replaceFirst("\\d", Matcher.quoteReplacement("$5")));   // cost $5
```

**What changed:** both support `$1` templates and a function per match (Java 9+: `replaceAll(Function<MatchResult,String>)`). A literal `$` is `$$` in JS; in Java you escape it as `\\$` or wrap the text with `Matcher.quoteReplacement`.

## 5. Building the result step by step

**JavaScript**
```js
// No appendReplacement — you slice the string yourself around each match.
const s = "a1b2c3";
let out = "", last = 0;
for (const m of s.matchAll(/\d/g)) {
  out += s.slice(last, m.index) + "<" + m[0] * 10 + ">";
  last = m.index + m[0].length;
}
out += s.slice(last);
console.log(out); // a<10>b<20>c<30>
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("\\d").matcher("a1b2c3");
StringBuilder sb = new StringBuilder();
while (m.find()) {
    m.appendReplacement(sb, "<" + Integer.parseInt(m.group()) * 10 + ">");
}
m.appendTail(sb);
System.out.println(sb); // a<10>b<20>c<30>
```

**What changed:** Java's `Matcher` tracks "text since the last match" for you via `appendReplacement` + `appendTail`; in JS you do that slicing by hand (or just use a replacer function).

## 6. Streams of matches and regions

**JavaScript**
```js
const names = [..."Asha, Ravi, Meera".matchAll(/[A-Z]\w+/g)].map(m => m[0]);
console.log(names);                                     // [ 'Asha', 'Ravi', 'Meera' ]
const sticky = /\d+/y;                                   // y = match only at lastIndex
sticky.lastIndex = 4;
console.log(sticky.exec("abc 123")?.[0]);                // 123
```

**Java**
```java
import java.util.regex.*;

System.out.println(Pattern.compile("[A-Z]\\w+").matcher("Asha, Ravi, Meera")
        .results().map(MatchResult::group).toList());   // [Asha, Ravi, Meera]
Matcher m = Pattern.compile("\\d+").matcher("abc 123 456");
m.region(4, 7);                                          // only look at "123"
System.out.println(m.matches());                         // true
```

**What changed:** `matchAll` ≈ `results()` (a `Stream<MatchResult>`). JS has no regions; the closest is the sticky `y` flag with `lastIndex`, which pins *where* matching starts but not where it ends.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Matching engine | `RegExp` itself | separate `Matcher` per input |
| Next match | `re.exec(s)` with `g` | `m.find()` |
| Whole / prefix | anchors `^...$` / `^...` | `matches()` / `lookingAt()` |
| Group values | `m[1]`, `m.groups.name` | `m.group(1)`, `m.group("name")` |
| Missing group | `undefined` | `null`, position `-1` |
| Computed replace | `replace(re, fn)` | `replaceAll(r -> ...)` |
| Step-by-step build | manual slicing | `appendReplacement` / `appendTail` |
| All matches | `matchAll` | `results()` stream |
