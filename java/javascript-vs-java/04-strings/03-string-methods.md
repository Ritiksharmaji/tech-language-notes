# String Methods — JavaScript vs Java

> Companion to [03-string-methods.md](../../geeksforgeeks-notes/04-strings/03-string-methods.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Task | JavaScript | Java |
|---|---|---|
| Length | `s.length` | `s.length()` |
| Char at index | `s[i]`, `s.charAt(i)`, `s.at(-1)` | `s.charAt(i)` (returns a `char`) |
| Slice | `slice(b, e)`, `substring(b, e)` | `substring(b, e)` |
| Search | `indexOf`, `lastIndexOf`, `includes` | `indexOf`, `lastIndexOf`, `contains` |
| Case | `toUpperCase()`, `toLowerCase()` | same names |
| Trim | `trim()`, `trimStart()`, `trimEnd()` | `trim()`, `strip()`, `stripLeading()`, `stripTrailing()` |
| Replace all | `replaceAll(str, str)` (literal) | `replace(str, str)` (literal) — `replaceAll` is **regex** |
| Split | `split(str or regex)` | `split(regex)` — always regex |
| Join | `arr.join(sep)` | `String.join(sep, parts)` |
| Repeat | `repeat(n)` | `repeat(n)` (Java 11+) |
| Compare order | `localeCompare`, `<` / `>` | `compareTo`, `compareToIgnoreCase` |

## 1. Accessing and extracting

**JavaScript**
```js
const s = "Hello Java";
console.log(s.length);           // 10
console.log(s[6], s.charAt(6));  // J J
console.log(s.at(-1));           // a  — negative index from the end
console.log(s.substring(0, 5));  // Hello
console.log(s.slice(-4));        // Java
```

**Java**
```java
String s = "Hello Java";
System.out.println(s.length());             // 10
System.out.println(s.charAt(6));            // J
System.out.println(s.charAt(s.length() - 1)); // a — no negative indexes
System.out.println(s.substring(0, 5));      // Hello
System.out.println(s.substring(6));         // Java
```

**What changed:** same `[begin, end)` ranges, but Java has no `[]` on strings and no negative indexes; out-of-range indexes throw `StringIndexOutOfBoundsException` instead of returning `undefined`/`""`.

## 2. Searching

**JavaScript**
```js
const s = "banana";
console.log(s.indexOf("an"));      // 1
console.log(s.indexOf("an", 2));   // 3
console.log(s.lastIndexOf("an"));  // 3
console.log(s.includes("nan"));    // true
console.log(s.startsWith("ba"), s.endsWith("na")); // true true
```

**Java**
```java
String s = "banana";
System.out.println(s.indexOf("an"));      // 1
System.out.println(s.indexOf("an", 2));   // 3
System.out.println(s.lastIndexOf("an"));  // 3
System.out.println(s.contains("nan"));    // true
System.out.println(s.startsWith("ba") + " " + s.endsWith("na")); // true true
```

**What changed:** almost identical — only `includes` is called `contains` in Java.

## 3. Replace: the regex trap is reversed

**JavaScript**
```js
const s = "a.b.c";
console.log(s.replace(".", "-"));     // a-b.c — first only
console.log(s.replaceAll(".", "-"));  // a-b-c — literal string, all
console.log(s.replace(/\./g, "-"));   // a-b-c — regex
```

**Java**
```java
String s = "a.b.c";
System.out.println(s.replace(".", "-"));      // a-b-c — literal, ALL occurrences
System.out.println(s.replaceAll(".", "-"));   // ----- — regex: "." = any char!
System.out.println(s.replaceAll("\\.", "-")); // a-b-c
System.out.println(s.replaceFirst("\\.", "-")); // a-b.c
```

**What changed:** Java's `replace` already replaces **all**, and Java's `replaceAll` takes a **regex** — the opposite of what a JS developer expects.

## 4. Split and join

**JavaScript**
```js
console.log("a,b,,c,,".split(","));  // [ 'a', 'b', '', 'c', '', '' ]
console.log("a.b".split("."));       // [ 'a', 'b' ] — literal string
console.log(["x", "y", "z"].join("-")); // x-y-z
```

**Java**
```java
System.out.println(Arrays.toString("a,b,,c,,".split(",")));     // [a, b, , c] — trailing empties dropped
System.out.println(Arrays.toString("a,b,,c,,".split(",", -1))); // [a, b, , c, , ]
System.out.println("a.b".split(".").length);                    // 0 — "." is regex
System.out.println(Arrays.toString("a.b".split("\\.")));        // [a, b]
System.out.println(String.join("-", "x", "y", "z"));            // x-y-z
```

**What changed:** Java's `split` is always regex and drops trailing empty strings unless you pass a negative limit; joining is a static `String.join` rather than an array method.

## 5. Trimming, case, repeat, blank checks

**JavaScript**
```js
const s = "  Ravi  ";
console.log(`[${s.trim()}]`);           // [Ravi]
console.log(`[${s.trimStart()}]`);      // [Ravi  ]
console.log("ab".repeat(3));            // ababab
console.log("   ".trim() === "");       // true — no isBlank()
console.log("ravi".toUpperCase());      // RAVI
```

**Java**
```java
String s = "  Ravi  ";
System.out.println("[" + s.strip() + "]");        // [Ravi]
System.out.println("[" + s.stripLeading() + "]"); // [Ravi  ]
System.out.println("ab".repeat(3));               // ababab
System.out.println("   ".isBlank());              // true
System.out.println("ravi".toUpperCase(Locale.ROOT)); // RAVI
```

**What changed:** Java has two trim families — old ASCII-only `trim()` and Unicode-aware `strip()` (closer to JS `trim()`), plus ready-made `isBlank()`/`isEmpty()`. Pass `Locale.ROOT` for machine keys.

## 6. Comparing order

**JavaScript**
```js
console.log("apple" < "banana");                 // true
console.log("Apple".localeCompare("apple", undefined, { sensitivity: "base" })); // 0
const names = ["ravi", "Asha", "meena"];
console.log(names.sort());                       // [ 'Asha', 'meena', 'ravi' ]
```

**Java**
```java
System.out.println("apple".compareTo("banana") < 0);      // true
System.out.println("Apple".compareToIgnoreCase("apple")); // 0
System.out.println("Apple".equalsIgnoreCase("apple"));    // true
List<String> names = new ArrayList<>(List.of("ravi", "Asha", "meena"));
Collections.sort(names);
System.out.println(names);                                // [Asha, meena, ravi]
```

**What changed:** Java can't use `<`/`>` on strings; `compareTo` returns a negative / zero / positive number (check the sign only). Both sort by UTF-16 code, so uppercase comes first.

## Summary

| Gotcha | JavaScript | Java |
|---|---|---|
| Replace all literal | `replaceAll` | `replace` |
| Regex replace | `replace(/re/g, ...)` | `replaceAll(regex, ...)` |
| `split(".")` | literal | regex → escape `"\\."` |
| Trailing empties in split | kept | dropped (use limit `-1`) |
| Negative index | `at(-1)`, `slice(-n)` | not supported |
| Out of range | `undefined` / `""` | exception |
| Ordering | `<`, `localeCompare` | `compareTo` |
