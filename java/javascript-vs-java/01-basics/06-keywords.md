# Keywords — JavaScript vs Java

> Companion to [06-keywords.md](../../geeksforgeeks-notes/01-basics/06-keywords.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Shared keywords | `if else switch case default for while do break continue return try catch finally throw class extends new this super instanceof import static` | same words, mostly same meaning |
| Declare a variable | `let`, `const`, `var` | a **type** keyword (`int`, `double`...) or `var` |
| Only in Java | — | `public private protected final abstract throws interface implements enum package synchronized volatile transient native` + 8 primitive types |
| Only in JS | `function`, `let`, `const`, `typeof`, `delete`, `in`, `of`, `await`, `async`, `yield` (generators), `void` (operator), `debugger`, `with` | — |
| Reserved but unused | `enum` (still reserved!), `implements`, `interface`, `private`... in strict mode | `const`, `goto` |
| `null` / `true` / `false` | literals | literals |
| `undefined` | not a keyword (a global value) | doesn't exist |

## 1. Keywords can't be names — in both

**JavaScript**
```js
for (const src of ["let class = 1", "let enum = 1", "let interface = 1"]) {
  try {
    new Function(`"use strict"; ${src}`);
  } catch (e) {
    console.log(src, "->", e.name);
  }
}
// let class = 1 -> SyntaxError
// let enum = 1 -> SyntaxError
// let interface = 1 -> SyntaxError
```

**Java**
```java
// int class = 5;   // ❌ not a statement
// int goto = 1;    // ❌ not a statement   (reserved, though unused)
// int null = 0;    // ❌ not a statement   (literal)
int If = 1;         // keywords are lowercase, so 'If' is just a name
System.out.println(If); // 1
```

**What changed:** both reserve words they don't use (JS: `enum`, `interface` in strict mode; Java: `const`, `goto`).

## 2. Declaring variables

**JavaScript**
```js
let age = 21;          // let / const / var — the keyword says nothing about the type
const city = "Pune";
var old = true;
console.log(age, city, old); // 21 Pune true
```

**Java**
```java
int age = 21;          // the TYPE is the keyword
String city = "Pune";  // String is a class name, not a keyword
var count = 3;         // var: contextual keyword, type inferred (int)
boolean old = true;
System.out.println(age + " " + city + " " + count + " " + old); // 21 Pune 3 true
```

**What changed:** Java has no `let`/`const`/`function`. Primitive type names (`int`, `boolean`...) are keywords, and `final` replaces `const`.

## 3. Modifiers — mostly Java-only

**JavaScript**
```js
class Counter {
  static LIMIT = 3;    // `static` exists in JS too
  #count = 0;          // privacy is the # prefix, not a keyword
  increment() { return ++this.#count; }
}
const c = new Counter();
c.increment();
console.log(c.increment(), Counter.LIMIT); // 2 3
```

**Java**
```java
class Counter {
    public static final int LIMIT = 3;   // public / static / final are all keywords
    private int count = 0;
    public int increment() { return ++count; }
}
Counter c = new Counter();
c.increment();
System.out.println(c.increment() + " " + Counter.LIMIT); // 2 3
```

**What changed:** Java spells access (`public`/`private`/`protected`) and immutability (`final`) as keywords on every member.

## 4. `throw` vs `throws`

**JavaScript**
```js
function check(n) {               // nothing in the signature says it can throw
  if (n < 0) throw new RangeError(`negative: ${n}`);
  return n;
}
try {
  check(-1);
} catch (e) {
  console.log("caught:", e.message); // caught: negative: -1
} finally {
  console.log("finally runs");       // finally runs
}
```

**Java**
```java
void check(int n) throws IllegalArgumentException {   // `throws` lists what may escape
    if (n < 0) throw new IllegalArgumentException("negative: " + n);
}
try {
    check(-1);
} catch (IllegalArgumentException e) {   // catch names the exception TYPE
    System.out.println("caught: " + e.getMessage()); // caught: negative: -1
} finally {
    System.out.println("finally runs");              // finally runs
}
```

**What changed:** Java adds `throws` (part of the method signature) and typed `catch` clauses; JS has one untyped `catch (e)`.

## 5. Same word, different meaning: `yield`

**JavaScript**
```js
function* levels() {      // yield = pause a generator and hand out a value
  yield "low";
  yield "high";
}
console.log([...levels()]); // [ 'low', 'high' ]
```

**Java**
```java
enum Level { LOW, HIGH }
var level = Level.HIGH;
String label = switch (level) {
    case LOW -> "low";
    case HIGH -> {
        String s = "HIGH!";
        yield s.toLowerCase();      // yield = the value of this switch branch
    }
};
System.out.println(label); // high!
```

**What changed:** Java's `yield` only returns a value from a switch-expression block; it has nothing to do with generators (Java has none).

## 6. Checking types — `typeof` / `instanceof`

**JavaScript**
```js
const o = new Map();
console.log(typeof o, typeof 5, typeof "hi"); // object number string
console.log(o instanceof Map);                // true
```

**Java**
```java
Object o = new StringBuilder("hi");
System.out.println(o instanceof CharSequence);         // true
System.out.println(o.getClass().getSimpleName());      // StringBuilder
```

**What changed:** Java has no `typeof` — the compiler already knows static types; for the runtime class use `instanceof` or `getClass()`.

## 7. `null`, and no `undefined`

**JavaScript**
```js
let nothing = null;
let notSet;
console.log(nothing, notSet);      // null undefined
function shadow() {
  const undefined = 5;             // legal (!): undefined is not a keyword
  return undefined;
}
console.log(shadow());             // 5
```

**Java**
```java
String nothing = null;             // null is a literal; only reference types can hold it
System.out.println(nothing == null); // true
// int n = null;                   // ❌ incompatible types: <null> cannot be converted to int
```

**What changed:** Java has a single "no value" (`null`) and primitives can't hold it; JS has both `null` and `undefined`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Constant | `const` | `final` (`const` is reserved, unused) |
| Function | `function` / arrow | method inside a class (no keyword) |
| Access control | `#private` | `public` / `private` / `protected` |
| Declare thrown errors | — | `throws` |
| Generators | `function*` + `yield` | none (`yield` is for switch) |
| Runtime type | `typeof`, `instanceof` | `instanceof`, `getClass()` |
| Enumerations | not a feature (`enum` reserved) | `enum` |
| No value | `null`, `undefined` | `null` |
| `goto` | not reserved | reserved, unused (use labels) |
