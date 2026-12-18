# Operators — JavaScript vs Java

> Companion to [10-operators.md](../../geeksforgeeks-notes/01-basics/10-operators.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

Most operators look and behave the same — Java grew from the same C family. The differences are about **types**.

| | JavaScript | Java |
|---|---|---|
| `7 / 2` | `3.5` | `3` (both ints) |
| `-7 % 3` | `-1` | `-1` (same rule: sign of left side) |
| Power | `2 ** 10` | `Math.pow(2, 10)` (`^` is XOR in both) |
| Equality | `==` (coercing) / `===` | `==` (values for primitives, identity for objects) + `.equals()` |
| `"5" - 2` | `3` (coercion) | ❌ compile error |
| `a \|\| b` returns | one of the operands | always a `boolean` |
| `??`, `?.` | ✅ | ❌ |
| Bitwise / shifts | on 32-bit ints, `>>>` included | on `int`/`long`, `>>>` included |
| Type test | `typeof`, `instanceof` | `instanceof` (+ pattern: `o instanceof String s`) |

## 1. Arithmetic

**JavaScript**
```js
console.log(17 / 5, Math.trunc(17 / 5), 17 % 5); // 3.4 3 2
console.log(-17 % 5);                             // -2
console.log(((-17 % 5) + 5) % 5);                 // 3 (always-positive remainder)
console.log(2 ** 10);                             // 1024
```

**Java**
```java
System.out.println(17 / 5 + " " + 17 % 5);      // 3 2
System.out.println(-17 / 5 + " " + -17 % 5);    // -3 -2
System.out.println(Math.floorMod(-17, 5));      // 3
System.out.println(17 / 5.0);                   // 3.4
System.out.println((int) Math.pow(2, 10));      // 1024 (no ** operator)
```

**What changed:** integer `/` truncates in Java; `%` follows the same sign rule in both. Java has no `**`.

## 2. `+` with strings, and no coercion elsewhere

**JavaScript**
```js
console.log(1 + 2 + "x" + 1 + 2);   // 3x12  (left to right)
console.log("5" - 2, "5" * "2");    // 3 10  (silently converted)
console.log("Total: " + 3 + 5);     // Total: 35
```

**Java**
```java
System.out.println(1 + 2 + "x" + 1 + 2);  // 3x12  (same left-to-right rule)
// System.out.println("5" - 2);           // ❌ bad operand types for binary operator '-'
System.out.println(Integer.parseInt("5") - 2); // 3
System.out.println("Total: " + (3 + 5));  // Total: 8
```

**What changed:** `+` concatenation works the same; every other operator refuses strings in Java — convert explicitly.

## 3. Equality

**JavaScript**
```js
console.log(1 == "1", 1 === "1");    // true false
const s1 = "Asha";
const s2 = ["As", "ha"].join("");
console.log(s1 === s2);              // true (strings compare by value)
console.log({ a: 1 } === { a: 1 });  // false (objects by identity)
console.log(0.1 + 0.2 === 0.3);      // false
```

**Java**
```java
// 1 == "1"                          // ❌ incomparable types: int and String
String s1 = "Asha";
String s2 = new String("Asha");
System.out.println(s1 == s2);        // false (identity!)
System.out.println(s1.equals(s2));   // true  (content)
System.out.println(0.1 + 0.2 == 0.3); // false
```

**What changed:** Java's `==` is like JS `===` for primitives but **identity** for every object — including `String`. Use `.equals()` for content.

## 4. Logical operators

**JavaScript**
```js
const name = null;
console.log(name !== null && name.length > 2); // false (short-circuit)
console.log(name || "guest");                  // guest — returns an operand
console.log(name ?? "guest", name?.length);    // guest undefined
```

**Java**
```java
String name = null;
System.out.println(name != null && name.length() > 2); // false (short-circuit)
String shown = name != null ? name : "guest";          // no || / ?? defaulting
System.out.println(shown);                             // guest
int calls = 0;
boolean both = (calls++ > 5) & (calls++ > 5);          // & on booleans: no short-circuit
System.out.println(both + " calls=" + calls);          // false calls=2
```

**What changed:** Java's `&&`/`||` only accept and return `boolean`; there is no `??` or `?.` — use a ternary or `Objects.requireNonNullElse`.

## 5. Increment, assignment, ternary

**JavaScript**
```js
let i = 5;
const pre = ++i, post = i++;
console.log(pre, post, i);   // 6 6 7
let k = 3;
k = k++;
console.log(k);              // 3
let x, y;
x = y = 4;
const marks = 72;
console.log(x + y, marks >= 90 ? "A" : marks >= 60 ? "B" : "C"); // 8 B
```

**Java**
```java
int i = 5;
int pre = ++i, post = i++;
System.out.println(pre + " " + post + " " + i); // 6 6 7
int k = 3;
k = k++;
System.out.println(k);                          // 3
byte small = 10;
small += 5;                // compound assignment hides a cast; small = small + 5 won't compile
int marks = 72;
System.out.println(small + " " + (marks >= 90 ? "A" : marks >= 60 ? "B" : "C")); // 15 B
```

**What changed:** identical behaviour; Java only adds the "compound assignment casts" detail for small types.

## 6. Bitwise and shifts

**JavaScript**
```js
console.log(5 & 3, 5 | 3, 5 ^ 3, ~5);       // 1 7 6 -6
console.log(5 << 1, -8 >> 1, -8 >>> 28);    // 10 -4 15
console.log(1 << 32);                        // 1 (shift distance is masked to 0..31)
console.log(2 ** 40 | 0);                    // 0 (bitwise ops cut numbers to 32 bits)
```

**Java**
```java
System.out.println((5 & 3) + " " + (5 | 3) + " " + (5 ^ 3) + " " + ~5);  // 1 7 6 -6
System.out.println((5 << 1) + " " + (-8 >> 1) + " " + (-8 >>> 28));       // 10 -4 15
System.out.println(1 << 32);                                               // 1
System.out.println(1L << 40);                                              // 1099511627776 (long: 64 bits)
```

**What changed:** the same 32-bit results; Java adds 64-bit shifts on `long`, while JS needs `bigint` for that.

## 7. Type tests

**JavaScript**
```js
const o = "Ravi";
console.log(typeof o === "string" && o.toUpperCase()); // RAVI
console.log(null instanceof Object);                    // false
```

**Java**
```java
Object o = "Ravi";
if (o instanceof String str && str.startsWith("R")) {   // test + cast in one step (Java 16+)
    System.out.println(str.toUpperCase());              // RAVI
}
System.out.println(null instanceof Object);             // false
```

**What changed:** JS narrows by checking at runtime and just using the value; Java needs a cast — pattern matching `instanceof String str` does the test and cast together.

## Summary

| Operator | JavaScript | Java |
|---|---|---|
| `/` on integers | real division | truncates |
| `**` | ✅ | `Math.pow` |
| `==` | coercing | values (primitives) / identity (objects) |
| `===` | strict equality | — (use `.equals()` for objects) |
| `\|\|` / `&&` | return operands | return `boolean` |
| `??`, `?.` | ✅ | ❌ |
| `"5" - 2` | `3` | compile error |
| Bitwise | 32-bit only (`bigint` for more) | `int` and `long` |
| `typeof` | ✅ | ❌ |
| `instanceof` | ✅ | ✅ + pattern variable |
