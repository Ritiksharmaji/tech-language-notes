# Final, Finally and Finalize in Java

**Source:** https://www.geeksforgeeks.org/java/java-final-finally-and-finalize/
**Date studied:** 2026-12-08

## Key points
- Three similar-looking names, three unrelated things: a **keyword**, a **block**, and a **method**.

| | `final` | `finally` | `finalize()` |
|---|---|---|---|
| What it is | keyword (modifier) | block in try/catch | method of `Object` |
| Purpose | prevent change: reassign / override / extend | cleanup code that runs whether or not an exception happened | cleanup hook before GC reclaims an object |
| Used with | variables, methods, classes | `try` (with or without `catch`) | overridden in a class |
| When it acts | compile time | when control leaves `try`/`catch` | maybe, at some unknown time, maybe never |
| Status | normal, widely used | normal, but try-with-resources usually better | **deprecated** (Java 9), **deprecated for removal** (Java 18) |

### `final`
- **Variable**: can be assigned only once. A `final` field must be assigned by the end of every constructor ("blank final"). A `final` local can be assigned later, but only once.
- **Method**: cannot be overridden by subclasses.
- **Class**: cannot be extended (`String`, `Integer`, all records are final).
- `final` makes the **reference** constant, not the object: `final List<String> l = new ArrayList<>(); l.add("x");` is fine (my addition).
- **Effectively final** (my addition): a local never reassigned is treated as final — required for use inside lambdas and anonymous classes.
- `static final` primitive/String with a constant initializer = **compile-time constant**, inlined by the compiler.

### `finally`
- Runs when control leaves `try`/`catch` — normal end, exception caught, exception not caught, **even after `return`, `break`, `continue`**.
- Used for cleanup: closing files, releasing locks, resetting state.
- It does **not** run if the JVM dies first: `System.exit()`, `Runtime.halt()`, crash, killed process, or the thread runs forever / deadlocks in `try`.
- Gotchas (my addition):
  - A `return` in `finally` **overrides** the `try`'s return value and **silently discards** any exception in flight.
  - If `try` returns a variable and `finally` changes that variable afterwards, the already-computed return value (for primitives) is not affected.
- Prefer **try-with-resources** for closing things; use `finally` for non-closeable cleanup (e.g. `lock.unlock()`).

### `finalize()`
- `protected void finalize() throws Throwable` in `Object`; the GC *might* call it once before reclaiming the object.
- Not guaranteed to run at all, may run late, slows GC, can "resurrect" objects, exceptions in it are ignored.
- Deprecated since Java 9, deprecated **for removal** since Java 18 (JEP 421). Only learn it to read old code.
- Modern replacements (my addition): `AutoCloseable` + try-with-resources for deterministic cleanup; `java.lang.ref.Cleaner` (Java 9) as a safety net.

## Example
```java
import java.util.ArrayList;
import java.util.List;
import java.lang.ref.Cleaner;

public class Main {
    static final int MAX_SEATS = 3;             // compile-time constant

    public static void main(String[] args) {
        // ---- final ----
        final List<String> names = new ArrayList<>();
        names.add("Asha");                      // OK: object can change
        // names = new ArrayList<>();           // ❌ error: cannot assign a value to final variable names
        System.out.println(names + " max=" + MAX_SEATS); // [Asha] max=3

        final String greeting;                  // blank final local
        greeting = "Hello";                     // assigned once
        System.out.println(greeting);           // Hello

        // ---- finally ----
        System.out.println(divide(10, 2));      // finally in divide
                                                // 5
        System.out.println(divide(10, 0));      // caught / by zero
                                                // finally in divide
                                                // -1
        System.out.println(overrideReturn());   // 2   (finally's return wins)
        System.out.println(returnBeforeFinally()); // 10  (later change ignored)

        // ---- modern replacement for finalize(): AutoCloseable + Cleaner ----
        try (Conn c = new Conn("db")) {
            System.out.println("using " + c.name);   // using db
        }                                            // closed db
                                                     // cleaner ran for db  (clean() runs the action now)
    }

    static int divide(int a, int b) {
        try {
            return a / b;
        } catch (ArithmeticException e) {
            System.out.println("caught " + e.getMessage());
            return -1;
        } finally {
            System.out.println("finally in divide");
        }
    }

    @SuppressWarnings("finally")
    static int overrideReturn() {
        try {
            return 1;
        } finally {
            return 2;   // bad style: hides the try's result (and any exception)
        }
    }

    static int returnBeforeFinally() {
        int x = 10;
        try {
            return x;   // value 10 is saved here
        } finally {
            x = 99;     // does not change the saved value
        }
    }
}

final class Conn implements AutoCloseable {   // final class: can't be extended
    private static final Cleaner CLEANER = Cleaner.create();
    final String name;
    private final Cleaner.Cleanable cleanable;

    Conn(String name) {
        this.name = name;
        // safety net if someone forgets close(); must not capture 'this'
        this.cleanable = CLEANER.register(this, () -> System.out.println("cleaner ran for " + name));
    }

    @Override
    public void close() {
        System.out.println("closed " + name);
        cleanable.clean();   // unregisters; the action runs at most once
    }
}
// class SpecialConn extends Conn {}   // ❌ error: cannot inherit from final Conn
```

## Common mistakes / gotchas
- Thinking `final` makes an object immutable — it only freezes the reference.
- Relying on `finalize()` (or `System.gc()`) to free files/sockets — it may never run.
- `return` / `throw` inside `finally` hides the original exception — very hard bugs.
- Assuming `finally` runs after `System.exit()` — it doesn't.
- Confusing them in interviews: final = restriction, finally = cleanup block, finalize = deprecated GC hook.

## My doubts / to revisit
- [ ] When exactly does a `Cleaner` run its action if `clean()` is never called, and on which thread?
- [ ] How do `final` fields help with safe publication in multithreading (JMM guarantees)?
- [ ] What does JEP 421 plan for actually removing finalization?
