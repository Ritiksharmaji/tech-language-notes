# String Class — JavaScript vs Java

> Companion to [04-string-class.md](../../geeksforgeeks-notes/04-strings/04-string-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| The type | primitive `string` + `String` wrapper/prototype | `public final class String` |
| Can you add methods to it? | yes — `String.prototype.x = ...` (bad idea) | no — class is `final` |
| Can you subclass it? | `class X extends String` works | ❌ cannot inherit from final |
| From chars | `String.fromCharCode(...)`, `arr.join("")` | `new String(char[])`, `String.valueOf(char[])` |
| From bytes | `TextDecoder`, `Buffer.toString("utf8")` | `new String(bytes, StandardCharsets.UTF_8)` |
| To bytes | `TextEncoder`, `Buffer.from(s, "utf8")` | `s.getBytes(StandardCharsets.UTF_8)` |
| Any value → string | `String(x)`, `` `${x}` `` | `String.valueOf(x)` |
| Shared contracts | none (duck typing) | `CharSequence`, `Comparable<String>`, `Serializable` |

## 1. `final` — no extending, no monkey-patching

**JavaScript**
```js
class Shout extends String {
  loud() { return this.toUpperCase() + "!"; }
}
console.log(new Shout("hi").loud()); // HI!

// Patching the prototype also "works" — but pollutes every string in the program
String.prototype.twice = function () { return this + this; };
console.log("ab".twice());           // abab
delete String.prototype.twice;
```

**Java**
```java
// class Shout extends String {}   // ❌ cannot inherit from final java.lang.String
static String loud(String s) {     // the Java way: a static helper
    return s.toUpperCase() + "!";
}
System.out.println(loud("hi"));    // HI!
```

**What changed:** Java locks `String` down (`final`) so its immutability and pooling can't be broken; extra behaviour goes into utility methods.

## 2. Building strings from chars and code points

**JavaScript**
```js
const chars = ["A", "s", "h", "a"];
console.log(chars.join(""));                    // Asha
console.log(String.fromCharCode(82, 97, 118, 105)); // Ravi
console.log(String.fromCodePoint(0x1F600));     // 😀
```

**Java**
```java
char[] chars = {'A', 's', 'h', 'a'};
System.out.println(new String(chars));          // Asha
System.out.println(String.valueOf(chars, 1, 3)); // sha — offset + count
int[] cps = {0x1F600};
System.out.println(new String(cps, 0, 1));      // 😀
```

**What changed:** Java uses constructors / `valueOf` on typed arrays (`char[]`, `int[]`); JS builds from loose arguments or array `join`.

## 3. Bytes and charsets

**JavaScript**
```js
const bytes = new TextEncoder().encode("café");
console.log(bytes.length);                  // 5 — é is 2 bytes in UTF-8
console.log(new TextDecoder("utf-8").decode(bytes)); // café
console.log(Buffer.from("café", "utf8").toString("hex")); // 636166c3a9
```

**Java**
```java
import java.nio.charset.StandardCharsets;
byte[] bytes = "café".getBytes(StandardCharsets.UTF_8);
System.out.println(bytes.length);                                // 5
System.out.println(new String(bytes, StandardCharsets.UTF_8));   // café
System.out.println(new String(bytes, StandardCharsets.ISO_8859_1)); // cafÃ© — wrong charset
```

**What changed:** JS's encoders default to UTF-8. Java 17's no-argument `getBytes()` / `new String(bytes)` use the **OS default** charset (UTF-8 everywhere only from Java 18), so always pass one.

## 4. Converting other values to strings

**JavaScript**
```js
console.log(String(42), String(true), String(null)); // 42 true null
console.log(`${[1, 2]}`);                           // 1,2
console.log(String({ a: 1 }));                      // [object Object]
```

**Java**
```java
System.out.println(String.valueOf(42) + " " + String.valueOf(true)); // 42 true
Object nothing = null;
System.out.println(String.valueOf(nothing));        // null
System.out.println(String.valueOf(new int[]{1, 2}).startsWith("[I@")); // true — type@hash
System.out.println(Arrays.toString(new int[]{1, 2})); // [1, 2]
```

**What changed:** both call a `toString` under the hood; Java arrays don't override it, so use `Arrays.toString`.

## 5. Interfaces: `CharSequence` and `Comparable`

**JavaScript**
```js
// No interfaces — any object with the right shape is accepted (duck typing)
function countVowels(text) {
  return [...String(text)].filter(c => "aeiou".includes(c)).length;
}
console.log(countVowels("meena"));       // 3
console.log(["ravi", "asha"].sort());    // [ 'asha', 'ravi' ]
```

**Java**
```java
static long countVowels(CharSequence text) {     // accepts String, StringBuilder, StringBuffer
    return text.chars().filter(c -> "aeiou".indexOf(c) >= 0).count();
}
System.out.println(countVowels("meena"));                    // 3
System.out.println(countVowels(new StringBuilder("asha")));  // 2
System.out.println(new TreeSet<>(List.of("ravi", "asha")));  // [asha, ravi] — uses Comparable<String>
```

**What changed:** Java expresses "anything string-like" and "sortable" through declared interfaces the compiler checks; JS just tries the call at runtime.

## 6. Hash codes

**JavaScript**
```js
// No built-in string hash — Map/Set hash strings internally, you never see it
const m = new Map([["Asha", 1]]);
console.log(m.get("As" + "ha")); // 1
```

**Java**
```java
System.out.println("Asha".hashCode() == ("As" + "ha").hashCode()); // true — content-based, cached
Map<String, Integer> m = new HashMap<>(Map.of("Asha", 1));
System.out.println(m.get("As" + "ha"));                            // 1
```

**What changed:** Java exposes `hashCode()` (computed from the characters and cached in the object), which is why strings make perfect `HashMap` keys.

## Summary

| Area | JavaScript | Java |
|---|---|---|
| Extensibility | prototype patching / subclassing allowed | `final`, use static helpers |
| From chars | `fromCharCode`, `join` | constructors, `valueOf` |
| Bytes ↔ text | `TextEncoder`/`TextDecoder`, `Buffer` (UTF-8 default) | `getBytes`/`new String` with explicit `Charset` |
| Any → string | `String(x)` | `String.valueOf(x)` |
| "String-like" parameter | duck typing | `CharSequence` |
| Hash | hidden | `hashCode()`, cached |
