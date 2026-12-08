# Marker Interface in Java

**Source:** https://www.geeksforgeeks.org/java/marker-interface-in-java/
**Date studied:** 2026-12-08

## Key points
- A **marker (tagging) interface** is an **empty interface** — no methods, no constants. Implementing it just **tags** a class with a type that some code checks for.
  ```java
  public interface Auditable { }
  class Invoice implements Auditable { }
  ```
- The marker itself does nothing. Behaviour comes from **other code** (the JDK, a framework, or your own code) checking `obj instanceof Marker` and acting differently.
- **Built-in markers:**

| Marker | Package | Who checks it | Effect |
|---|---|---|---|
| `Cloneable` | `java.lang` | `Object.clone()` | without it → `CloneNotSupportedException`; with it → shallow field copy |
| `Serializable` | `java.io` | `ObjectOutputStream` | without it → `NotSerializableException`; with it → object can be turned into bytes and back |
| `Remote` | `java.rmi` | RMI runtime | methods of sub-interfaces can be called from another JVM |
| `RandomAccess` | `java.util` | `Collections` algorithms | list has fast index access (`ArrayList` yes, `LinkedList` no) → choose index loop vs iterator |

- **Serializable notes:** fields marked `transient` are skipped (restored as default values); declare `private static final long serialVersionUID` to control versioning; all non-transient fields must also be serializable.
- **Marker vs normal interface:**

| | Marker interface | Normal interface |
|---|---|---|
| Members | none | abstract methods, constants, (Java 8+) default/static methods |
| Purpose | label / metadata as a **type** | define behaviour a class must provide |
| Behaviour comes from | external code that checks the type | the implementing class |

- **Marker interfaces vs annotations** (my addition — the article skips this): since Java 5, annotations (`@Entity`, `@Deprecated`, `@FunctionalInterface`) are the usual way to attach metadata. Comparison:

| | Marker interface | Annotation |
|---|---|---|
| Defines a **type** (usable in method params, compile-time checks) | ✅ `void save(Serializable s)` | ❌ |
| Inherited by subclasses | ✅ always | only with `@Inherited`, and only for classes |
| Can carry data | ❌ | ✅ `@Table(name = "users")` |
| Can mark methods/fields/params | ❌ classes only | ✅ |
| Checked with | `instanceof` | reflection: `isAnnotationPresent(...)` |

- Rule of thumb (Effective Java): use a **marker interface** if you want a type that methods can require; otherwise use an **annotation**.
- (my addition) Java serialization is considered risky (deserialisation attacks) — prefer JSON/protobuf for data exchange; keep `Serializable` for cases that truly need it.

## Example
```java
import java.io.*;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. custom marker checked with instanceof
        Object[] docs = { new Invoice(101), new Note("buy milk") };
        for (Object d : docs) {
            if (d instanceof Auditable) {
                System.out.println("AUDIT " + d);
            } else {
                System.out.println("skip  " + d);
            }
        }
        // AUDIT Invoice#101
        // skip  Note(buy milk)

        // marker as a type: compiler enforces it
        Archive.store(new Invoice(102));                        // stored Invoice#102
        // Archive.store(new Note("x"));
        // ❌ error: incompatible types: Note cannot be converted to Auditable

        // 2. Cloneable
        Sheep dolly = new Sheep("Dolly");
        Sheep copy = dolly.clone();
        System.out.println(copy.name + " " + (copy != dolly)); // Dolly true
        try {
            new Goat().tryClone();
        } catch (CloneNotSupportedException e) {
            System.out.println("Goat: " + e.getClass().getSimpleName()); // Goat: CloneNotSupportedException
        }

        // 3. Serializable round trip (in memory, no files)
        User asha = new User("Asha", "secret123");
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(asha);
        }
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            User back = (User) in.readObject();
            System.out.println(back.name + " " + back.password); // Asha null   (transient skipped)
        }
        try (ObjectOutputStream out = new ObjectOutputStream(new ByteArrayOutputStream())) {
            out.writeObject(new Note("not serializable"));
        } catch (NotSerializableException e) {
            System.out.println("NotSerializableException: " + e.getMessage()); // NotSerializableException: java.lang.Object  (the bad field's class)
        }

        // 4. RandomAccess
        List<Integer> array = new ArrayList<>(List.of(1, 2, 3));
        List<Integer> linked = new LinkedList<>(List.of(1, 2, 3));
        System.out.println(array instanceof RandomAccess);       // true
        System.out.println(linked instanceof RandomAccess);      // false

        // 5. annotation alternative, checked via reflection
        System.out.println(Invoice.class.isAnnotationPresent(Audited.class)); // false
        System.out.println(Report.class.isAnnotationPresent(Audited.class));  // true
    }
}

interface Auditable { }                                         // marker: empty

class Invoice implements Auditable {
    private final int no;
    Invoice(int no) { this.no = no; }
    @Override public String toString() { return "Invoice#" + no; }
}

class Note implements Serializable {
    private final String text;
    private final Object owner = new Object();                  // Object is NOT Serializable
    Note(String text) { this.text = text; }
    @Override public String toString() { return "Note(" + text + ")"; }
}

class Archive {
    static void store(Auditable a) { System.out.println("stored " + a); }
}

class Sheep implements Cloneable {
    String name;
    Sheep(String name) { this.name = name; }
    @Override public Sheep clone() {
        try {
            return (Sheep) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}

class Goat {                                                    // no Cloneable
    Object tryClone() throws CloneNotSupportedException { return super.clone(); }
}

class User implements Serializable {
    private static final long serialVersionUID = 1L;
    final String name;
    final transient String password;                            // not written
    User(String name, String password) { this.name = name; this.password = password; }
}

@Retention(RetentionPolicy.RUNTIME)
@interface Audited { }

@Audited
class Report { }
```

## Common mistakes / gotchas
- Expecting the marker interface itself to add behaviour — it's only a tag; something must check it.
- Implementing `Cloneable` but not overriding `clone()` as `public` — callers outside the package/hierarchy still can't call it (it's `protected` in `Object`).
- Making a class `Serializable` while it has a non-serializable field → `NotSerializableException` at runtime (not compile time).
- Forgetting `serialVersionUID` → changing the class later breaks reading old data (`InvalidClassException`).
- Assuming `transient` fields come back — they're restored as `null`/`0`/`false`.
- Inventing a custom marker interface where an annotation (that can carry data and mark methods) fits better.

## My doubts / to revisit
- [ ] Java serialization security issues and `ObjectInputFilter`
- [ ] Custom `writeObject`/`readObject` and `readResolve` for singletons
- [ ] How frameworks (Spring, JPA) scan annotations at runtime
