# Chained Exceptions — JavaScript vs Java

> Companion to [06-chained-exceptions.md](../../geeksforgeeks-notes/07-exception-handling/06-chained-exceptions.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (ES2022+) | Java |
|---|---|---|
| Attach a cause | `new Error(msg, { cause })` | `new Exception(msg, cause)` |
| Attach later | `e.cause = x` (plain property, any time) | `e.initCause(x)` — once only |
| Read it | `e.cause` | `e.getCause()` |
| Cause type | any value | must be a `Throwable` |
| "Also failed" errors | `AggregateError.errors` / `SuppressedError` (newer) | `addSuppressed()` / `getSuppressed()` |
| Printed chain | Node prints `[cause]: ...` | stack trace prints `Caused by: ...` |

## 1. Wrapping with a cause

**JavaScript**
```js
function loadUser() {
  try {
    JSON.parse("{name:");
  } catch (low) {
    throw new Error("could not load user", { cause: low });
  }
}
try {
  loadUser();
} catch (e) {
  console.log(e.message);            // could not load user
  console.log(e.cause.name);         // SyntaxError
}
```

**Java**
```java
class UserLoadException extends Exception {
    UserLoadException(String msg, Throwable cause) { super(msg, cause); }
}
void loadUser() throws UserLoadException {
    try {
        Integer.parseInt("id-7");
    } catch (NumberFormatException low) {
        throw new UserLoadException("could not load user", low);
    }
}
try {
    loadUser();
} catch (UserLoadException e) {
    System.out.println(e.getMessage());                          // could not load user
    System.out.println(e.getCause().getClass().getSimpleName()); // NumberFormatException
}
```

**What changed:** same pattern; Java passes the cause as a constructor argument and reads it with `getCause()`.

## 2. Setting the cause later

**JavaScript**
```js
const outer = new Error("outer");
outer.cause = new TypeError("inner");   // just a property
outer.cause = new RangeError("again");  // can be overwritten freely
console.log(outer.cause.name);          // RangeError
```

**Java**
```java
RuntimeException outer = new RuntimeException("outer");
outer.initCause(new IllegalStateException("inner"));   // returns outer
System.out.println(outer.getCause().getMessage());      // inner
try {
    outer.initCause(new ArithmeticException("again"));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage().startsWith("Can't overwrite cause")); // true
}
```

**What changed:** Java's `initCause()` is one-shot (and not allowed if a constructor already set the cause); JS's `cause` is an ordinary writable property.

## 3. Walking to the root cause

**JavaScript**
```js
const root = new Error("disk unplugged");
const mid = new Error("write failed", { cause: root });
const top = new Error("save failed", { cause: mid });
let t = top;
while (t.cause) t = t.cause;
console.log(t.message);   // disk unplugged
```

**Java**
```java
Throwable root = new java.io.IOException("disk unplugged");
Throwable mid = new RuntimeException("write failed", root);
Throwable top = new IllegalStateException("save failed", mid);
Throwable t = top;
while (t.getCause() != null) t = t.getCause();
System.out.println(t.getMessage());   // disk unplugged
```

**What changed:** identical loop — `.cause` becomes `.getCause()`.

## 4. How the chain is printed

**JavaScript**
```js
import { inspect } from "node:util";
const e = new Error("save failed", { cause: new Error("disk unplugged") });
const text = inspect(e);
console.log(text.includes("[cause]: Error: disk unplugged")); // true
```

**Java**
```java
import java.io.*;

Exception e = new RuntimeException("save failed", new IOException("disk unplugged"));
StringWriter sw = new StringWriter();
e.printStackTrace(new PrintWriter(sw));
String text = sw.toString();
System.out.println(text.lines().findFirst().get());   // java.lang.RuntimeException: save failed
System.out.println(text.contains("Caused by: java.io.IOException: disk unplugged")); // true
```

**What changed:** both runtimes print the whole chain; Java's format is `Caused by:` lines under the main stack trace.

## 5. Cause vs suppressed

A *cause* means "this happened because of that". A *suppressed* exception means "this **also** went wrong while handling it" (typically in `close()`).

**JavaScript**
```js
// Node 20 has no SuppressedError yet; AggregateError is the closest "several errors" type
const errors = [new Error("body failed"), new Error("close failed")];
const agg = new AggregateError(errors, "two problems");
console.log(agg.errors.map((x) => x.message)); // [ 'body failed', 'close failed' ]
```

**Java**
```java
class Res implements AutoCloseable {
    public void close() { throw new IllegalStateException("close failed"); }
}
try (Res r = new Res()) {
    throw new RuntimeException("body failed");
} catch (RuntimeException e) {
    System.out.println(e.getMessage());                     // body failed
    System.out.println(e.getSuppressed()[0].getMessage());  // close failed
}
```

**What changed:** Java has a dedicated "suppressed" list, filled automatically by try-with-resources; in JS you collect extra errors yourself.

## 6. Don't lose the original

**JavaScript**
```js
try {
  try { null.x; }
  catch (e) { throw new Error("wrapped: " + e.message); } // ❌ cause lost
} catch (e) {
  console.log(e.cause);   // undefined
}
```

**Java**
```java
try {
    try { Object o = null; o.hashCode(); }
    catch (NullPointerException e) { throw new RuntimeException("wrapped: " + e.getMessage()); } // ❌ cause lost
} catch (RuntimeException e) {
    System.out.println(e.getCause());   // null
}
```

**What changed:** nothing — the same mistake in both. Always pass the original: `{ cause: e }` in JS, `new X(msg, e)` in Java.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Wrap | `new Error(msg, { cause: e })` | `new X(msg, e)` |
| Set later | `err.cause = e` | `err.initCause(e)` (once) |
| Read | `err.cause` | `err.getCause()` |
| Root cause | `while (t.cause) t = t.cause` | `while (t.getCause() != null) t = t.getCause()` |
| Secondary errors | `AggregateError` | `getSuppressed()` |
