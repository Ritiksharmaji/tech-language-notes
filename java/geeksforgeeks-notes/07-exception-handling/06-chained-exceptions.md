# Chained Exceptions in Java

**Source:** https://www.geeksforgeeks.org/java/chained-exceptions-in-java/
**Date studied:** 2026-12-08

## Key points
- **Chaining** = one exception keeps a reference to the exception that caused it (its **cause**). Typical use: catch a low-level exception and throw a higher-level, more meaningful one **without losing the original**.
- Why: preserve the root cause for debugging, give a message that makes sense at the current layer, keep relationships across layers (DAO → service → controller).
- Two ways to set a cause:

| Way | How |
|---|---|
| Constructor | `new Throwable(Throwable cause)` or `new Throwable(String message, Throwable cause)` — and the same constructors in `Exception`, `RuntimeException`, most built-ins |
| `initCause()` | `ex.initCause(cause)` on an exception created without one — returns `this` |

- Methods on `Throwable`:

| Method | Does |
|---|---|
| `getCause()` | returns the cause, or `null` |
| `initCause(Throwable)` | sets the cause once, returns this exception |
| `getSuppressed()` (my addition) | exceptions suppressed (e.g. by try-with-resources close) |
| `addSuppressed(Throwable)` (my addition) | attach a secondary exception |

- Rules the article skips (my addition):
  - `initCause()` can be called **only once**, and **not at all** if a cause was set by a constructor → `IllegalStateException: Can't overwrite cause ...`.
  - An exception can't be its own cause → `IllegalArgumentException: Self-causation not permitted`.
  - `new RuntimeException(cause)` sets the **message** to `cause.toString()`.
- Stack trace output shows the chain as `Caused by: ...` lines, with `... N more` for shared frames.
- Walk to the root cause with a loop: `while (t.getCause() != null) t = t.getCause();`.
- Advantages: debugging info kept, meaningful messages, clean layer boundaries (lower layer's checked exceptions don't leak into upper APIs).
- Limitations: long chains are hard to read; wrapping without adding information is noise; attaching the wrong cause misleads.
- **Cause vs suppressed** (my addition): *cause* = "this happened because of that"; *suppressed* = "this also went wrong while handling it".
- Best practice: wrap when **translating** exceptions between layers, always pass the original as cause, never `throw new X(e.getMessage())` (loses the stack trace).

## Example
```java
import java.io.IOException;
import java.io.UncheckedIOException;

public class Main {
    public static void main(String[] args) {
        // 1. initCause on an exception created without a cause
        IllegalStateException top = new IllegalStateException("config not ready");
        top.initCause(new NullPointerException("config was null"));
        System.out.println(top.getCause());                 // java.lang.NullPointerException: config was null

        // 2. initCause twice -> IllegalStateException
        try {
            top.initCause(new RuntimeException("again"));
        } catch (IllegalStateException e) {
            System.out.println("2: " + e.getMessage().startsWith("Can't overwrite cause")); // 2: true
        }

        // 3. constructor with (message, cause) across layers
        try {
            new OrderService().placeOrder(7);
        } catch (OrderException e) {
            System.out.println("3: " + e.getMessage());     // 3: could not place order 7
            Throwable t = e;
            int depth = 0;
            while (t.getCause() != null) { t = t.getCause(); depth++; }
            System.out.println("3: root = " + t + ", depth " + depth);
            // 3: root = java.lang.ArithmeticException: / by zero, depth 2
        }

        // 4. constructor with only a cause: message = cause.toString()
        RuntimeException wrapped = new RuntimeException(new IOException("disk full"));
        System.out.println("4: " + wrapped.getMessage());   // 4: java.io.IOException: disk full

        // 5. built-in wrapper for checked IO exceptions (useful inside lambdas)
        try {
            throw new UncheckedIOException("save failed", new IOException("no space"));
        } catch (UncheckedIOException e) {
            System.out.println("5: " + e.getCause().getMessage()); // 5: no space
        }

        // 6. suppressed vs cause
        Exception main = new Exception("main failure");
        main.addSuppressed(new IllegalStateException("cleanup failure"));
        System.out.println("6: " + main.getSuppressed()[0].getMessage() + ", cause=" + main.getCause());
        // 6: cleanup failure, cause=null
    }
}

class OrderException extends Exception {
    OrderException(String message, Throwable cause) { super(message, cause); }
}

class OrderRepository {
    int stockPerBox(int qty, int boxes) {
        try {
            return qty / boxes;
        } catch (ArithmeticException e) {
            throw new IllegalStateException("bad box count", e);   // layer 1 wrap
        }
    }
}

class OrderService {
    void placeOrder(int id) throws OrderException {
        try {
            new OrderRepository().stockPerBox(10, 0);
        } catch (IllegalStateException e) {
            throw new OrderException("could not place order " + id, e); // layer 2 wrap
        }
    }
}
```

## Common mistakes / gotchas
- `throw new MyException(e.getMessage())` — loses the original type and stack trace. Pass `e` as the cause.
- Calling `initCause()` on an exception that already got a cause from its constructor → `IllegalStateException`.
- Logging the exception at every layer *and* rethrowing it → the same stack trace printed 3 times.
- Wrapping just to wrap (`catch (Exception e) { throw new RuntimeException(e); }` everywhere) adds noise without context.
- Forgetting that `getMessage()` of a wrapper built from `(cause)` is the cause's `toString()`, not your text.

## My doubts / to revisit
- [ ] How does `printStackTrace()` decide the `... N more` count in `Caused by` sections?
- [ ] Should a service layer expose checked exceptions or translate everything to unchecked?
- [ ] How do `ExecutionException` / `CompletionException` (from futures) use chaining?
