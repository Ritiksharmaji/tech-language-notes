# Exception Handling with Method Overriding — JavaScript vs Java

> Companion to [08-exceptions-and-overriding.md](../../geeksforgeeks-notes/07-exception-handling/08-exceptions-and-overriding.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no** rules here at all: an overriding method may throw anything, because nothing declares what a method throws. Every Java rule below is about **checked** exceptions only.

## At a glance

| Parent method | JavaScript child may throw | Java child may declare |
|---|---|---|
| throws nothing | anything | nothing, or unchecked only |
| `throws IOException` | anything | `IOException`, a subclass, nothing, or unchecked |
| `throws Exception` | anything | anything except `Throwable` |
| Who is checked | nobody | the compiler, using the **declared** type of the reference |

## 1. Parent throws nothing

**JavaScript**
```js
class Reader {
  read() { return "data"; }
}
class FileReader2 extends Reader {
  read() { throw new Error("file missing"); }   // allowed — no rules
}
const r = new FileReader2();
try { r.read(); } catch (e) { console.log(e.message); } // file missing
```

**Java**
```java
import java.io.IOException;

class Reader {
    String read() { return "data"; }
}
class FileReader2 extends Reader {
    // String read() throws IOException { ... }
    // ❌ read() in FileReader2 cannot override read() in Reader
    //    overridden method does not throw java.io.IOException
    @Override String read() { throw new IllegalStateException("file missing"); } // ✅ unchecked is fine
}
Reader r = new FileReader2();
try { r.read(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); } // file missing
```

**What changed:** Java forbids adding a **checked** exception that the parent never declared; unchecked ones are always allowed, just like in JS.

## 2. Child may narrow, not widen

**JavaScript**
```js
class Store {
  save() { throw new Error("generic failure"); }
}
class DiskStore extends Store {
  save() { throw new RangeError("disk quota"); }  // any type, nobody checks
}
try { new DiskStore().save(); } catch (e) { console.log(e.name); } // RangeError
```

**Java**
```java
import java.io.*;

class Store {
    void save() throws IOException { throw new IOException("generic failure"); }
}
class DiskStore extends Store {
    @Override void save() throws FileNotFoundException {   // ✅ subclass of IOException
        throw new FileNotFoundException("no disk");
    }
    // void save() throws Exception { }
    // ❌ save() in DiskStore cannot override save() in Store
    //    overridden method does not throw java.lang.Exception
}
class MemoryStore extends Store {
    @Override void save() { System.out.println("saved in memory"); }   // ✅ declares nothing
}
try { new DiskStore().save(); } catch (IOException e) { System.out.println(e); } // java.io.FileNotFoundException: no disk
new MemoryStore().save();   // saved in memory
```

**What changed:** a Java override may declare the same exception, a subclass, or nothing — never a wider or unrelated checked exception.

## 3. Why: substitutability

**JavaScript**
```js
// Caller written against the parent — it has no idea the child can fail
class Sensor { value() { return 21; } }
class BrokenSensor extends Sensor { value() { throw new Error("offline"); } }
function show(sensor) { return "temp " + sensor.value(); }
try {
  console.log(show(new BrokenSensor()));
} catch (e) {
  console.log("surprise:", e.message);  // surprise: offline
}
```

**Java**
```java
class Sensor { int value() { return 21; } }
class BrokenSensor extends Sensor {
    // int value() throws java.io.IOException { ... }  // ❌ would surprise callers of Sensor.value()
    @Override int value() { return -1; }               // must cope inside, or throw unchecked
}
String show(Sensor s) { return "temp " + s.value(); }  // caller only knows Sensor's contract
System.out.println(show(new BrokenSensor()));          // temp -1
```

**What changed:** Java guarantees that code written for the parent won't meet an **unexpected checked** exception from a child; JS gives no such promise.

## 4. Caller handles the declared type

**JavaScript**
```js
class Base { run() { throw new Error("base"); } }
class Child extends Base { run() { return "child ok"; } }
const a = new Child();
console.log(a.run());   // child ok — no try needed, and none would be required anyway
```

**Java**
```java
class Base { void run() throws Exception { throw new Exception("base"); } }
class Child extends Base { @Override void run() { System.out.println("child ok"); } }

Child c = new Child();
c.run();                         // child ok — Child.run() throws nothing, no try needed

Base b = new Child();
try {
    b.run();                     // child ok — but must handle Exception: static type is Base
} catch (Exception e) {
    System.out.println("never here");
}
```

**What changed:** in Java what you must catch depends on the **variable's declared type**, not the runtime object.

## 5. Interfaces follow the same rule

**JavaScript**
```js
// a plain cleanup object: its close() may throw anything, nothing is declared
const res = { close() { console.log("closed quietly"); } };
res.close();   // closed quietly
```

**Java**
```java
// AutoCloseable.close() throws Exception — implementations may narrow it to nothing
class Quiet implements AutoCloseable {
    @Override public void close() { System.out.println("closed quietly"); }
}
try (Quiet q = new Quiet()) {      // no catch needed: close() declares nothing
    System.out.println("using");
}
// using
// closed quietly
```

**What changed:** implementing an interface method follows the same "narrow, don't widen" rule — handy for making `close()` exception-free.

## Summary

| Rule (checked exceptions only) | JavaScript | Java |
|---|---|---|
| Add a new exception in an override | allowed | ❌ compile error |
| Throw a subclass of the parent's | allowed | ✅ |
| Throw a superclass of the parent's | allowed | ❌ |
| Declare nothing | allowed | ✅ |
| Unchecked exceptions | allowed | ✅ always |
| What the caller must catch | nothing | the `throws` of the **declared** type |
