# Identifiers — JavaScript vs Java

> Companion to [05-identifiers.md](../../geeksforgeeks-notes/01-basics/05-identifiers.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

The rules are **almost identical** — both languages allow letters, digits, `_` and `$`, no leading digit, case-sensitive.

| | JavaScript | Java |
|---|---|---|
| Allowed characters | letters (Unicode), digits, `_`, `$` | same |
| Start with a digit | ❌ | ❌ |
| Case-sensitive | ✅ | ✅ |
| Lone `_` as a name | ✅ (lodash style) | ❌ since Java 9 |
| `$` | common (`$el`, jQuery) | legal, but meant for generated code |
| Bad name is caught | when the file is parsed (`SyntaxError`) | when compiling |
| Constants | `UPPER_SNAKE` for module-level consts | `UPPER_SNAKE` for `static final` |

## 1. Legal names

**JavaScript**
```js
const _score = 70;
const $bonus = 5;
const score2 = 80;
const नाम = "Asha";          // Unicode letters are fine
console.log(_score + $bonus + score2); // 155
console.log(नाम);                      // Asha
```

**Java**
```java
int _score = 70;
int $bonus = 5;              // legal, but $ is reserved by convention for compiler-made names
int score2 = 80;
String नाम = "Asha";
System.out.println(_score + $bonus + score2); // 155
System.out.println(नाम);                      // Asha
```

**What changed:** nothing — the same names work. Only the convention around `$` differs.

## 2. Case sensitivity

**JavaScript**
```js
const count = 1, Count = 2, COUNT = 3;
console.log(count + Count + COUNT); // 6
```

**Java**
```java
int count = 1, Count = 2, COUNT = 3;
System.out.println(count + Count + COUNT); // 6
```

**What changed:** nothing — three different variables in both (and confusing in both).

## 3. Illegal names

**JavaScript**
```js
// A bad name is a SyntaxError when the code is parsed; new Function lets us catch it.
for (const src of ["let 2nd = 1", "let first-name = 1", "let class = 1"]) {
  try {
    new Function(src);
  } catch (e) {
    console.log(e.name);  // SyntaxError (three times)
  }
}
```

**Java**
```java
// int 2nd = 2;          // ❌ not a statement      (starts with a digit)
// int first-name = 1;   // ❌ ';' expected          ('-' not allowed)
// int class = 1;        // ❌ not a statement      (keyword)
int firstName = 1;
System.out.println(firstName); // 1
```

**What changed:** same rules; Java just reports them at compile time with vaguer messages (`not a statement`, `';' expected`).

## 4. The lone underscore

**JavaScript**
```js
const _ = (list) => list.length;   // a perfectly normal name
console.log(_([1, 2, 3]));         // 3
```

**Java**
```java
// int _ = 1;            // ❌ as of release 9, '_' is a keyword, and may not be used as an identifier
int __ = 1;              // two underscores is still a legal name
System.out.println(__);  // 1
```

**What changed:** `_` alone is reserved in Java (Java 22+ uses it for "unnamed" variables).

## 5. Contextual words that are still usable as names

**JavaScript**
```js
// In strict mode / ES modules, `let`, `yield`, `static` are reserved,
// but these context-only words are still plain names:
const of = 1, async = 2, get = 3, from = 4;
console.log(of + async + get + from); // 10
```

**Java**
```java
int record = 10;                       // contextual keywords work as names
String yield = "ok";
var var = "var as a name compiles";    // type 'var' + variable named 'var'
System.out.println(record + " " + yield); // 10 ok
System.out.println(var);                 // var as a name compiles
```

**What changed:** both languages have words that are keywords only in certain positions. In Java those are `var`, `record`, `yield`, `sealed`, `permits`...; in JS `of`, `async`, `get`, `set`, `from`...

## 6. Naming conventions

**JavaScript**
```js
const MAX_STUDENTS = 30;                 // module-level constant
class StudentRecord {}                   // PascalCase class
function isAdult(ageInYears) {           // camelCase function + parameter
  return ageInYears >= 18;
}
console.log(isAdult(21), MAX_STUDENTS, typeof StudentRecord); // true 30 function
```

**Java**
```java
class StudentRecord {
    static final int MAX_STUDENTS = 30;  // constant = static final + UPPER_SNAKE
}
boolean isAdult(int ageInYears) {        // camelCase method + parameter
    return ageInYears >= 18;
}
System.out.println(isAdult(21) + " " + StudentRecord.MAX_STUDENTS); // true 30
```

**What changed:** the conventions match; Java adds lowercase reverse-domain **package** names (`com.example.billing`) where JS uses kebab-case **file** names (`student-record.mjs`).

## Summary

| Rule | JavaScript | Java |
|---|---|---|
| Letters, digits, `_`, `$` | ✅ | ✅ |
| Leading digit | ❌ | ❌ |
| Keyword as name | ❌ | ❌ |
| Lone `_` | ✅ | ❌ (Java 9+) |
| Unicode names | ✅ | ✅ |
| Error reported | `SyntaxError` at parse time | compile error |
| Class / method / constant style | `PascalCase` / `camelCase` / `UPPER_SNAKE` | same |
| Module / package names | `kebab-case.mjs` files | `com.example.app` packages |
