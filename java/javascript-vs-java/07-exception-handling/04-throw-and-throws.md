# Throw and Throws — JavaScript vs Java

> Companion to [04-throw-and-throws.md](../../geeksforgeeks-notes/07-exception-handling/04-throw-and-throws.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Raise an error | `throw new Error("msg")` | `throw new IllegalArgumentException("msg")` |
| What you can throw | any value | only `Throwable` objects |
| Declare "may throw" | nothing (JSDoc `@throws` is just a comment) | `throws X, Y` in the signature |
| Checked by compiler | no | yes, for checked exceptions |
| Rethrow | `throw e` | `throw e` (precise rethrow keeps the real types) |

## 1. `throw` — raising an error

**JavaScript**
```js
function setAge(age) {
  if (age < 0) throw new RangeError("age must be >= 0, got " + age);
  return age;
}
try {
  setAge(-3);
} catch (e) {
  console.log(e.name + ": " + e.message); // RangeError: age must be >= 0, got -3
}
```

**Java**
```java
int setAge(int age) {
    if (age < 0) throw new IllegalArgumentException("age must be >= 0, got " + age);
    return age;
}
try {
    setAge(-3);
} catch (IllegalArgumentException e) {
    System.out.println(e);   // java.lang.IllegalArgumentException: age must be >= 0, got -3
}
```

**What changed:** the `throw` statement is the same; Java needs `new` + a `Throwable` subclass. `IllegalArgumentException` is Java's usual "bad argument" type.

## 2. What can be thrown

**JavaScript**
```js
for (const value of ["text", 42, { code: 7 }]) {
  try {
    throw value;                  // anything goes
  } catch (e) {
    console.log(typeof e);
  }
}
// string
// number
// object
```

**Java**
```java
// throw "text";                // ❌ incompatible types: String cannot be converted to Throwable
// throw 42;                    // ❌ incompatible types: int cannot be converted to Throwable
RuntimeException saved = new RuntimeException("prepared earlier");
try {
    throw saved;                // a variable is fine, if its type is a Throwable
} catch (RuntimeException e) {
    System.out.println(e == saved);  // true
}
```

**What changed:** Java only accepts exception objects — no strings or numbers, so every catch gets a message and a stack trace.

## 3. `throws` — declaring what may escape

JavaScript has **no** `throws` clause. The nearest thing is a JSDoc comment, which nothing enforces.

**JavaScript**
```js
/**
 * @throws {Error} when the id is unknown
 */
function findUser(id) {
  if (id !== 1) throw new Error("no user " + id);
  return "Asha";
}
console.log(findUser(1));   // Asha
// callers may ignore the comment completely
```

**Java**
```java
class UserNotFound extends Exception {
    UserNotFound(String msg) { super(msg); }
}
String findUser(int id) throws UserNotFound {        // part of the signature
    if (id != 1) throw new UserNotFound("no user " + id);
    return "Asha";
}
try {
    System.out.println(findUser(1));   // Asha
    System.out.println(findUser(2));
} catch (UserNotFound e) {
    System.out.println(e.getMessage()); // no user 2
}
```

**What changed:** `throws` is a contract the compiler checks — callers of `findUser` must catch `UserNotFound` or declare it themselves.

## 4. Passing it up the call stack

**JavaScript**
```js
function readConfig() { throw new Error("config missing"); }
function start() { readConfig(); }          // nothing to write
try {
  start();
} catch (e) {
  console.log("main caught:", e.message);   // main caught: config missing
}
```

**Java**
```java
import java.io.IOException;

void readConfig() throws IOException { throw new IOException("config missing"); }
void start() throws IOException { readConfig(); }   // must repeat "throws"
// void start() { readConfig(); }  // ❌ unreported exception java.io.IOException; must be caught or declared to be thrown
try {
    start();
} catch (IOException e) {
    System.out.println("main caught: " + e.getMessage()); // main caught: config missing
}
```

**What changed:** in Java every method on the way up must either handle a checked exception or add it to its own `throws`.

## 5. Unchecked exceptions need no `throws`

**JavaScript**
```js
function percent(part, total) {
  if (total === 0) throw new Error("total is zero");
  return (part * 100) / total;
}
console.log(percent(1, 4));   // 25
```

**Java**
```java
int percent(int part, int total) {          // no throws needed
    return part * 100 / total;              // may throw ArithmeticException
}
System.out.println(percent(1, 4));          // 25
try {
    percent(1, 0);
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());     // / by zero
}
```

**What changed:** unchecked exceptions (`RuntimeException` family) work exactly like JS errors — declaring them in `throws` is allowed but optional.

## 6. Rethrowing

**JavaScript**
```js
function save() {
  try {
    JSON.parse("{");
  } catch (e) {
    console.log("logging:", e.name);   // logging: SyntaxError
    throw e;                           // same object, same stack
  }
}
try { save(); } catch (e) { console.log("caller got", e.name); } // caller got SyntaxError
```

**Java**
```java
import java.io.IOException;

void save() throws IOException {               // only IOException, not Exception
    try {
        throw new IOException("disk full");
    } catch (Exception e) {                    // catch broadly ...
        System.out.println("logging: " + e.getMessage()); // logging: disk full
        throw e;                               // ... precise rethrow: compiler knows it's an IOException
    }
}
try { save(); } catch (IOException e) { System.out.println("caller got " + e.getMessage()); } // caller got disk full
```

**What changed:** rethrowing looks the same; Java's compiler additionally tracks *which* checked types can really come out of the `catch`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Throw | `throw value` (anything) | `throw throwableObject` |
| Declare | JSDoc comment, unchecked | `throws A, B` in the signature, checked |
| Propagate | automatic | automatic, but checked ones must be declared at every level |
| Unchecked errors | all errors | `RuntimeException` + `Error` |
| Rethrow | `throw e` | `throw e` (precise rethrow) |
