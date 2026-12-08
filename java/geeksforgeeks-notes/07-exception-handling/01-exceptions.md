# Exceptions in Java

**Source:** https://www.geeksforgeeks.org/java/exceptions-in-java/
**Date studied:** 2026-12-08

## Key points
- An **exception** is an object that describes an unexpected event at runtime (bad input, missing file, divide by zero...). Exception handling lets you react to it **separately from the normal logic** instead of letting the program crash.
- Everything that can be thrown extends **`java.lang.Throwable`**. It has two main branches:

```
Throwable
├── Error                      → serious JVM problems, don't catch (OutOfMemoryError, StackOverflowError)
└── Exception                  → problems the program can handle
    ├── IOException, SQLException, ...          (checked)
    └── RuntimeException                        (unchecked)
        ├── ArithmeticException
        ├── NullPointerException
        ├── ArrayIndexOutOfBoundsException
        └── IllegalArgumentException → NumberFormatException
```

- **Checked vs unchecked** (decided by the compiler, not the JVM):

| | Checked | Unchecked |
|---|---|---|
| Which classes | `Exception` and subclasses, **except** `RuntimeException` branch | `RuntimeException` + `Error` and their subclasses |
| Checked when | compile time — must **catch** or **declare with `throws`** | not checked — handling is optional |
| Typical cause | things outside your control (file, network, DB) | programming bugs (null, bad index, bad cast) |
| Examples | `IOException`, `SQLException`, `ClassNotFoundException`, `InterruptedException` | `ArithmeticException`, `NullPointerException`, `ClassCastException` |

- **User-defined exceptions** follow the same rule: `extends Exception` → checked, `extends RuntimeException` → unchecked.
- The five keywords: `try` (risky code), `catch` (handler), `finally` (cleanup, runs almost always), `throw` (raise one), `throws` (declare that a method may pass one up).
- **What the JVM does when an exception is thrown:**
  1. Stops the current statement; the rest of the `try` block is skipped.
  2. Looks for the first `catch` whose type matches (same class or a superclass), top to bottom.
  3. If none in this method, the method ends abruptly and the exception **propagates to the caller** — repeated up the call stack.
  4. `finally` blocks run on the way out.
  5. If nobody catches it, the **default handler** prints `Exception in thread "main" ...` + stack trace and the thread dies (the program exits with status 1 if it was `main`).
- **Exception vs Error:**

| | Exception | Error |
|---|---|---|
| Meaning | condition the app may recover from | serious problem in the JVM / environment |
| Checked? | can be either | always unchecked |
| Should you catch it? | yes, where you can handle it | almost never |
| Examples | `IOException`, `ArithmeticException` | `OutOfMemoryError`, `StackOverflowError` |

- Useful methods on every `Throwable` (my addition): `getMessage()`, `toString()` (= class name + `: ` + message), `printStackTrace()`, `getCause()`, `getStackTrace()`, `getSuppressed()`.
- Modern handling features (my addition — the intro article doesn't show them):
  - **multi-catch** (Java 7): `catch (IOException | SQLException e)`.
  - **try-with-resources** (Java 7): auto-closes anything `AutoCloseable` — replaces most manual `finally { x.close(); }` code.
  - **Helpful NullPointerException messages** (Java 14+, on by default since 15) tell you exactly *what* was null.
- Exceptions are for exceptional cases, not for normal control flow — creating one captures a stack trace, which is relatively costly (my addition).

## Example
```java
import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        // 1. unchecked: ArithmeticException, caught so the program keeps going
        try {
            int perPerson = 100 / 0;
            System.out.println("never printed " + perPerson);
        } catch (ArithmeticException e) {
            System.out.println("caught: " + e);                 // caught: java.lang.ArithmeticException: / by zero
        }

        // 2. checked: compiler forces us to catch (or declare) IOException
        try {
            readConfig("missing.cfg");
        } catch (IOException e) {
            System.out.println("checked: " + e.getMessage());   // checked: file not found: missing.cfg
        }

        // 3. propagation: thrown deep inside, caught here in main
        try {
            level1();
        } catch (IllegalStateException e) {
            System.out.println("propagated: " + e.getMessage()); // propagated: thrown in level3
            System.out.println("thrown at: " + e.getStackTrace()[0].getMethodName()); // thrown at: level3
        }

        // 4. finally always runs
        int[] marks = {90, 80};
        try {
            System.out.println(marks[5]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("bad index: " + e.getMessage()); // bad index: Index 5 out of bounds for length 2
        } finally {
            System.out.println("finally ran");                  // finally ran
        }

        // 5. Error vs Exception — both are Throwable
        Throwable t1 = new StackOverflowError();
        Throwable t2 = new NumberFormatException();
        System.out.println(t1 instanceof Exception);            // false
        System.out.println(t2 instanceof RuntimeException);     // true

        System.out.println("program ends normally");            // program ends normally
    }

    static void readConfig(String name) throws IOException {
        throw new IOException("file not found: " + name);
    }

    // static void bad() { throw new IOException("x"); }
    // ❌ error: unreported exception IOException; must be caught or declared to be thrown

    static void level1() { level2(); }
    static void level2() { level3(); }
    static void level3() { throw new IllegalStateException("thrown in level3"); }
}
```

## Common mistakes / gotchas
- Thinking "checked" means "checked by the JVM at runtime" — it's the **compiler** that checks.
- `catch (Exception e)` everywhere hides bugs; catch the most specific type you can actually handle.
- Catching `Throwable`/`Error` (e.g. `OutOfMemoryError`) — the JVM may be in a broken state; let it fail.
- Empty catch blocks (`catch (Exception e) {}`) swallow the problem silently — at least log it.
- Order matters: a `catch (Exception e)` before `catch (IOException e)` makes the second unreachable → compile error.
- `RuntimeException` *is* a subclass of `Exception`, so `catch (Exception e)` also catches all unchecked exceptions.

## My doubts / to revisit
- [ ] Why did Java's designers make checked exceptions at all, and why do Kotlin/C# not have them?
- [ ] How expensive is filling in the stack trace — when is `fillInStackTrace` overriding worth it?
- [ ] What exactly happens to other threads when one thread dies from an uncaught exception (`Thread.setDefaultUncaughtExceptionHandler`)?
