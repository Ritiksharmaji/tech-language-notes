# Data Types — JavaScript vs Java

> Companion to [08-data-types.md](../../geeksforgeeks-notes/01-basics/08-data-types.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Number types | `number` (64-bit double) + `bigint` | `byte short int long float double` + `BigInteger`/`BigDecimal` |
| Integer division | `7 / 2` → `3.5` | `7 / 2` → `3` |
| Integer overflow | no ints; precision lost past 2⁵³ | `int` wraps silently past 2³¹−1 |
| Character type | none — a 1-char string | `char` (16-bit UTF-16 unit, numeric) |
| Booleans in `if` | anything truthy/falsy | only `boolean` |
| Primitive types | `number string boolean bigint symbol undefined null` | the 8 above (`String` is a class!) |
| `null` on a primitive | `null` is its own type | ❌ primitives can't be null |
| Check a type at runtime | `typeof` | the compiler knows; `getClass()` for objects |

## 1. One `number` vs many number types

**JavaScript**
```js
const count = 1_500_000;          // all just "number" (a 64-bit double)
const price = 99.5;
console.log(typeof count, typeof price);    // number number
console.log(Number.MAX_SAFE_INTEGER);       // 9007199254740991
console.log(2 ** 53 + 1);                   // 9007199254740992  (precision lost!)
console.log(2n ** 53n + 1n);                // 9007199254740993n (bigint is exact)
```

**Java**
```java
byte b = 100;
short s = 20_000;
int count = 1_500_000;
long big = 9_007_199_254_740_993L;      // needs L: integer literals are int by default
float f = 3.14f;                         // needs f: decimal literals are double by default
double price = 99.5;
System.out.println(b + " " + s + " " + count + " " + f + " " + price); // 100 20000 1500000 3.14 99.5
System.out.println(big);                 // 9007199254740993 (long is exact up to ~9.2e18)
System.out.println(Integer.MAX_VALUE + " " + Long.MAX_VALUE); // 2147483647 9223372036854775807
```

**What changed:** Java makes you pick a size. `int`/`long` are real integers — exact, but with a fixed range.

## 2. Division and overflow

**JavaScript**
```js
console.log(7 / 2, Math.trunc(7 / 2));     // 3.5 3
console.log(5 / 0);                         // Infinity
console.log(2147483647 + 1);                // 2147483648 (no int overflow)
console.log((2147483647 + 1) | 0);          // -2147483648 (|0 forces 32-bit int, like Java)
```

**Java**
```java
System.out.println(7 / 2 + " " + 7 / 2.0);     // 3 3.5
System.out.println(5.0 / 0);                    // Infinity
try {
    System.out.println(5 / 0);
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());         // / by zero
}
System.out.println(Integer.MAX_VALUE + 1);      // -2147483648 (silent wrap)
try {
    Math.addExact(Integer.MAX_VALUE, 1);
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());         // integer overflow
}
```

**What changed:** with two `int`s, `/` truncates and dividing by zero throws; overflow wraps silently unless you use `Math.addExact`.

## 3. Converting between number types

**JavaScript**
```js
console.log(Math.trunc(3.99));          // 3
console.log(Int8Array.of(200)[0]);      // -56  (typed arrays wrap like Java's byte)
console.log(Number("42") + 1);          // 43
```

**Java**
```java
int i = 1_500_000;
long wide = i;                         // widening: automatic
double wider = wide;
System.out.println(wider);             // 1500000.0
System.out.println((int) 3.99);        // 3   (narrowing needs a cast, truncates)
System.out.println((byte) 200);        // -56 (wraps)
byte x = 10, y = 20;
// byte z = x + y;                     // ❌ incompatible types: possible lossy conversion from int to byte
x += y;                                // compound assignment casts back for you
System.out.println(x);                 // 30
```

**What changed:** JS has nothing to widen or narrow (except typed arrays); Java converts small → big automatically and needs an explicit cast to go big → small.

## 4. Characters

**JavaScript**
```js
const letter = "A";                                   // just a string of length 1
console.log(letter.charCodeAt(0) + 1);                // 66
console.log(String.fromCharCode(letter.charCodeAt(0) + 1)); // B
console.log("₹".charCodeAt(0));                      // 8377
console.log("a" + "b");                               // ab
```

**Java**
```java
char letter = 'A';                     // single quotes = char, a 16-bit number
System.out.println(letter + 1);        // 66
System.out.println((char) (letter + 1)); // B
System.out.println((int) '₹');         // 8377
System.out.println('a' + 'b');         // 195  (char + char is int arithmetic!)
System.out.println("" + 'a' + 'b');    // ab
```

**What changed:** Java has a separate `char` type with single quotes; it behaves like a number in arithmetic. In both, emojis take two UTF-16 units.

## 5. `boolean` is not a number

**JavaScript**
```js
const items = 3;
if (items) console.log("truthy");     // truthy
console.log(true + 1);                 // 2
console.log(Boolean(""), Boolean("0")); // false true
```

**Java**
```java
int items = 3;
// if (items) {}                       // ❌ incompatible types: int cannot be converted to boolean
if (items > 0) System.out.println("has items"); // has items
// System.out.println(true + 1);       // ❌ bad operand types for binary operator '+'
```

**What changed:** no truthy/falsy in Java — conditions must be real `boolean` expressions.

## 6. Decimals and money

**JavaScript**
```js
console.log(0.1 + 0.2);                       // 0.30000000000000004
// no built-in decimal type: work in the smallest unit (paise) with integers or bigint
const paise = 10n + 20n;
console.log(`${paise / 100n}.${String(paise % 100n).padStart(2, "0")}`); // 0.30
```

**Java**
```java
System.out.println(0.1 + 0.2);                                       // 0.30000000000000004
System.out.println(new java.math.BigDecimal("0.1").add(new java.math.BigDecimal("0.2"))); // 0.3
```

**What changed:** both use IEEE 754 doubles; Java's standard library adds `BigDecimal` for exact decimal math, JS has no built-in equivalent.

## 7. Primitive vs reference types

**JavaScript**
```js
console.log(typeof "Asha", typeof [90, 75], typeof null); // string object object
const marks = [90, 75, 60];
console.log("Asha".length, marks.length);                // 4 3
let n = null;                                             // any variable can be null
console.log(n);                                           // null
```

**Java**
```java
String name = "Asha";                  // String is a class (reference type)
int[] marks = {90, 75, 60};            // arrays are objects
System.out.println(name.length() + " " + marks.length); // 4 3
String nothing = null;                 // references can be null
System.out.println(nothing);           // null
// int n = null;                       // ❌ incompatible types: <null> cannot be converted to int
```

**What changed:** in Java `String` is an object type, not a primitive, and only reference types can be `null`.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Whole numbers | `number`, `bigint` | `byte`, `short`, `int`, `long` |
| Decimals | `number` | `float`, `double`, `BigDecimal` |
| `7 / 2` | `3.5` | `3` |
| Int overflow | n/a (precision loss after 2⁵³) | silent wrap |
| Narrowing | `Math.trunc`, typed arrays | cast `(int) 3.99` |
| Character | 1-char string | `char` (numeric) |
| Conditions | truthy / falsy | `boolean` only |
| Text | primitive `string` | `String` class |
| `null` | any variable | reference types only |
