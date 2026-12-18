# StringBuilder Class — JavaScript vs Java

> Companion to [06-stringbuilder.md](../../geeksforgeeks-notes/04-strings/06-stringbuilder.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java `StringBuilder` |
|---|---|---|
| Building text in a loop | `+=` is fine (V8 uses rope strings) or array + `join` | `StringBuilder` — `+=` in a loop is O(n²) |
| Mutable? | no mutable string type | ✅ edits in place |
| Thread-safe? | n/a (single thread per realm) | ❌ — that's `StringBuffer` |
| Joining with separators | `arr.join(", ")` | `String.join`, `StringJoiner`, `Collectors.joining` |
| Reverse | `[...s].reverse().join("")` | `sb.reverse()` (keeps emoji intact) |
| Get the result | it's already a string | `sb.toString()` |

## 1. Building text in a loop

**JavaScript**
```js
let out = "";
for (let i = 1; i <= 5; i++) out += i + ",";
console.log(out);              // 1,2,3,4,5,

const parts = [];
for (let i = 1; i <= 5; i++) parts.push(i);
console.log(parts.join(","));  // 1,2,3,4,5
```

**Java**
```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) sb.append(i).append(',');
sb.setLength(sb.length() - 1);   // drop the last comma
System.out.println(sb);          // 1,2,3,4,5
```

**What changed:** JS engines optimise `+=` internally, so it's idiomatic. Java's `String +=` copies the whole string every time; `StringBuilder.append` writes into a growing buffer.

## 2. A quick (rough) timing feel

**JavaScript**
```js
let t = performance.now();
let s = "";
for (let i = 0; i < 100_000; i++) s += "x";
console.log(s.length, (performance.now() - t) < 1000); // 100000 true — fast either way
```

**Java**
```java
long t = System.nanoTime();
String s = "";
for (int i = 0; i < 20_000; i++) s += "x";             // new String every time
long slow = System.nanoTime() - t;

t = System.nanoTime();
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 20_000; i++) sb.append("x");
long fast = System.nanoTime() - t;

System.out.println(s.length() + " " + sb.length());   // 20000 20000
System.out.println(fast < slow);                       // true (usually by a lot)
```

**What changed:** the same loop is a non-issue in JS and a classic performance bug in Java.

## 3. In-place editing and chaining

**JavaScript**
```js
let s = "Java";
s = "I like " + s;                  // insert at start
s = s.replace("like", "love");
s = s.slice(0, -1) + "A";           // change last char
console.log(s);                     // I love JavA
```

**Java**
```java
StringBuilder sb = new StringBuilder("Java");
sb.insert(0, "I like ").replace(2, 6, "love");  // chained — both return this
sb.setCharAt(sb.length() - 1, 'A');            // setCharAt returns void — can't chain after it
System.out.println(sb);              // I love JavA
```

**What changed:** Java mutators return `this` so they chain on one object (except `void` ones like `setCharAt`); JS reassigns a new string each step.

## 4. Separators without the "last comma" hack

**JavaScript**
```js
const names = ["Asha", "Ravi", "Meena"];
console.log(names.join(", "));             // Asha, Ravi, Meena
console.log(`[${names.join(", ")}]`);      // [Asha, Ravi, Meena]
```

**Java**
```java
List<String> names = List.of("Asha", "Ravi", "Meena");
System.out.println(String.join(", ", names));                       // Asha, Ravi, Meena
System.out.println(names.stream().collect(Collectors.joining(", ", "[", "]"))); // [Asha, Ravi, Meena]
StringJoiner j = new StringJoiner(" | ");
j.add("a").add("b");
System.out.println(j);                                              // a | b
```

**What changed:** JS has one tool (`Array.prototype.join`); Java spreads it over `String.join`, `StringJoiner` and the `joining` collector — use them instead of a hand-made `StringBuilder` when you just need separators.

## 5. Reverse and Unicode

**JavaScript**
```js
const s = "ab😀";
console.log(s.split("").reverse().join("") === "😀ba"); // false — surrogate pair split apart
console.log([...s].reverse().join(""));                 // 😀ba — spread iterates code points
```

**Java**
```java
String s = "ab😀";
System.out.println(new StringBuilder(s).reverse());   // 😀ba — surrogate pair kept together
```

**What changed:** Java's `reverse()` handles surrogate pairs for you; in JS you must spread (`[...s]`) rather than `split("")`.

## 6. It's not a string until you say so

**JavaScript**
```js
const s = ["Ra", "vi"].join("");
console.log(typeof s, s === "Ravi"); // string true
```

**Java**
```java
StringBuilder sb = new StringBuilder("Ravi");
// String s = sb;                       // ❌ incompatible types: StringBuilder cannot be converted to String
String s = sb.toString();
System.out.println(s.equals("Ravi"));    // true
System.out.println(sb.equals("Ravi"));   // false — different class
System.out.println("Ravi".contentEquals(sb)); // true
```

**What changed:** JS `join` hands you a real string straight away; a Java builder must be converted with `toString()`, and it doesn't compare by content.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Build in a loop | `+=` or `push` + `join` | `StringBuilder.append` |
| Separators | `join` | `String.join`, `StringJoiner`, `Collectors.joining` |
| Insert / replace / delete | new string via `slice` | in place, chainable |
| Reverse safely | `[...s].reverse().join("")` | `sb.reverse()` |
| Final value | already a string | `toString()` |
