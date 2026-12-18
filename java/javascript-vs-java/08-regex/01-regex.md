# Regular Expressions — JavaScript vs Java

> Companion to [01-regex.md](../../geeksforgeeks-notes/08-regex/01-regex.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Both languages use almost the same regex syntax (`[a-z]`, `\d`, `+`, `{n,m}`, groups, `^`/`$`). The big differences are **how you write the pattern** (JS has a literal `/.../`, Java only has strings) and **where the methods live** (JS: on `RegExp` and `String`; Java: `Pattern` + `Matcher` in `java.util.regex`).

## At a glance

| | JavaScript | Java |
|---|---|---|
| Writing a pattern | literal `/\d+/` or `new RegExp("\\d+")` | only a string: `Pattern.compile("\\d+")` |
| Backslashes | single in a literal (`/\d/`) | always doubled (`"\\d"`) |
| Compiled pattern object | `RegExp` | `Pattern` (immutable) |
| Running it | methods on `RegExp` / `String` | a separate `Matcher` object |
| Whole-string match | `/^...$/.test(s)` | `matcher.matches()` |
| Find anywhere | `re.test(s)` / `s.search(re)` | `matcher.find()` |
| Flags | after the literal: `/x/gi` | `Pattern.CASE_INSENSITIVE` or inline `(?i)` |
| Invalid regex | `SyntaxError` | `PatternSyntaxException` (unchecked) |

## 1. Writing and compiling a pattern

**JavaScript**
```js
const pin = /\d{6}/;                    // regex literal, compiled once when the code loads
const pin2 = new RegExp("\\d{6}");      // from a string — backslash doubled, just like Java
console.log(pin.source, pin2.source);   // \d{6} \d{6}
console.log(pin instanceof RegExp);     // true
```

**Java**
```java
import java.util.regex.*;

Pattern pin = Pattern.compile("\\d{6}");   // no literal syntax — always a String
System.out.println(pin.pattern());         // \d{6}
System.out.println(pin.getClass().getSimpleName()); // Pattern
```

**What changed:** Java has no `/.../` literal, so every regex is a string and every `\` must be written `\\`. Both compile the pattern into an object you can reuse.

## 2. Whole match vs find anywhere

**JavaScript**
```js
const digits = /\d+/;
console.log(digits.test("order 42"));        // true  — found somewhere
console.log(/^\d+$/.test("order 42"));       // false — anchors force a whole-string match
console.log(/^\d{6}$/.test("411001"));       // true
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("\\d+").matcher("order 42");
System.out.println(m.find());                         // true  — found somewhere
System.out.println(m.matches());                      // false — whole input must match
System.out.println(Pattern.matches("\\d{6}", "411001")); // true
System.out.println("411001".matches("\\d{6}"));       // true — String shortcut, also whole-string
```

**What changed:** JS's `test` is always "find anywhere"; you add `^...$` to validate. Java has two methods — `find()` (anywhere) and `matches()` (whole input, as if `^...$` were there). `String.matches` in Java is whole-string — not like JS `str.match`.

## 3. Looping over all matches

**JavaScript**
```js
const text = "Asha 21, Ravi 35, Meera 28";
for (const m of text.matchAll(/(\w+) (\d+)/g)) {   // needs the g flag
  console.log(m[1], m[2], m.index);
}
// Asha 21 0
// Ravi 35 9
// Meera 28 18
```

**Java**
```java
import java.util.regex.*;

String text = "Asha 21, Ravi 35, Meera 28";
Matcher m = Pattern.compile("(\\w+) (\\d+)").matcher(text);
while (m.find()) {                                  // no flag needed
    System.out.println(m.group(1) + " " + m.group(2) + " " + m.start());
}
// Asha 21 0
// Ravi 35 9
// Meera 28 18
```

**What changed:** JS uses the `g` flag with `matchAll` (or `exec` in a loop). Java keeps the state in a `Matcher`: each `find()` moves to the next match, and `group(n)` / `start()` read the current one.

## 4. Replace and split

**JavaScript**
```js
console.log("2026-12-18".replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1")); // 18/12/2026
console.log("a1b22c333".replace(/\d+/g, "#"));                    // a#b#c#
console.log("a1b22c333".replace(/\d+/, "#"));                     // a#b22c333
console.log("Asha,  Ravi ,Meera".split(/\s*,\s*/));               // [ 'Asha', 'Ravi', 'Meera' ]
```

**Java**
```java
System.out.println("2026-12-18".replaceAll("(\\d+)-(\\d+)-(\\d+)", "$3/$2/$1")); // 18/12/2026
System.out.println("a1b22c333".replaceAll("\\d+", "#"));                      // a#b#c#
System.out.println("a1b22c333".replaceFirst("\\d+", "#"));                    // a#b22c333
System.out.println(java.util.Arrays.toString("Asha,  Ravi ,Meera".split("\\s*,\\s*"))); // [Asha, Ravi, Meera]
```

**What changed:** in JS the `g` flag decides "first vs all"; Java picks by method name — `replaceAll` vs `replaceFirst`. Group references `$1` work the same. Note Java's `String.replace` does **not** take a regex (it's literal), while `replaceAll` always does.

## 5. Flags

**JavaScript**
```js
console.log(/asha/i.test("ASHA"));                 // true — i = ignore case
console.log("a\nb".match(/^b$/m) !== null);        // true — m = ^ and $ per line
console.log(/a.b/s.test("a\nb"));                  // true — s = dot matches newline
```

**Java**
```java
import java.util.regex.*;

System.out.println(Pattern.compile("asha", Pattern.CASE_INSENSITIVE).matcher("ASHA").matches()); // true
System.out.println(Pattern.compile("^b$", Pattern.MULTILINE).matcher("a\nb").find());          // true
System.out.println(Pattern.compile("a.b", Pattern.DOTALL).matcher("a\nb").matches());          // true
System.out.println("ASHA".matches("(?i)asha"));    // true — inline flag inside the pattern
```

**What changed:** same three ideas (`i`, `m`, `s`), but Java passes them as `Pattern` constants or inline `(?i)`, `(?m)`, `(?s)`. JS has no `g` equivalent in Java because "global" is just calling `find()` again.

## 6. Invalid patterns

**JavaScript**
```js
try {
  new RegExp("[a-z");
} catch (e) {
  console.log(e.name);              // SyntaxError
}
```

**Java**
```java
import java.util.regex.*;

try {
    Pattern.compile("[a-z");
} catch (PatternSyntaxException e) {
    System.out.println(e.getClass().getSimpleName()); // PatternSyntaxException
    System.out.println(e.getDescription());           // Unclosed character class
}
```

**What changed:** a bad JS literal (`/[a-z/`) fails when the file loads; a bad Java string pattern always fails at runtime when compiled, with an unchecked `PatternSyntaxException`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Pattern | `/re/flags` or `new RegExp(str)` | `Pattern.compile(str, flags)` |
| Escaping | `\d` in a literal | `"\\d"` always |
| Validate whole string | `/^re$/.test(s)` | `matcher.matches()` / `s.matches(re)` |
| Search | `re.test(s)`, `s.match(re)` | `matcher.find()` |
| All matches | `s.matchAll(/re/g)` | `while (m.find())` |
| Replace | `s.replace(re, r)` (`g` = all) | `replaceAll` / `replaceFirst` |
| Bad regex | `SyntaxError` | `PatternSyntaxException` |
