# Throw and Throws in Java

**Source:** https://www.geeksforgeeks.org/java/throw-throws-java/
**Date studied:** 2026-12-08

## Key points
- **`throw`** — a *statement* that raises one exception object right now: `throw new IllegalArgumentException("age < 0");`
  - Works with built-in and custom exceptions; the operand must be a `Throwable`.
  - Control jumps immediately to the nearest matching `catch` (in this method or up the call stack). Code right after `throw` in the same block is **unreachable** → compile error.
- **`throws`** — a *clause* in a method/constructor signature that declares which exceptions may leave it: `void load() throws IOException, SQLException`.
  - Mainly needed for **checked** exceptions — the caller must then catch them or declare them too ("handle or declare" rule).
  - Declaring unchecked exceptions is allowed and sometimes done for documentation, but not required.
  - `throws` doesn't throw anything itself; it's a contract for callers.
- Used together: a method declares `throws X` and somewhere inside does `throw new X(...)`.

| | `throw` | `throws` |
|---|---|---|
| Purpose | actually raise an exception | declare that a method may pass exceptions to its caller |
| Where | inside a method body / block | in the method or constructor signature |
| Followed by | an exception **object** (`new X(...)` or a variable) | exception **class names** |
| How many | one at a time | several, comma-separated |
| Effect on control flow | transfers control to a handler | none by itself |
| Kind of exceptions | checked or unchecked | mainly checked |

- `main` can also declare `throws Exception` — then an unhandled exception goes to the default handler (stack trace, exit code 1).
- **Rethrowing** (my addition): `catch (IOException e) { log(e); throw e; }` — or wrap it: `throw new AppException("load failed", e);`.
- **`throw null`** compiles but actually throws a `NullPointerException` (my addition, curiosity).
- Lambdas: `Runnable`/`Function` can't throw checked exceptions because their abstract method has no `throws` clause — you must catch inside the lambda or use your own functional interface (my addition).
- Good built-in exceptions to `throw` for argument checks (my addition): `IllegalArgumentException` (bad value), `IllegalStateException` (wrong time to call), `NullPointerException` via `Objects.requireNonNull`, `UnsupportedOperationException`, `IndexOutOfBoundsException` via `Objects.checkIndex`.

## Example
```java
import java.util.Objects;

public class Main {
    public static void main(String[] args) {
        // 1. throw: unchecked, handling optional but we catch it
        try {
            register("Ravi", -5);
        } catch (IllegalArgumentException e) {
            System.out.println("1: " + e.getMessage());        // 1: age must be >= 0, got -5
        }

        // 2. throws: checked InterruptedException must be caught or declared
        try {
            pause(10);
            System.out.println("2: slept fine");                // 2: slept fine
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        // 3. both together with a checked custom exception
        try {
            withdraw(500, 1200);
        } catch (InsufficientFundsException e) {
            System.out.println("3: " + e.getMessage());         // 3: need 700 more
        }

        // 4. rethrow after logging, wrap in an unchecked exception
        try {
            loadSafely();
        } catch (RuntimeException e) {
            System.out.println("4: " + e.getMessage() + " <- " + e.getCause().getMessage()); // 4: load failed <- disk busy
        }

        // 5. Objects helpers throw for you
        try {
            Objects.requireNonNull(null, "name must not be null");
        } catch (NullPointerException e) {
            System.out.println("5: " + e.getMessage());         // 5: name must not be null
        }
    }

    static void register(String name, int age) {
        if (age < 0) {
            throw new IllegalArgumentException("age must be >= 0, got " + age);
            // System.out.println("x");  // ❌ error: unreachable statement
        }
        System.out.println(name + " registered");
    }

    static void pause(long ms) throws InterruptedException {
        Thread.sleep(ms);
    }
    // static void pause2() { Thread.sleep(10); }
    // ❌ error: unreported exception InterruptedException; must be caught or declared to be thrown

    static void withdraw(int balance, int amount) throws InsufficientFundsException {
        if (amount > balance) throw new InsufficientFundsException("need " + (amount - balance) + " more");
    }

    static void load() throws InsufficientFundsException {
        throw new InsufficientFundsException("disk busy");    // reusing a checked type just for the demo
    }

    static void loadSafely() {
        try {
            load();
        } catch (InsufficientFundsException e) {
            throw new RuntimeException("load failed", e);
        }
    }
}

class InsufficientFundsException extends Exception {
    InsufficientFundsException(String message) { super(message); }
}
```

## Common mistakes / gotchas
- Writing `throws` inside the body or `throw` in the signature — they're not interchangeable.
- `throw new Exception(...)` (generic) forces every caller to deal with a vague checked type — throw something specific.
- Adding `throws Exception` to every method to "make the error go away" just pushes the problem up.
- Forgetting `new`: `throw IllegalArgumentException("x")` doesn't compile.
- Catching `InterruptedException` and ignoring it — restore the flag with `Thread.currentThread().interrupt()`.
- Statements after `throw` in the same block → "unreachable statement".

## My doubts / to revisit
- [ ] Should library APIs declare unchecked exceptions in `throws` for documentation, or only in Javadoc `@throws`?
- [ ] Clean patterns for checked exceptions inside streams/lambdas ("sneaky throw", wrapper interfaces)?
- [ ] How does generic `throws E` (e.g. `<E extends Exception> void run() throws E`) work?
