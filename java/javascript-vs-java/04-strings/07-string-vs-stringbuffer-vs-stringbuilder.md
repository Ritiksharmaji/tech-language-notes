# String vs StringBuffer vs StringBuilder — JavaScript vs Java

> Companion to [07-string-vs-stringbuffer-vs-stringbuilder.md](../../geeksforgeeks-notes/04-strings/07-string-vs-stringbuffer-vs-stringbuilder.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has exactly **one** text type (the immutable `string`). Java splits the job across three classes; the JS column shows which JS habit each one replaces.

## At a glance

| | JS `string` | Java `String` | Java `StringBuilder` | Java `StringBuffer` |
|---|---|---|---|---|
| Mutable? | ❌ | ❌ | ✅ | ✅ |
| Thread-safe? | n/a | ✅ (immutable) | ❌ | ✅ synchronized |
| Literal syntax | `"..."`, `` `...` `` | `"..."` | ❌ | ❌ |
| Content equality | `===` | `equals` | ❌ identity | ❌ identity |
| Good map key | ✅ | ✅ | ❌ | ❌ |
| JS habit it replaces | — | any normal string | array + `join` / `+=` in a loop | worker-per-chunk + combine |

## 1. Immutable vs mutable

**JavaScript**
```js
let s = "Asha";
const t = s;
s += "!";
console.log(t, s); // Asha Asha! — t still points to the old string
```

**Java**
```java
String s = "Asha";
String t = s;
s += "!";
System.out.println(t + " " + s);   // Asha Asha!

StringBuilder b = new StringBuilder("Asha");
StringBuilder c = b;               // same object
b.append("!");
System.out.println(c);             // Asha! — the change is visible through c
```

**What changed:** `String` behaves exactly like a JS string. A builder is a mutable object, so every reference sees edits — like sharing a JS array.

## 2. Picking the right type

**JavaScript**
```js
// One type for everything
const greeting = "Hi";                                // fixed value
const csv = [1, 2, 3].map(n => n * 2).join(",");      // built step by step
console.log(greeting, csv);                           // Hi 2,4,6
```

**Java**
```java
String greeting = "Hi";                     // 1. doesn't change → String
StringBuilder csv = new StringBuilder();    // 2. built in one thread → StringBuilder
for (int n : new int[]{1, 2, 3}) {
    if (csv.length() > 0) csv.append(',');
    csv.append(n * 2);
}
System.out.println(greeting + " " + csv);   // Hi 2,4,6
// 3. one buffer truly shared by threads → StringBuffer (rare)
```

**What changed:** in Java you choose by mutability and threading; in JS you never choose.

## 3. Converting between them

**JavaScript**
```js
const parts = ["Ra"];          // "builder"
parts.push("vi");
const s = parts.join("");      // builder → string
const again = [s];             // string → "builder"
console.log(s, again.length);  // Ravi 1
```

**Java**
```java
StringBuilder sb = new StringBuilder("Ra").append("vi");
String s = sb.toString();                    // builder → String
StringBuffer buf = new StringBuffer(sb);     // builder → buffer (any CharSequence)
StringBuilder back = new StringBuilder(s);   // String → builder
System.out.println(s + " " + buf + " " + back); // Ravi Ravi Ravi
```

**What changed:** Java converts with constructors and `toString()`, all through the shared `CharSequence` interface.

## 4. API design: accept `CharSequence`, return `String`

**JavaScript**
```js
// Duck typing: accept anything, convert with String(...)
function initials(name) {
  return String(name).split(" ").map(w => w[0]).join("");
}
console.log(initials("Asha Rao"));  // AR
```

**Java**
```java
static String initials(CharSequence name) {          // String, StringBuilder, StringBuffer all OK
    StringBuilder out = new StringBuilder();
    for (String w : name.toString().split(" ")) out.append(w.charAt(0));
    return out.toString();                            // return an immutable String
}
System.out.println(initials("Asha Rao"));                     // AR
System.out.println(initials(new StringBuilder("Ravi Kumar"))); // RK
```

**What changed:** Java states "any text" in the parameter type; returning `String` (not the builder) stops callers from mutating your result.

## 5. Speed: where the difference really is

**JavaScript**
```js
let s = "";
for (let i = 0; i < 50_000; i++) s += "a";
console.log(s.length); // 50000 — engine optimises this, no separate builder type needed
```

**Java**
```java
int n = 20_000;
long t0 = System.nanoTime();
String s = ""; for (int i = 0; i < n; i++) s += "a";
long tString = System.nanoTime() - t0;

t0 = System.nanoTime();
StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) sb.append("a");
long tBuilder = System.nanoTime() - t0;

t0 = System.nanoTime();
StringBuffer sf = new StringBuffer(); for (int i = 0; i < n; i++) sf.append("a");
long tBuffer = System.nanoTime() - t0;

System.out.println(tBuilder < tString && tBuffer < tString); // true — String += is the slow one
```

**What changed:** the big gap in Java is `String +=` vs either builder; `StringBuilder` vs `StringBuffer` is a small difference on modern JVMs.

## Summary

| Situation | JavaScript | Java |
|---|---|---|
| Fixed text, keys, messages | `string` | `String` |
| Build text in a loop (one thread) | `+=` or array + `join` | `StringBuilder` |
| Text edited by several threads | not possible — combine worker results | `StringBuffer` (or per-thread + combine) |
| Parameter meaning "any text" | anything + `String(x)` | `CharSequence` |
| Return type | `string` | `String` |
