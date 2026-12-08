# Exception Handling with Method Overriding in Java

**Source:** https://www.geeksforgeeks.org/java/exception-handling-with-method-overriding-in-java/
**Date studied:** 2026-12-08

## Key points
- When a subclass overrides a method, the compiler limits which **checked** exceptions the overriding method may declare in `throws`. Unchecked exceptions are never restricted.
- Reason (better than the article's "the compiler gets confused"): **substitutability**. Code written against the parent type only handles the parent's declared exceptions. If a child could throw a new checked exception, `Parent p = new Child(); p.m();` would leak an exception the caller was never forced to handle. The rules are fully deterministic.
- The rules:

| Parent method declares | Child override may declare | Not allowed |
|---|---|---|
| nothing | nothing, or any **unchecked** exceptions | any checked exception (`IOException`, `Exception`...) |
| checked `X` | `X`, a **subclass** of `X`, nothing at all, any unchecked | a superclass of `X`, or an unrelated checked exception |
| `Exception` | anything (every exception is a subclass) | `Throwable` |

- Summary: the child can **narrow** (same, subclass, fewer, none) but never **widen** or **add** checked exceptions.
- The article's cases:
  - *Parent declares nothing* → child declares `IOException`: ❌ compile error. Child declares `ArithmeticException`: ✅.
  - *Parent declares an exception* → child declares a **parent class** of it (e.g. parent `RuntimeException`, child `Exception`): ❌. Child declares a **subclass** (`ArithmeticException` vs `RuntimeException`): ✅. Child declares none: ✅.
- What the **caller** must handle depends on the **static (declared) type** of the reference, not the runtime object (my addition):
  - `Parent p = new Child(); p.read();` → must handle the parent's `throws`.
  - `Child c = new Child(); c.read();` → only the child's (narrower) `throws`.
- The same rule applies to **interface methods** you implement (my addition): `AutoCloseable.close() throws Exception`, but `Closeable.close() throws IOException` narrows it, and your class can declare `close()` with no `throws` at all.
- Constructors are **not** overridden, so this rule doesn't apply to them — but a subclass constructor must handle/declare whatever the `super(...)` constructor throws (my addition).
- Related override rules (my addition): access can't be reduced (`public` → `protected` ❌), return type may be **covariant** (a subtype), `static`/`private`/`final` methods can't be overridden.

## Example
```java
import java.io.FileNotFoundException;
import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        // 1. parent declares nothing, child throws unchecked -> allowed
        Shape s = new Circle();
        try {
            s.area();
        } catch (ArithmeticException e) {
            System.out.println("1: " + e.getMessage());            // 1: radius is zero
        }

        // 2. parent declares IOException; via parent reference we must catch IOException
        Reader r = new FileReader();
        try {
            r.read();
        } catch (IOException e) {
            System.out.println("2: " + e.getClass().getSimpleName()); // 2: FileNotFoundException
        }

        // 3. via child reference, only the narrower FileNotFoundException must be handled
        FileReader fr = new FileReader();
        try {
            fr.read();
        } catch (FileNotFoundException e) {
            System.out.println("3: " + e.getMessage());             // 3: notes.txt
        }

        // 4. child declares nothing -> caller using child type needs no try at all
        MemoryReader mr = new MemoryReader();
        System.out.println("4: " + mr.read());                     // 4: in-memory data

        // 5. implementing AutoCloseable without 'throws' -> no catch needed
        try (Tidy t = new Tidy()) {
            System.out.println("5: inside");                       // 5: inside
        }                                                          // 5: closed
    }
}

class Shape {
    double area() { return 0; }
}

class Circle extends Shape {
    @Override
    double area() throws ArithmeticException {   // unchecked: fine even though parent declares none
        throw new ArithmeticException("radius is zero");
    }
    // @Override double area() throws IOException { return 0; }
    // ❌ error: area() in Circle cannot override area() in Shape
    //           overridden method does not throw IOException
}

class Reader {
    String read() throws IOException { return "base"; }
}

class FileReader extends Reader {
    @Override
    String read() throws FileNotFoundException {   // subclass of IOException: narrower, allowed
        throw new FileNotFoundException("notes.txt");
    }
}

class MemoryReader extends Reader {
    @Override
    String read() {                                // declares nothing: allowed
        return "in-memory data";
    }
}

class WideReader extends Reader {
    // @Override String read() throws Exception { return ""; }
    // ❌ error: read() in WideReader cannot override read() in Reader
    //           overridden method does not throw Exception
}

class Tidy implements AutoCloseable {
    @Override
    public void close() {                          // AutoCloseable says 'throws Exception'; we narrow to none
        System.out.println("5: closed");
    }
}
```

## Common mistakes / gotchas
- Thinking the rule applies to unchecked exceptions — the child can declare any `RuntimeException` freely.
- Widening in the child (`throws Exception` when the parent has `throws IOException`) — compile error.
- Being surprised that `Parent p = new Child()` still forces you to catch the parent's exceptions, even though the child throws none.
- Implementing `AutoCloseable` and keeping `throws Exception` on `close()` — forces every try-with-resources user to catch `Exception`. Narrow it.
- Forgetting that the same restriction applies to interface implementations.

## My doubts / to revisit
- [ ] How does this rule interact with generic `throws E` type parameters?
- [ ] With multiple inherited methods (class + interface with same signature), which `throws` clauses must the override satisfy — the intersection?
- [ ] Why can a child declare *more* unchecked exceptions — does that ever break callers in practice?
