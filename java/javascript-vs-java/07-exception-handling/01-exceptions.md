# Exceptions — JavaScript vs Java

> Companion to [01-exceptions.md](../../geeksforgeeks-notes/07-exception-handling/01-exceptions.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Root type | `Error` (but you can throw **any** value) | `Throwable` — only its subclasses can be thrown |
| Main branches | `TypeError`, `RangeError`, `SyntaxError`, ... | `Exception` (recoverable) and `Error` (JVM trouble) |
| Checked exceptions | none — nothing forces you to catch | yes — `Exception` minus `RuntimeException` must be caught or declared |
| Divide by zero | `Infinity`, no error | integer `/ 0` throws `ArithmeticException` |
| Bad array index | `undefined`, no error | `ArrayIndexOutOfBoundsException` |
| Stack overflow | `RangeError: Maximum call stack size exceeded` | `StackOverflowError` (an `Error`, not an `Exception`) |

## 1. What an exception is

**JavaScript**
```js
function divide(a, b) {
  return a / b;
}
console.log(divide(10, 0));       // Infinity  — no exception at all
const marks = [70, 80];
console.log(marks[5]);            // undefined — no exception either
try {
  null.length;
} catch (e) {
  console.log(e.name);            // TypeError
}
```

**Java**
```java
int[] marks = {70, 80};
try {
    int r = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());   // / by zero
}
try {
    System.out.println(marks[5]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println(e.getMessage());   // Index 5 out of bounds for length 2
}
```

**What changed:** many things JS quietly turns into `Infinity`/`undefined` are real exceptions in Java, so you meet exceptions much more often.

## 2. The hierarchy

**JavaScript**
```js
class AppError extends Error {}
const e = new RangeError("too big");
console.log(e instanceof RangeError, e instanceof Error); // true true
console.log(Object.getPrototypeOf(RangeError) === Error); // true
// JS lets you throw anything — even a string
try { throw "oops"; } catch (x) { console.log(typeof x); } // string
```

**Java**
```java
Object e = new ArithmeticException("too big");
System.out.println(e instanceof RuntimeException);  // true
System.out.println(e instanceof Exception);         // true
System.out.println(e instanceof Throwable);         // true
System.out.println(ArithmeticException.class.getSuperclass().getSimpleName()); // RuntimeException
System.out.println(java.io.IOException.class.getSuperclass().getSimpleName()); // Exception
// throw "oops";   // ❌ incompatible types: String cannot be converted to Throwable
```

**What changed:** Java has one strict tree (`Throwable` → `Exception` / `Error`); you can only throw objects from it, never a plain string.

## 3. Checked vs unchecked

JavaScript has **no equivalent** of checked exceptions. Any function may throw, and nothing tells you so — you read the docs or find out at runtime.

**JavaScript**
```js
import { readFileSync } from "node:fs";
function load(path) {
  return readFileSync(path, "utf8");  // may throw ENOENT — nothing warns you
}
try {
  load("/no/such/file.txt");
} catch (e) {
  console.log(e.code);                 // ENOENT
}
```

**Java**
```java
import java.io.*;
import java.nio.file.*;

String load(String path) throws IOException {      // must declare it ...
    return Files.readString(Path.of(path));
}
// load("/no/such/file.txt") inside a normal method without try/catch:
// ❌ unreported exception java.io.IOException; must be caught or declared to be thrown
try {                                              // ... or the caller must catch it
    load("/no/such/file.txt");
} catch (NoSuchFileException e) {
    System.out.println("missing: " + e.getMessage()); // missing: /no/such/file.txt
} catch (IOException e) {
    System.out.println("other IO problem");
}
```

**What changed:** for checked exceptions (`IOException`, `SQLException`, ...) the **compiler** forces you to catch or declare them; unchecked ones (`RuntimeException` branch) behave like every JS error.

## 4. Exception vs Error

**JavaScript**
```js
function forever(n) { return forever(n + 1); }
try {
  forever(0);
} catch (e) {
  console.log(e.name, "-", e.message); // RangeError - Maximum call stack size exceeded
}
```

**Java**
```java
int forever(int n) { return forever(n + 1); }
try {
    forever(0);
} catch (StackOverflowError e) {                  // an Error, not an Exception
    Throwable t = e;
    System.out.println(t instanceof Exception);   // false
    System.out.println(t instanceof Error);       // true
    System.out.println(e.getClass().getName());   // java.lang.StackOverflowError
}
```

**What changed:** JS reports a stack overflow as an ordinary `RangeError`; Java uses the separate `Error` branch, which you normally don't catch (shown here only for the demo).

## 5. Uncaught exceptions

**JavaScript**
```js
import { execFileSync } from "node:child_process";
try {
  execFileSync(process.execPath, ["-e", "throw new Error('boom')"], { stdio: "pipe" });
} catch (e) {
  console.log(e.status);                                  // 1
  console.log(e.stderr.toString().includes("Error: boom")); // true
}
```

**Java**
```java
// no-run
public class Main {
    public static void main(String[] args) {
        int[] a = new int[2];
        a[3] = 1;   // nobody catches it
    }
}
// Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 2
//     at Main.main(Main.java:4)
// exit code 1
```

**What changed:** both print the error with a stack trace and end the program with exit code 1; Java's default handler prints the thread name and the full class name.

## 6. Reading an exception

**JavaScript**
```js
try {
  JSON.parse("{bad");
} catch (e) {
  console.log(e.name);                         // SyntaxError
  console.log(typeof e.message);               // string
  console.log(e.stack.split("\n")[0].startsWith("SyntaxError")); // true
}
```

**Java**
```java
try {
    Integer.parseInt("12a");
} catch (NumberFormatException e) {
    System.out.println(e.getClass().getSimpleName()); // NumberFormatException
    System.out.println(e.getMessage());               // For input string: "12a"
    System.out.println(e);                            // java.lang.NumberFormatException: For input string: "12a"
    System.out.println(e.getStackTrace().length > 0); // true
}
```

**What changed:** `e.name` / `e.message` / `e.stack` become `getClass()`, `getMessage()` and `getStackTrace()` (or `printStackTrace()`).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Base type | `Error` (any value can be thrown) | `Throwable` only |
| Recoverable problems | `Error` subclasses | `Exception` subclasses |
| Serious VM problems | still `Error` subclasses (`RangeError`) | `Error` subclasses (`StackOverflowError`, `OutOfMemoryError`) |
| Forced handling | never | checked exceptions: catch or `throws` |
| `10 / 0` | `Infinity` | `ArithmeticException` (ints) |
| Message / trace | `e.message`, `e.stack` | `getMessage()`, `getStackTrace()` |
