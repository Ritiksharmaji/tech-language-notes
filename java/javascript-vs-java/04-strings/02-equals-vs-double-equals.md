# .equals() vs == — JavaScript vs Java

> Companion to [02-equals-vs-double-equals.md](../../geeksforgeeks-notes/04-strings/02-equals-vs-double-equals.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Compare two strings by content | `a === b` | `a.equals(b)` |
| Compare two objects by identity | `a === b` | `a == b` |
| Loose equality with conversion | `==` (`"5" == 5` → `true`) | none — mismatched types don't compile |
| Custom "logical" equality | no built-in hook — write your own function | override `equals` (and `hashCode`) |
| Null-safe compare | `a === b` never throws | `Objects.equals(a, b)` |
| Arrays by content | manual loop / `JSON.stringify` | `Arrays.equals(a, b)` |

## 1. Strings: content vs identity

**JavaScript**
```js
const a = "hi";
const b = ["h", "i"].join(""); // built at run time
console.log(a === b);          // true — strings are primitives, compared by content
```

**Java**
```java
String a = "hi";
String h = "h";
String b = h + "i";                // built at run time → new object
System.out.println(a == b);        // false — different objects
System.out.println(a.equals(b));   // true  — same characters
System.out.println(("h" + "i") == a); // true — compile-time constant, pooled
```

**What changed:** in JS `===` on strings always compares text. In Java `==` compares **references**, so it only "works" by luck when both sides are pooled literals — always use `equals`.

## 2. Objects: both compare identity by default

**JavaScript**
```js
const p1 = { name: "Asha" };
const p2 = { name: "Asha" };
console.log(p1 === p2); // false — different objects
console.log(p1 === p1); // true
```

**Java**
```java
class Person { String name; Person(String n) { name = n; } }
Person p1 = new Person("Asha");
Person p2 = new Person("Asha");
System.out.println(p1 == p2);       // false
System.out.println(p1.equals(p2));  // false — Object.equals is identity until you override it
```

**What changed:** same default behaviour. The difference is that Java gives you a standard method (`equals`) to override, which collections like `HashSet` then use.

## 3. Defining logical equality

**JavaScript**
```js
class Person {
  constructor(name) { this.name = name; }
  equals(other) { return other instanceof Person && other.name === this.name; }
}
const set = new Set([new Person("Ravi"), new Person("Ravi")]);
console.log(new Person("Ravi").equals(new Person("Ravi"))); // true
console.log(set.size); // 2 — Set ignores your equals(), it uses identity
```

**Java**
```java
record Person(String name) {}       // record → equals + hashCode generated
Set<Person> set = new HashSet<>();
set.add(new Person("Ravi"));
set.add(new Person("Ravi"));
System.out.println(new Person("Ravi").equals(new Person("Ravi"))); // true
System.out.println(set.size());     // 1 — HashSet uses equals + hashCode
```

**What changed:** JS `Set`/`Map` always use identity (SameValueZero) for objects; Java collections call your `equals` + `hashCode`, so overriding them really changes behaviour (and forgetting `hashCode` breaks it).

## 4. Loose `==` vs strict typing

**JavaScript**
```js
console.log("5" == 5);   // true  — type coercion
console.log("5" === 5);  // false
console.log(0 == "");    // true  — classic surprise
```

**Java**
```java
// System.out.println("5" == 5);   // ❌ bad operand types for binary operator '=='
System.out.println(5 == 5.0);       // true — numeric promotion between primitives
System.out.println('A' == 65);      // true — char is a number
System.out.println("5".equals(5));  // false — String vs Integer, no conversion
```

**What changed:** Java has no coercing `==`; comparing a `String` to an `int` doesn't even compile. Only primitive numbers get promoted.

## 5. Null safety

**JavaScript**
```js
const name = null;
console.log(name === "Asha");          // false — never throws
try {
  name.localeCompare("Asha");
} catch (e) {
  console.log(e.constructor.name);     // TypeError
}
```

**Java**
```java
String name = null;
System.out.println("Asha".equals(name));          // false — constant first
System.out.println(Objects.equals(name, "Asha")); // false — null-safe both sides
try {
    name.equals("Asha");
} catch (NullPointerException e) {
    System.out.println("NPE");                    // NPE
}
```

**What changed:** `===` is an operator and can't throw; `equals` is a method call, so calling it on `null` throws. Put the constant first or use `Objects.equals`.

## 6. Boxed numbers trap

**JavaScript**
```js
const a = 128, b = 128;
console.log(a === b); // true — numbers are primitives
console.log(new Number(1) === new Number(1)); // false — wrapper objects
```

**Java**
```java
Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);       // true  — cached (-128..127)
System.out.println(c == d);       // false — different objects
System.out.println(c.equals(d));  // true
```

**What changed:** JS rarely boxes numbers, so `===` is safe. Java's `Integer`/`Long` are objects (e.g. inside collections), and `==` on them is identity — use `equals`.

## Summary

| Question | JavaScript | Java |
|---|---|---|
| Same text? | `===` | `equals` / `equalsIgnoreCase` |
| Same object? | `===` | `==` |
| Coercing compare | `==` | doesn't exist |
| Custom equality used by Set/Map | not possible | override `equals` + `hashCode` (records do it) |
| Null-safe | `===` | `Objects.equals` / `"const".equals(x)` |
