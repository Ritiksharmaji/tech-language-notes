# Character Classes — JavaScript vs Java

> Companion to [03-character-classes.md](../../geeksforgeeks-notes/08-regex/03-character-classes.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

The basic classes (`[abc]`, `[a-z]`, `[^0-9]`, `\d`, `\w`, `\s`, `.`) mean the same in both languages. Java adds **set operations inside brackets** (union, `&&` intersection, subtraction) that plain JS regex does not have — modern JS only gets them with the newer `v` flag.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Simple / range / negation | `[abc]`, `[a-z]`, `[^abc]` | same |
| Union | `[a-cx-z]` | `[a-cx-z]` or `[a-c[x-z]]` |
| Intersection / subtraction | only with `v` flag: `[\w&&\d]`, `[[a-z]--[aeiou]]` | `[a-z&&[def]]`, `[a-z&&[^aeiou]]` |
| `\d`, `\w`, `\s` | ASCII digits/word; `\s` is Unicode-aware | ASCII by default |
| Unicode classes | `\p{L}` needs the `u` flag | `\p{L}` always available |
| `\h`, `\v` horizontal/vertical space | not available (`\v` = vertical tab char) | available |
| Writing it | `/\d/` | `"\\d"` |

## 1. Custom classes: simple, range, negation

**JavaScript**
```js
const show = (re, ...xs) => xs.map(x => `${x}=${re.test(x)}`).join(" ");
console.log(show(/^[abc]$/, "a", "d"));   // a=true d=false
console.log(show(/^[a-f]$/, "c", "z"));   // c=true z=false
console.log(show(/^[^0-9]$/, "x", "7"));  // x=true 7=false
```

**Java**
```java
String show(String re, String... xs) {
    StringBuilder sb = new StringBuilder();
    for (String x : xs) sb.append(x).append('=').append(x.matches(re)).append(' ');
    return sb.toString().trim();
}
System.out.println(show("[abc]", "a", "d"));   // a=true d=false
System.out.println(show("[a-f]", "c", "z"));   // c=true z=false
System.out.println(show("[^0-9]", "x", "7"));  // x=true 7=false
```

**What changed:** the classes are identical. JS needs `^...$` to test a single whole character; Java's `String.matches` already checks the whole string.

## 2. Union, intersection, subtraction

**JavaScript**
```js
// Classic JS: no nested classes or &&, so union is written flat.
console.log(/^[a-cx-z]$/.test("y"));          // true
// Intersection/subtraction need the v flag (newer engines); check before using it.
let vFlag = true;
try { new RegExp("[a-z]", "v"); } catch { vFlag = false; }
if (vFlag) {
  console.log(new RegExp("^[[a-z]--[aeiou]]$", "v").test("k")); // true  (consonant)
  console.log(new RegExp("^[[a-z]--[aeiou]]$", "v").test("o")); // false
} else {
  console.log(/^[b-df-hj-np-tv-z]$/.test("k"));              // true  (spelled out by hand)
  console.log(/^[b-df-hj-np-tv-z]$/.test("o"));              // false
}
```

**Java**
```java
System.out.println("y".matches("[a-c[x-z]]"));       // true  — union
System.out.println("e".matches("[a-z&&[def]]"));     // true  — intersection
System.out.println("a".matches("[a-z&&[def]]"));     // false
System.out.println("k".matches("[a-z&&[^aeiou]]"));  // true  — subtraction (consonant)
System.out.println("o".matches("[a-z&&[^aeiou]]"));  // false
```

**What changed:** Java has had `&&` and nested `[...]` for a long time. In JS you either list the ranges yourself or use the newer `v` flag, which writes subtraction as `[[a-z]--[aeiou]]` instead of `&&[^...]`.

## 3. Predefined classes

**JavaScript**
```js
console.log(/^\d$/.test("5"), /^\w$/.test("_"), /^\w$/.test("-")); // true true false
console.log(/^\s$/.test(" "), /^.$/.test("\n"));                     // true false
console.log(/^\s$/.test("\u00A0"));                                  // true — JS \s includes non-breaking space
```

**Java**
```java
System.out.println("5".matches("\\d") + " " + "_".matches("\\w") + " " + "-".matches("\\w")); // true true false
System.out.println(" ".matches("\\s") + " " + "\n".matches("."));                            // true false
System.out.println("\u00A0".matches("\\s"));   // false — Java \s is ASCII only by default
System.out.println("\u00A0".matches("\\h"));   // true  — \h = horizontal whitespace
```

**What changed:** same letters, one subtle difference: JS `\s` is Unicode-aware, Java's `\s` is ASCII unless you turn on `UNICODE_CHARACTER_CLASS`. Java also has `\h`/`\v` for horizontal/vertical whitespace.

## 4. Unicode classes

**JavaScript**
```js
console.log(/^\p{L}+$/u.test("नमस्ते"));   // false — Devanagari vowel signs are marks (\p{M}), not letters
console.log(/^[\p{L}\p{M}]+$/u.test("नमस्ते")); // true
console.log(/^\d$/.test("४"));             // false — \d is ASCII only in JS
console.log(/^\p{Nd}$/u.test("४"));        // true  — any decimal digit
```

**Java**
```java
System.out.println("नमस्ते".matches("\\p{L}+"));          // false — marks are not letters
System.out.println("नमस्ते".matches("[\\p{L}\\p{M}]+"));  // true
System.out.println("४".matches("\\d"));                  // false — ASCII by default
System.out.println("४".matches("(?U)\\d"));              // true  — Unicode mode
System.out.println("asha".matches("\\p{Lower}+"));       // true  — POSIX-style class
```

**What changed:** both support `\p{...}`; JS requires the `u` flag for it. Java's `(?U)` flag makes `\d`/`\w`/`\s` themselves Unicode-aware, which JS never does for `\d` and `\w`. POSIX names like `\p{Lower}` are Java-only.

## 5. Literal characters inside brackets

**JavaScript**
```js
console.log(["." , "+", "-", "x"].map(c => /^[.+-]$/.test(c)).join(" ")); // true true true false
console.log(/^[\d_]+$/.test("12_3"));                                      // true
console.log(/^[a-z]+$/i.test("ASHA"));                                     // true — i flag
```

**Java**
```java
System.out.println(".".matches("[.+-]") + " " + "+".matches("[.+-]") + " " + "-".matches("[.+-]") + " " + "x".matches("[.+-]")); // true true true false
System.out.println("12_3".matches("[\\d_]+"));    // true
System.out.println("ASHA".matches("(?i)[a-z]+"));  // true — inline flag
```

**What changed:** nothing in the rules — inside `[ ]`, `.` `+` `*` `?` are literal, `-` is literal at the edges, predefined classes still work. Only the case-insensitive switch differs (`/i` vs `(?i)`).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| `[abc]`, `[a-z]`, `[^...]` | same | same |
| Nested union `[a-c[x-z]]` | ❌ (write flat) | ✅ |
| Intersection / subtraction | only with `v` flag | `&&` always |
| `\s` and non-breaking space | matches | doesn't (ASCII) |
| Unicode `\d`/`\w` | never (use `\p{Nd}`) | `(?U)` flag |
| `\p{...}` | needs `u` flag | built in, plus POSIX names |
| `\h` / `\v` | ❌ | ✅ |
