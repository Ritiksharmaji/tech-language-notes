# Strings — JavaScript vs Java

> Companion to [01-strings.md](../../geeksforgeeks-notes/04-strings/01-strings.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| What a string is | a **primitive** (`typeof "x"` → `"string"`) | an **object** of class `java.lang.String` |
| Mutable? | no — immutable | no — immutable |
| Quotes | `'...'`, `"..."`, `` `...` `` | `"..."` only (`'a'` is a `char`) |
| Multi-line | template literal `` `...` `` | text block `"""` (Java 15+) |
| Interpolation | `` `Hi ${name}` `` | `+`, `String.format`, `"...".formatted(...)` |
| Comparing text | `===` compares content | `==` compares **identity** → use `equals` |
| Empty vs missing | `""` vs `null` / `undefined` | `""` vs `null` (method call on `null` → `NullPointerException`) |
| Internal encoding | UTF-16 code units | UTF-16 model, stored compactly as Latin-1 bytes when possible (Java 9+) |

## 1. Creating a string

**JavaScript**
```js
const a = "Asha";
const b = 'Asha';
const c = `Asha`;
const d = new String("Asha"); // wrapper object — almost never used

console.log(typeof a, typeof d); // string object
console.log(a === b, a === c);   // true true
console.log(a === d);            // false — object vs primitive
```

**Java**
```java
String a = "Asha";                 // literal → goes to the string pool
String b = new String("Asha");     // forces a new heap object
// String c = 'Asha';              // ❌ unclosed character literal
System.out.println(a == "Asha");   // true  — same pooled object
System.out.println(a == b);        // false — different objects
System.out.println(a.equals(b));   // true  — same characters
```

**What changed:** Java strings are always objects; literals are shared through the **string pool**, and `new String(...)` is the Java cousin of JS's `new String(...)` — avoid it in both.

## 2. Immutability — methods return a new string

**JavaScript**
```js
let name = "ravi";
name.toUpperCase();           // result thrown away
console.log(name);            // ravi
name = name.toUpperCase();    // keep it by reassigning
console.log(name);            // RAVI

const s = "hello";
try {
  s[0] = "J";                 // strict mode (ES modules) → TypeError; sloppy mode → silently ignored
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
console.log(s); // hello
```

**Java**
```java
String name = "ravi";
name.toUpperCase();              // result thrown away
System.out.println(name);        // ravi
name = name.toUpperCase();
System.out.println(name);        // RAVI
// name.charAt(0) = 'J';         // ❌ unexpected type (required: variable, found: value)
```

**What changed:** nothing in the rule — both languages make strings immutable. Java just has no index-assignment syntax at all, so the mistake is a compile error.

## 3. Concatenation and interpolation

**JavaScript**
```js
const age = 30;
console.log("Age: " + age);   // Age: 30
console.log(1 + 2 + "x");     // 3x
console.log("x" + 1 + 2);     // x12
console.log(`Age: ${age + 1}`); // Age: 31
```

**Java**
```java
int age = 30;
System.out.println("Age: " + age);               // Age: 30
System.out.println(1 + 2 + "x");                 // 3x
System.out.println("x" + 1 + 2);                 // x12
System.out.println("Age: %d".formatted(age + 1)); // Age: 31
System.out.println(String.format("%s is %d", "Asha", age)); // Asha is 30
```

**What changed:** `+` works left to right exactly like JS. Java has no `${}` interpolation — use `String.format` / `formatted` (printf-style placeholders).

## 4. Multi-line text

**JavaScript**
```js
const poem = `Roses
  are red`;
console.log(poem);
// Roses
//   are red
```

**Java**
```java
String poem = """
    Roses
      are red""";
System.out.println(poem);
// Roses
//   are red
```

**What changed:** Java text blocks (`"""`, Java 15+) strip the common leading indentation automatically; a JS template literal keeps every space you type.

## 5. Length and Unicode

**JavaScript**
```js
console.log("Ravi".length);      // 4
console.log("😀".length);        // 2 — UTF-16 code units
console.log([..."😀"].length);   // 1 — real characters (code points)
```

**Java**
```java
System.out.println("Ravi".length());                  // 4
System.out.println("😀".length());                    // 2 — UTF-16 code units
System.out.println("😀".codePointCount(0, "😀".length())); // 1
```

**What changed:** same UTF-16 model in both; Java's `length` is a **method** (`length()`), not a property.

## 6. `null` vs empty

**JavaScript**
```js
let a = "";
let b = null;
console.log(a.length); // 0
try {
  b.length;
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
console.log(b?.length); // undefined — optional chaining
```

**Java**
```java
String a = "";
String b = null;
System.out.println(a.length());   // 0
try {
    b.length();
} catch (NullPointerException e) {
    System.out.println("NPE");    // NPE
}
System.out.println(b == null ? 0 : b.length()); // 0 — no ?. operator in Java
```

**What changed:** JS `TypeError` becomes Java `NullPointerException`, and Java has no `?.` — you check for `null` yourself (or use `Objects.requireNonNullElse`).

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Kind | primitive | object (`String` class) |
| Literal sharing | engine detail, invisible | **string pool**, visible through `==` |
| Mutability | immutable | immutable |
| Interpolation | `` `${x}` `` | `+`, `format`, `formatted` |
| Multi-line | template literal | text block `"""` |
| Length | `.length` property | `.length()` method |
| Missing value | `null`/`undefined`, `?.` | `null`, manual checks |
