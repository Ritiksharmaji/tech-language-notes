# Try-Catch Block — JavaScript vs Java

> Companion to [02-try-catch.md](../../geeksforgeeks-notes/07-exception-handling/02-try-catch.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Basic form | `try { } catch (e) { }` | `try { } catch (Type e) { }` |
| Catch by type | one `catch`, then `if (e instanceof X)` | several `catch` blocks, one per type |
| One handler, many types | `if (a \|\| b)` inside the catch | multi-catch `catch (A \| B e)` |
| Catch without variable | `catch { }` (ES2019) | not allowed — always `catch (Type name)` |
| Auto-close resources | `using` (very new, not in Node 20) / manual `finally` | try-with-resources `try (var r = ...) { }` |
| `try` alone | not allowed | only as try-with-resources |

## 1. Basic try-catch, then continue

**JavaScript**
```js
function parseAge(text) {
  try {
    const n = JSON.parse(text);
    console.log("parsed");          // skipped when JSON.parse throws
    return n;
  } catch (e) {
    console.log("bad input:", text);
  }
  console.log("after try-catch");   // runs only in the error path here
  return -1;
}
console.log(parseAge("25"));        // parsed / 25
console.log(parseAge("2x"));        // bad input: 2x / after try-catch / -1
```

**Java**
```java
int parseAge(String text) {
    try {
        int n = Integer.parseInt(text);
        System.out.println("parsed");   // skipped when parseInt throws
        return n;
    } catch (NumberFormatException e) {
        System.out.println("bad input: " + text);
    }
    System.out.println("after try-catch");
    return -1;
}
System.out.println(parseAge("25"));     // parsed / 25
System.out.println(parseAge("2x"));     // bad input: 2x / after try-catch / -1
```

**What changed:** same flow; Java names the exception type in `catch (...)`, and only that type (or its subclasses) is caught.

## 2. Several exception types

**JavaScript**
```js
function risky(kind) {
  if (kind === 1) null.x;
  if (kind === 2) new Array(-1);
  return "fine";
}
for (const k of [1, 2, 3]) {
  try {
    console.log(risky(k));
  } catch (e) {
    if (e instanceof TypeError) console.log("type problem");
    else if (e instanceof RangeError) console.log("range problem");
    else throw e;                    // rethrow what we don't handle
  }
}
// type problem
// range problem
// fine
```

**Java**
```java
String risky(int kind) {
    if (kind == 1) { String s = null; s.length(); }
    if (kind == 2) { int[] a = new int[-1]; }
    return "fine";
}
for (int k : new int[]{1, 2, 3}) {
    try {
        System.out.println(risky(k));
    } catch (NullPointerException e) {
        System.out.println("null problem");
    } catch (NegativeArraySizeException e) {
        System.out.println("size problem");
    }
}
// null problem
// size problem
// fine
```

**What changed:** Java picks the catch block by type for you (top to bottom); anything not listed propagates automatically — no manual rethrow.

## 3. Order: specific before general

**JavaScript**
```js
try {
  null.x;
} catch (e) {
  // order of the if-checks is up to you; nothing checks it
  if (e instanceof Error) console.log("general first");      // general first
  else if (e instanceof TypeError) console.log("never reached");
}
```

**Java**
```java
try {
    Object o = "Asha";
    Integer i = (Integer) o;
} catch (ClassCastException e) {        // specific first
    System.out.println("bad cast");     // bad cast
} catch (RuntimeException e) {          // then general
    System.out.println("other runtime problem");
}
// Swapping the two blocks:
// ❌ exception java.lang.ClassCastException has already been caught
```

**What changed:** in JS a wrong order is just a silent logic bug; in Java an unreachable catch block is a compile error.

## 4. Multi-catch

**JavaScript**
```js
for (const input of ["abc", "{}"]) {
  try {
    const v = JSON.parse(input);
    v.items.length;
  } catch (e) {
    if (e instanceof SyntaxError || e instanceof TypeError) {
      console.log("handled", e.name);
    }
  }
}
// handled SyntaxError
// handled TypeError
```

**Java**
```java
for (String input : new String[]{"abc", "0"}) {
    try {
        int n = Integer.parseInt(input);
        System.out.println(10 / n);
    } catch (NumberFormatException | ArithmeticException e) {
        System.out.println("handled " + e.getClass().getSimpleName());
    }
}
// handled NumberFormatException
// handled ArithmeticException
```

**What changed:** Java has real syntax for "one handler, several types": `catch (A | B e)`. The types must not be parent/child of each other.

## 5. Nested try

**JavaScript**
```js
try {
  try {
    null.x;
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;  // inner can't handle it
  }
} catch (e) {
  console.log("outer caught", e.name);        // outer caught TypeError
}
```

**Java**
```java
try {
    try {
        String s = null;
        s.length();
    } catch (ArithmeticException e) {         // doesn't match
        System.out.println("inner");
    }
} catch (NullPointerException e) {
    System.out.println("outer caught NPE");   // outer caught NPE
}
```

**What changed:** same idea; Java's non-matching inner catch passes the exception outward on its own.

## 6. Closing resources automatically

Node 20 has no `using` declaration yet, so the JS version closes in `finally` by hand.

**JavaScript**
```js
import { openSync, closeSync, writeSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const file = join(tmpdir(), "jv-trycatch.txt");
const fd = openSync(file, "w");
try {
  writeSync(fd, "Ravi\n");
  console.log("written");             // written
} finally {
  closeSync(fd);                      // must remember this yourself
  console.log("closed");              // closed
  unlinkSync(file);
}
```

**Java**
```java
class Door implements AutoCloseable {
    String name;
    Door(String name) { this.name = name; System.out.println("open " + name); }
    public void close() { System.out.println("close " + name); }
}
try (Door a = new Door("A"); Door b = new Door("B")) {
    System.out.println("inside");
    throw new IllegalStateException("stuck");
} catch (IllegalStateException e) {
    System.out.println("caught " + e.getMessage());
}
// open A
// open B
// inside
// close B
// close A
// caught stuck
```

**What changed:** try-with-resources closes everything (in reverse order) **before** the catch runs — no `finally` needed.

## 7. Variables and scope

**JavaScript**
```js
let result;                 // declare before try to use it later
try {
  result = JSON.parse("42");
} catch {                   // ES2019: no variable needed
  result = 0;
}
console.log(result);        // 42
```

**Java**
```java
int result;                 // same trick: declare before try
try {
    result = Integer.parseInt("42");
} catch (NumberFormatException e) {   // the variable is required
    result = 0;
}
System.out.println(result); // 42
```

**What changed:** scope rules are the same (block-scoped); Java always needs a typed catch variable, and the compiler checks `result` is definitely assigned on every path.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Catch one type | `catch (e) { if (e instanceof X) ... }` | `catch (X e)` |
| Several types | `if / else if` chain | several `catch` blocks |
| Same handler | `a \|\| b` | `catch (A \| B e)` |
| Wrong order | silent bug | compile error |
| Unhandled type | rethrow manually | propagates automatically |
| Auto close | `finally { close() }` | try-with-resources |
