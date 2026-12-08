# Try-Catch Block in Java

**Source:** https://www.geeksforgeeks.org/java/java-try-catch-block/
**Date studied:** 2026-12-08

## Key points
- `try` wraps code that **might** throw; `catch (Type e)` handles an exception of that type (or any subclass). `e` is the exception object.
- After a handled exception, execution continues **after the whole try-catch**, not back inside the `try`.

```java
try {
    // risky code
} catch (ArithmeticException e) {
    // handle
}
// continues here
```

- A `try` must be followed by **at least one `catch` or a `finally`** (or both). The only exception: **try-with-resources** may stand alone.
- How it works internally:
  1. Statements in `try` run one by one.
  2. On a throw, the remaining `try` statements are **skipped**.
  3. The `catch` clauses are checked **top to bottom**; the first whose type matches (`instanceof`) runs.
  4. If no `catch` matches, the exception **propagates** to the calling method (after `finally`, if any).
  5. If nothing throws, all `catch` blocks are skipped.
- **Multiple catch blocks** — order from most specific to most general; a subclass after its superclass is a compile error ("exception X has already been caught").
- **Multi-catch** (Java 7, my addition): `catch (NumberFormatException | ArithmeticException e)` — one handler for unrelated types. Types in it must not be subclasses of each other, and `e` is implicitly `final`.
- **Nested try** — an inner try-catch inside an outer `try`; if the inner one can't handle it, the outer gets a chance.
- **try-with-resources** (Java 7, my addition — the article only mentions it): `try (var r = open()) { ... }` closes `r` automatically, in reverse order of opening, even if an exception is thrown. Works with anything implementing `AutoCloseable`. Since Java 9 an effectively final variable can be used directly: `try (r) { ... }`.
  - If both the body and `close()` throw, the body's exception wins and the close exception is attached as a **suppressed** exception (`e.getSuppressed()`).
- What to do inside a catch: log it, retry, use a default value, translate it into a more meaningful exception (wrap with cause), or rethrow. Don't silently ignore.
- **Precise rethrow** (Java 7, my addition): `catch (Exception e) { throw e; }` — if `e` is effectively final the compiler knows it can only be the checked types the `try` actually throws.
- Variables declared inside `try { }` are **not visible** in `catch`/`finally` — declare them before the `try` if needed.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // 1. basic: rest of try is skipped, program continues after
        try {
            int share = 10 / 0;
            System.out.println("skipped " + share);
        } catch (ArithmeticException e) {
            System.out.println("1: " + e.getMessage());       // 1: / by zero
        }
        System.out.println("1: continues");                   // 1: continues

        // 2. multiple catches, most specific first
        String[] inputs = {"42", "abc", null};
        for (String in : inputs) {
            try {
                int n = Integer.parseInt(in.trim());
                System.out.println("2: parsed " + n);          // 2: parsed 42
            } catch (NumberFormatException e) {
                System.out.println("2: not a number");         // 2: not a number
            } catch (RuntimeException e) {
                System.out.println("2: other " + e.getClass().getSimpleName()); // 2: other NullPointerException
            }
        }

        // 3. multi-catch
        for (int d : new int[]{0, 2}) {
            try {
                int[] arr = new int[2];
                arr[10 / d] = 1;
            } catch (ArithmeticException | ArrayIndexOutOfBoundsException e) {
                System.out.println("3: " + e.getClass().getSimpleName()); // 3: ArithmeticException
            }                                                            // 3: ArrayIndexOutOfBoundsException
        }

        // 4. nested try: inner doesn't match, outer handles it
        try {
            try {
                Object o = "Asha";
                Integer i = (Integer) o;
            } catch (ArithmeticException e) {
                System.out.println("inner");
            }
        } catch (ClassCastException e) {
            System.out.println("4: outer caught ClassCastException"); // 4: outer caught ClassCastException
        }

        // 5. try-with-resources: closed automatically, close error is suppressed
        try (Res a = new Res("A"); Res b = new Res("B")) {
            System.out.println("5: using resources");      // 5: using resources
            throw new IllegalStateException("body failed");
        } catch (IllegalStateException e) {                // (closing B, closing A printed first)
            System.out.println("5: caught " + e.getMessage());           // 5: caught body failed
            System.out.println("5: suppressed " + e.getSuppressed().length); // 5: suppressed 1
        }

        // try { int x = 1; } catch (Exception e) {} catch (ArithmeticException e) {}
        // ❌ error: exception ArithmeticException has already been caught
    }
}

class Res implements AutoCloseable {
    private final String name;
    Res(String name) { this.name = name; }

    @Override
    public void close() {
        System.out.println("closing " + name);   // closing B   then   closing A
        if (name.equals("A")) throw new IllegalArgumentException("close failed");
    }
}
```

## Common mistakes / gotchas
- Expecting execution to "resume" at the line after the failing one inside `try` — it doesn't.
- Putting `catch (Exception e)` first → later specific catches are unreachable (compile error).
- Using a variable declared inside `try` in `catch`/`finally` — out of scope.
- Wrapping a huge block in one `try` hides *which* line failed; keep `try` blocks small.
- Catching an exception and just printing `e` in production code — use a logger and/or rethrow.
- Forgetting `try` with resources and closing streams by hand in `finally` (and forgetting the null check).

## My doubts / to revisit
- [ ] How does precise rethrow decide which checked types can be rethrown?
- [ ] When should I wrap & rethrow vs let an exception propagate untouched?
- [ ] Does the order of resource closing ever matter in real code (e.g. a writer wrapping a stream)?
