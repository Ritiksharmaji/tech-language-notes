# Quantifiers — JavaScript vs Java

> Companion to [04-quantifiers.md](../../geeksforgeeks-notes/08-regex/04-quantifiers.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Greedy (`*`, `+`, `?`, `{n,m}`) and lazy (`*?`, `+?`, ...) quantifiers behave the same in both languages. Java adds a third mode — **possessive** (`*+`, `++`, ...) — and atomic groups `(?>...)`, which JavaScript regex does not have.

## At a glance

| | JavaScript | Java |
|---|---|---|
| `*` `+` `?` `{n}` `{n,}` `{n,m}` | ✅ | ✅ |
| Lazy `*?` `+?` `{n,m}?` | ✅ | ✅ |
| Possessive `*+` `++` | ❌ `SyntaxError` | ✅ |
| Atomic group `(?>...)` | ❌ | ✅ |
| `x{,3}` | literal text `x{,3}` (no error) | `PatternSyntaxException` |
| Empty matches with `*` | yes (`matchAll`) | yes (`find`) |

## 1. Basic quantifiers

**JavaScript**
```js
const whole = (re, s) => new RegExp(`^(?:${re})$`).test(s);
console.log(whole("0*\\d", "0007"));                       // true
console.log(whole("ab*", "a"), whole("ab+", "a"));         // true false
console.log(whole("colou?r", "color"), whole("colou?r", "colour")); // true true
console.log(whole("\\d{6}", "411001"), whole("\\d{2,}", "9"));     // true false
console.log(whole("(ab)+", "ababab"), whole("ab+", "abab"));       // true false
```

**Java**
```java
System.out.println("0007".matches("0*\\d"));                                   // true
System.out.println("a".matches("ab*") + " " + "a".matches("ab+"));             // true false
System.out.println("color".matches("colou?r") + " " + "colour".matches("colou?r")); // true true
System.out.println("411001".matches("\\d{6}") + " " + "9".matches("\\d{2,}")); // true false
System.out.println("ababab".matches("(ab)+") + " " + "abab".matches("ab+"));   // true false
```

**What changed:** the quantifier syntax is identical. As always, JS needs anchors (wrapped here in a helper) to imitate Java's whole-string `matches`.

## 2. Greedy vs lazy

**JavaScript**
```js
const all = (re, s) => [...s.matchAll(re)].map(m => `[${m[0]}]`).join(" ");
const html = "<b>Hi</b> <i>there</i>";
console.log(all(/<.+>/g, html));        // [<b>Hi</b> <i>there</i>]
console.log(all(/<.+?>/g, html));       // [<b>] [</b>] [<i>] [</i>]
console.log(all(/<[^>]+>/g, html));     // [<b>] [</b>] [<i>] [</i>]
console.log(all(/\d{2,3}/g, "1234567"));  // [123] [456]
console.log(all(/\d{2,3}?/g, "1234567")); // [12] [34] [56]
```

**Java**
```java
import java.util.regex.*;
import java.util.stream.*;

String all(String re, String s) {
    return Pattern.compile(re).matcher(s).results()
            .map(r -> "[" + r.group() + "]").collect(Collectors.joining(" "));
}
String html = "<b>Hi</b> <i>there</i>";
System.out.println(all("<.+>", html));          // [<b>Hi</b> <i>there</i>]
System.out.println(all("<.+?>", html));         // [<b>] [</b>] [<i>] [</i>]
System.out.println(all("<[^>]+>", html));       // [<b>] [</b>] [<i>] [</i>]
System.out.println(all("\\d{2,3}", "1234567"));  // [123] [456]
System.out.println(all("\\d{2,3}?", "1234567")); // [12] [34] [56]
```

**What changed:** nothing in behaviour — greedy takes as much as it can then backtracks, lazy takes as little as it can. The negated class `[^>]+` is the clearer choice in both.

## 3. Possessive quantifiers — Java only

**JavaScript**
```js
console.log(/^a+a$/.test("aaaa"));    // true — greedy gives one 'a' back
try {
  new RegExp("^a++a$");
} catch (e) {
  console.log(e.name);                // SyntaxError — JS has no possessive quantifiers
}
// Closest JS trick: a lookahead + backreference behaves like an atomic group.
console.log(/^(?=(a+))\1a$/.test("aaaa")); // false — \1 grabbed all four, never gives back
```

**Java**
```java
System.out.println("aaaa".matches("a+a"));      // true  — greedy backtracks
System.out.println("aaaa".matches("a++a"));     // false — possessive never gives back
System.out.println("aaaa".matches("a+?a"));     // true  — lazy grows until it fits
System.out.println("aaaa".matches("(?>a+)a"));  // false — atomic group, same idea
```

**What changed:** Java lets you forbid backtracking (`++`, `*+`, `(?>...)`) for speed and to stop runaway patterns. JS has no syntax for it; the `(?=(X))\1` lookahead trick is the usual workaround.

## 4. `{,n}` and literal braces

**JavaScript**
```js
console.log(/^x{,3}$/.test("x{,3}"));   // true — not a quantifier in JS, just literal text
console.log(/^x{0,3}$/.test("xx"));     // true — the real "up to 3"
console.log(/^\{\d+\}$/.test("{42}"));  // true — escaped braces
```

**Java**
```java
import java.util.regex.*;

try {
    Pattern.compile("x{,3}");
} catch (PatternSyntaxException e) {
    System.out.println(e.getDescription());   // Illegal repetition
}
System.out.println("xx".matches("x{0,3}"));   // true
System.out.println("{42}".matches("\\{\\d+\\}")); // true
```

**What changed:** a malformed `{...}` is silently literal in (non-`u`) JS but an error in Java. Write `{0,n}` in both, and escape literal braces (`\\{` in a Java string).

## 5. Empty matches

**JavaScript**
```js
console.log([..."bab".matchAll(/a*/g)].map(m => `[${m[0]}]@${m.index}`).join(" "));
// []@0 [a]@1 []@2 []@3
```

**Java**
```java
import java.util.regex.*;

Matcher m = Pattern.compile("a*").matcher("bab");
StringBuilder sb = new StringBuilder();
while (m.find()) sb.append("[").append(m.group()).append("]@").append(m.start()).append(" ");
System.out.println(sb.toString().trim());
// []@0 [a]@1 []@2 []@3
```

**What changed:** identical — a pattern that can match nothing will report empty matches between characters. Use `+` instead of `*` when you only want real content.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Greedy `*` `+` `?` `{n,m}` | ✅ | ✅ same |
| Lazy `*?` `+?` | ✅ | ✅ same |
| Possessive `++` `*+` | ❌ | ✅ |
| Atomic `(?>...)` | ❌ (lookahead + `\1` trick) | ✅ |
| `x{,3}` | literal text | `PatternSyntaxException` |
| Empty matches from `*` | yes | yes |
