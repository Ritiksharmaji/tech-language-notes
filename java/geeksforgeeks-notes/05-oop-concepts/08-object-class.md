# Object Class in Java

**Source:** https://www.geeksforgeeks.org/java/object-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.lang.Object` is the **root of every class hierarchy**. A class with no `extends` implicitly extends `Object`; so every object (and every **array**) *is an* `Object`.
- So an `Object` reference can hold anything (`Object o = new int[3];`), and every class gets these methods:

| Method | Default behaviour | Override? |
|---|---|---|
| `String toString()` | `ClassName@hexHashCode` e.g. `Book@1b6d3586` | ✅ almost always — used by `println`, string concat, logs, debuggers |
| `boolean equals(Object o)` | identity: same as `==` | ✅ for value-like classes |
| `int hashCode()` | identity-based number (not an address, varies per run) | ✅ **whenever you override `equals`** |
| `Class<?> getClass()` | runtime class of the object | ❌ `final` |
| `Object clone()` | `protected`; shallow field-by-field copy, only if class implements `Cloneable`, else `CloneNotSupportedException` | rarely — prefer copy constructors |
| `wait()`, `wait(ms)`, `notify()`, `notifyAll()` | thread coordination on the object's monitor | ❌ `final` |
| `finalize()` | called by GC before reclaiming — **deprecated since Java 9, for removal since Java 18** | ❌ don't use |

- **`equals` contract:** reflexive (`x.equals(x)`), symmetric, transitive, consistent, and `x.equals(null)` is `false`.
- **`hashCode` contract:** equal objects **must** have equal hash codes (unequal objects may collide). Break it and `HashMap`/`HashSet` can't find your object.
- Typical override (my addition: modern helpers):
  ```java
  @Override public boolean equals(Object o) {
      if (this == o) return true;
      if (!(o instanceof Book b)) return false;   // pattern matching, Java 16
      return isbn.equals(b.isbn);
  }
  @Override public int hashCode() { return Objects.hash(isbn); }
  ```
- `getClass()` vs `instanceof` in `equals`: `getClass()` is strict (subclass ≠ parent); `instanceof` lets subclasses be equal — pick one deliberately.
- **`clone()`:** `Cloneable` is a marker interface ([../06-interfaces/05-marker-interface.md](../06-interfaces/05-marker-interface.md)). Default clone is **shallow** — nested mutable objects are shared. Arrays have a public `clone()` that works out of the box.
- **`wait/notify`** must be called while holding the object's lock (inside `synchronized (obj)`), else `IllegalMonitorStateException`. Always `wait()` in a **loop** (spurious wakeups). Modern code usually uses `java.util.concurrent` instead.
- **`finalize()`** — unpredictable, may never run, slow. Replacement: `try-with-resources` / `AutoCloseable`, or `java.lang.ref.Cleaner`.
- (my addition) **Records** generate `equals`, `hashCode`, `toString` for you.
- (my addition) `java.util.Objects` helpers: `Objects.equals(a, b)` (null-safe), `Objects.hash(...)`, `Objects.requireNonNull(x)`, `Objects.toString(x, "default")`.
- The article has some mislabeled / misnumbered sections (a `getClass()` heading over `clone()` text) — the table above is the clean version.

## Example
```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class Main {
    public static void main(String[] args) throws Exception {
        // every class extends Object; arrays too
        Object o1 = new Plain();
        Object o2 = new int[] {1, 2};
        System.out.println(o2 instanceof Object);              // true
        System.out.println(o1.toString().startsWith("Plain@")); // true  (default toString)

        // equals/hashCode: default (identity) vs overridden (value)
        Set<Plain> plains = new HashSet<>();
        plains.add(new Plain());
        System.out.println(plains.contains(new Plain()));      // false

        Book a = new Book("978-1", "Java Basics");
        Book b = new Book("978-1", "Java Basics (2nd print)");
        System.out.println(a == b);                            // false
        System.out.println(a.equals(b));                       // true   (same isbn)
        System.out.println(a.hashCode() == b.hashCode());      // true
        Set<Book> books = new HashSet<>(Set.of(a));
        System.out.println(books.contains(b));                 // true
        System.out.println(a);                                 // Book[978-1, Java Basics]

        // getClass
        Object o = a;
        System.out.println(o.getClass().getSimpleName());      // Book
        System.out.println(o.getClass() == Book.class);        // true

        // clone: shallow copy
        Shelf s1 = new Shelf("A", new int[] {1, 2, 3});
        Shelf s2 = s1.clone();
        s2.slots[0] = 99;                                      // shared array!
        System.out.println(s1.slots[0]);                       // 99
        System.out.println(s1 != s2);                          // true

        try {
            new Plain().tryClone();
        } catch (CloneNotSupportedException e) {
            System.out.println("CloneNotSupportedException");  // CloneNotSupportedException
        }

        // wait / notify
        Mailbox box = new Mailbox();
        Thread postman = new Thread(() -> box.put("parcel for Asha"));
        postman.start();
        System.out.println(box.take());                        // parcel for Asha
        postman.join();

        // wait() without holding the lock
        try {
            new Object().wait();
        } catch (IllegalMonitorStateException e) {
            System.out.println("IllegalMonitorStateException"); // IllegalMonitorStateException
        }

        // record gets equals/hashCode/toString for free
        System.out.println(new Pen("blue").equals(new Pen("blue"))); // true
        System.out.println(new Pen("blue"));                   // Pen[colour=blue]
    }
}

class Plain {
    Object tryClone() throws CloneNotSupportedException {
        return super.clone();                                  // Plain is NOT Cloneable
    }
}

final class Book {
    private final String isbn;
    private final String title;

    Book(String isbn, String title) {
        this.isbn = Objects.requireNonNull(isbn);
        this.title = title;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Book other)) return false;
        return isbn.equals(other.isbn);
    }

    @Override
    public int hashCode() { return Objects.hash(isbn); }

    @Override
    public String toString() { return "Book[" + isbn + ", " + title + "]"; }
}

class Shelf implements Cloneable {
    String label;
    int[] slots;

    Shelf(String label, int[] slots) { this.label = label; this.slots = slots; }

    @Override
    public Shelf clone() {                                     // covariant return, public
        try {
            return (Shelf) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);                       // can't happen
        }
    }
}

class Mailbox {
    private String item;

    synchronized void put(String s) {
        item = s;
        notifyAll();
    }

    synchronized String take() {
        while (item == null) {                                 // loop, not if
            try {
                wait();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return null;
            }
        }
        return item;
    }
}

record Pen(String colour) { }
```

## Common mistakes / gotchas
- Overriding `equals` but not `hashCode` → objects "disappear" in `HashSet`/`HashMap`.
- Writing `equals(Book b)` — that's an **overload**, not an override; collections call `equals(Object)`. Use `@Override`.
- Using mutable fields in `hashCode` and then mutating the object while it's in a `HashSet`.
- Trusting `clone()` to deep-copy — it's shallow (the shared `slots` array above).
- Calling `wait()`/`notify()` outside `synchronized`, or using `if` instead of `while` around `wait()`.
- Relying on `finalize()` for cleanup — use try-with-resources.
- Printing an object without `toString()` and being confused by `ClassName@1b6d3586`.

## My doubts / to revisit
- [ ] `getClass()` vs `instanceof` in `equals` with inheritance (Liskov issues)
- [ ] `Cleaner` API as the finalize replacement — small demo
- [ ] Identity hash code — how the JVM generates and stores it
