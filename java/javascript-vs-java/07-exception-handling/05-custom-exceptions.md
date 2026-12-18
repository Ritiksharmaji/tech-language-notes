# Custom Exceptions — JavaScript vs Java

> Companion to [05-custom-exceptions.md](../../geeksforgeeks-notes/07-exception-handling/05-custom-exceptions.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Base class | `class X extends Error` | `extends Exception` (checked) or `extends RuntimeException` (unchecked) |
| Set the message | `super(message)` | `super(message)` |
| Name shown | set `this.name` yourself | class name used automatically |
| Extra data | add properties | add (usually `final`) fields + getters |
| Compiler help | none | checked custom exceptions must be caught or declared |

## 1. Defining a custom exception

**JavaScript**
```js
class InsufficientBalanceError extends Error {
  constructor(message) {
    super(message);
    this.name = "InsufficientBalanceError";   // otherwise e.name is "Error"
  }
}
const e = new InsufficientBalanceError("balance too low");
console.log(String(e));                       // InsufficientBalanceError: balance too low
console.log(e instanceof Error);              // true
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        var e = new InsufficientBalanceException("balance too low");
        System.out.println(e);                      // InsufficientBalanceException: balance too low
        System.out.println(e instanceof Exception); // true
    }
}
class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String message) {
        super(message);
    }
}
```

**What changed:** almost identical; Java prints the class name automatically (in a normal package it would be the full name, e.g. `bank.InsufficientBalanceException`).

## 2. Throwing and catching it

**JavaScript**
```js
class InsufficientBalanceError extends Error {
  constructor(msg) { super(msg); this.name = "InsufficientBalanceError"; }
}
function withdraw(balance, amount) {
  if (amount > balance) throw new InsufficientBalanceError(`need ${amount}, have ${balance}`);
  return balance - amount;
}
try {
  console.log(withdraw(500, 200));   // 300
  withdraw(500, 900);
} catch (e) {
  if (e instanceof InsufficientBalanceError) console.log(e.message); // need 900, have 500
  else throw e;
}
```

**Java**
```java
class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String msg) { super(msg); }
}
int withdraw(int balance, int amount) throws InsufficientBalanceException {
    if (amount > balance)
        throw new InsufficientBalanceException("need " + amount + ", have " + balance);
    return balance - amount;
}
try {
    System.out.println(withdraw(500, 200));   // 300
    withdraw(500, 900);
} catch (InsufficientBalanceException e) {
    System.out.println(e.getMessage());       // need 900, have 500
}
```

**What changed:** Java catches by type directly, and because it extends `Exception` the `throws` clause is mandatory.

## 3. Checked vs unchecked custom exceptions

JavaScript has only one kind. In Java the **parent class** you pick decides whether the compiler forces callers to handle it.

**JavaScript**
```js
class ValidationError extends Error {}
function check(name) {
  if (!name) throw new ValidationError("name required");
}
check("Ravi");                 // callers are never forced to wrap this in try
console.log("ok");             // ok
```

**Java**
```java
class ValidationException extends Exception {            // checked
    ValidationException(String m) { super(m); }
}
class BadStateException extends RuntimeException {       // unchecked
    BadStateException(String m) { super(m); }
}
void checkName(String name) throws ValidationException { // throws required
    if (name.isEmpty()) throw new ValidationException("name required");
}
void checkState(boolean ok) {                            // no throws needed
    if (!ok) throw new BadStateException("not ready");
}
try { checkName("Ravi"); } catch (ValidationException e) { }
checkState(true);
System.out.println("ok");                                // ok
```

**What changed:** extend `Exception` → callers must handle it; extend `RuntimeException` → behaves like a JS custom error.

## 4. Carrying extra data

**JavaScript**
```js
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}
try {
  throw new HttpError(404, "page not found");
} catch (e) {
  console.log(e.status, e.message);   // 404 page not found
}
```

**Java**
```java
class HttpException extends RuntimeException {
    private final int status;
    HttpException(int status, String message) {
        super(message);
        this.status = status;
    }
    int getStatus() { return status; }
}
try {
    throw new HttpException(404, "page not found");
} catch (HttpException e) {
    System.out.println(e.getStatus() + " " + e.getMessage()); // 404 page not found
}
```

**What changed:** same idea; Java uses a typed `final` field and a getter instead of an ad-hoc property.

## 5. Keeping the cause

**JavaScript**
```js
class ConfigError extends Error {}
try {
  try {
    JSON.parse("{");
  } catch (low) {
    throw new ConfigError("config is broken", { cause: low }); // ES2022
  }
} catch (e) {
  console.log(e.message, "<-", e.cause.name);   // config is broken <- SyntaxError
}
```

**Java**
```java
class ConfigException extends Exception {
    ConfigException(String message, Throwable cause) { super(message, cause); }
}
try {
    try {
        Integer.parseInt("x");
    } catch (NumberFormatException low) {
        throw new ConfigException("config is broken", low);
    }
} catch (ConfigException e) {
    System.out.println(e.getMessage() + " <- " + e.getCause().getClass().getSimpleName());
    // config is broken <- NumberFormatException
}
```

**What changed:** JS passes `{ cause }` as an option; Java custom exceptions should offer a `(String, Throwable)` constructor that calls `super(message, cause)`.

## 6. A small hierarchy

**JavaScript**
```js
class AppError extends Error {}
class NotFoundError extends AppError {}
class ForbiddenError extends AppError {}
for (const err of [new NotFoundError("x"), new ForbiddenError("y")]) {
  try { throw err; }
  catch (e) {
    if (e instanceof NotFoundError) console.log("404");
    else if (e instanceof AppError) console.log("other app error");
  }
}
// 404
// other app error
```

**Java**
```java
class AppException extends RuntimeException { AppException(String m) { super(m); } }
class NotFoundException extends AppException { NotFoundException(String m) { super(m); } }
class ForbiddenException extends AppException { ForbiddenException(String m) { super(m); } }

for (AppException err : List.of(new NotFoundException("x"), new ForbiddenException("y"))) {
    try { throw err; }
    catch (NotFoundException e) { System.out.println("404"); }
    catch (AppException e) { System.out.println("other app error"); }
}
// 404
// other app error
```

**What changed:** same tree; Java's ordered catch blocks replace the `instanceof` chain (subclass first, or it won't compile).

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Define | `class X extends Error` + set `name` | `class X extends Exception / RuntimeException` |
| Force callers to handle | not possible | extend `Exception` |
| Extra info | properties | `final` fields + getters |
| Cause | `super(msg, { cause })` | `super(msg, cause)` |
| Catch by family | `instanceof` chain | catch blocks, most specific first |
