# Final, Finally and Finalize — JavaScript vs Java

> Companion to [03-final-finally-finalize.md](../../geeksforgeeks-notes/07-exception-handling/03-final-finally-finalize.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Java | Closest JavaScript | Same? |
|---|---|---|
| `final` variable | `const` | yes — the binding can't be reassigned, the object can still change |
| `final` method | nothing | JS can't stop a subclass from overriding |
| `final` class | nothing built in (`Object.freeze` / a constructor check are workarounds) | no |
| `finally` block | `finally` block | yes, almost identical |
| `finalize()` | `FinalizationRegistry` (ES2021) | similar idea, both unreliable |

## 1. `final` variable ≈ `const`

**JavaScript**
```js
const user = { name: "Asha" };
user.name = "Ravi";             // allowed — the object is mutable
try {
  user = {};                    // TypeError: Assignment to constant variable.
} catch (e) {
  console.log(e.name);          // TypeError
}
console.log(user.name);         // Ravi
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        final StringBuilder name = new StringBuilder("Asha");
        name.replace(0, name.length(), "Ravi");   // allowed — the object is mutable
        // name = new StringBuilder();            // ❌ cannot assign a value to final variable name
        System.out.println(name);                 // Ravi

        final int max;      // "blank final": assigned exactly once, later
        max = 10;
        // max = 20;        // ❌ variable max might already have been assigned
        System.out.println(max);                  // 10
    }
}
```

**What changed:** same meaning, but Java catches the reassignment at **compile time**; JS throws at runtime.

## 2. `final` methods and classes

JavaScript has **no** way to mark a method or class as "can't override / can't extend". The closest is a runtime check you write yourself.

**JavaScript**
```js
class Payment {
  constructor() {
    if (new.target !== Payment) throw new Error("Payment is final");
  }
}
class Upi extends Payment {}
try {
  new Upi();
} catch (e) {
  console.log(e.message);       // Payment is final
}
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println(new Circle().kind()); // shape
    }
}
final class Payment { }
// class Upi extends Payment { }        // ❌ cannot inherit from final Payment

class Shape {
    final String kind() { return "shape"; }
}
class Circle extends Shape {
    // String kind() { return "circle"; } // ❌ kind() in Circle cannot override kind() in Shape
    //                                    //    overridden method is final
}
```

**What changed:** Java enforces it in the compiler; in JS it's only a convention or a hand-written runtime check.

## 3. `finally` always runs

**JavaScript**
```js
function load(ok) {
  try {
    if (!ok) throw new Error("fail");
    console.log("loaded");
  } catch (e) {
    console.log("caught", e.message);
  } finally {
    console.log("cleanup");
  }
}
load(true);    // loaded / cleanup
load(false);   // caught fail / cleanup
```

**Java**
```java
void load(boolean ok) {
    try {
        if (!ok) throw new RuntimeException("fail");
        System.out.println("loaded");
    } catch (RuntimeException e) {
        System.out.println("caught " + e.getMessage());
    } finally {
        System.out.println("cleanup");
    }
}
load(true);    // loaded / cleanup
load(false);   // caught fail / cleanup
```

**What changed:** nothing — `finally` behaves the same way in both.

## 4. `finally` with `return`

**JavaScript**
```js
function a() {
  try { return "try"; }
  finally { console.log("finally runs first"); }
}
console.log(a());   // finally runs first / try

function b() {
  try { throw new Error("lost"); }
  finally { return "finally wins"; }   // swallows the error!
}
console.log(b());   // finally wins
```

**Java**
```java
String a() {
    try { return "try"; }
    finally { System.out.println("finally runs first"); }
}
System.out.println(a());   // finally runs first / try

@SuppressWarnings("finally")
String b() {
    try { throw new RuntimeException("lost"); }
    finally { return "finally wins"; }   // swallows the exception!
}
System.out.println(b());   // finally wins
```

**What changed:** same trap in both: a `return` inside `finally` hides the exception. `javac -Xlint` warns "finally clause cannot complete normally".

## 5. When `finally` does NOT run

**JavaScript**
```js
import { execFileSync } from "node:child_process";
const code = `try { console.log("try"); process.exit(0); } finally { console.log("finally"); }`;
console.log(execFileSync(process.execPath, ["-e", code]).toString().trim()); // try
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println("try");
            System.exit(0);              // JVM stops here
        } finally {
            System.out.println("finally"); // never printed
        }
    }
}
// try
```

**What changed:** same rule: `process.exit()` / `System.exit()` stop the process, so `finally` is skipped.

## 6. `finalize()` vs `FinalizationRegistry`

Both are "maybe call me when the GC frees this object" hooks — and both are **not** for real cleanup.

**JavaScript**
```js
const registry = new FinalizationRegistry((label) => {
  console.log("collected", label);   // may run late or never
});
let obj = { big: new Array(1000).fill(0) };
registry.register(obj, "obj-1");
obj = null;                           // now unreachable
console.log("no guarantee it ever runs"); // no guarantee it ever runs
```

**Java**
```java
class Temp {
    @SuppressWarnings({"deprecation", "removal"})
    @Override protected void finalize() {      // deprecated since Java 9, for removal since 18
        System.out.println("finalize");        // may run late or never
    }
}
Temp t = new Temp();
t = null;
System.gc();                                   // only a hint
System.out.println("no guarantee it ever runs");
// finalize                    <- printed in my run, but not guaranteed
// no guarantee it ever runs
```

**What changed:** nothing useful — in both languages use explicit cleanup instead (`finally` / `close()` in JS, try-with-resources in Java). Java's modern replacement is `java.lang.ref.Cleaner`.

## Summary

| Java | JavaScript | Note |
|---|---|---|
| `final int x` | `const x` | Java checks at compile time |
| `final` method / class | — | no JS equivalent |
| `finally` | `finally` | identical, incl. the `return` trap |
| `System.exit()` skips `finally` | `process.exit()` skips `finally` | same |
| `finalize()` (deprecated) | `FinalizationRegistry` | both unreliable; don't use for cleanup |
