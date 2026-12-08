# Variable Arguments (Varargs) in Java

**Source:** https://www.geeksforgeeks.org/java/variable-arguments-varargs-in-java/
**Date studied:** 2026-12-08

## Key points
- **Varargs** (Java 5+) let a method take **zero or more** arguments of one type: `static int sum(int... nums)`.
- Before Java 5 you had to write many overloads (`sum(a,b)`, `sum(a,b,c)`, ...) or make callers build an array by hand.
- Inside the method the varargs parameter **is an array** (`int[]`) — use `nums.length`, `nums[i]`, for-each.
- The compiler builds the array for you at the call site:
  - `sum(1, 2, 3)` → `new int[]{1, 2, 3}`
  - `sum()` → an **empty** array (length 0, not `null`)
  - `sum(existingArray)` → the array is passed as-is
- **Rules:**
  - Only **one** varargs parameter per method.
  - It must be the **last** parameter: `log(String level, Object... parts)` ✅, `log(Object... parts, String level)` ❌.
  - `m(int... a)` and `m(int[] a)` have the **same signature** → can't both exist in one class.
- **Ambiguity:** overloads like `show(int... a)` and `show(String... s)` compile fine, but the call `show()` matches both → compile error `reference to show is ambiguous`.
- **Overload priority** (my addition): the compiler tries (1) exact/widening match, (2) boxing/unboxing, and only then (3) varargs. So `f(int a, int b)` wins over `f(int... a)` for `f(1, 2)`.
- **Passing `null`** (my addition): `sum((int[]) null)` gives the method a `null` array → `NullPointerException` on `.length`. With `Object...`, a bare `null` is passed as a null array (compiler warning about "inexact argument type"); cast to `(Object) null` to pass one null element.
- **`Object...` + an array** (my addition): passing a `String[]` to `Object...` passes it as the whole array (spread), not as one element — and javac warns `non-varargs call of varargs method with inexact argument type`. Cast to `(Object[])` to spread it silently, or to `(Object)` to pass it as a single element.
- **Generic varargs** (my addition): `<T> List<T> listOf(T... items)` creates a generic array → "possible heap pollution" warning. Mark safe methods `@SafeVarargs` (allowed on static, final, private methods and constructors). JDK examples: `List.of`, `Arrays.asList`.
- **Real-world uses:** `String.format`/`printf`, `Arrays.asList`, `List.of`, `Math`-like helpers (sum/min/max), logging.
- **Cost** (my addition): every call allocates a new array — fine normally, but hot paths in the JDK (`List.of`) add fixed-arity overloads for 0–10 elements to avoid that.
- Need **at least one** value? Use `max(int first, int... rest)` so `max()` is a compile error instead of a runtime check (my addition).

## Example
```java
import java.util.Arrays;
import java.util.List;

public class Main {

    static int sum(int... nums) {                 // nums is an int[]
        int total = 0;
        for (int n : nums) total += n;
        return total;
    }

    // regular parameter first, varargs last
    static String join(String separator, String... words) {
        return words.length + " word(s): " + String.join(separator, words);
    }

    // "at least one" enforced by the compiler
    static int max(int first, int... rest) {
        int best = first;
        for (int n : rest) best = Math.max(best, n);
        return best;
    }

    // overload priority: fixed arity beats varargs
    static String pick(int a, int b) { return "fixed (int, int)"; }
    static String pick(int... a)     { return "varargs, length " + a.length; }

    static int count(Object... items) { return items.length; }

    @SafeVarargs
    static <T> List<T> listOf(T... items) {      // generic varargs
        return List.of(items);
    }

    public static void main(String[] args) {
        System.out.println(sum());                       // 0
        System.out.println(sum(5));                      // 5
        System.out.println(sum(1, 2, 3, 4));             // 10
        int[] marks = {70, 85, 90};
        System.out.println(sum(marks));                  // 245 (array passed directly)

        System.out.println(join(", ", "Asha", "Ravi"));  // 2 word(s): Asha, Ravi
        System.out.println(join("-"));                   // 0 word(s): 

        System.out.println(max(4, 9, 2));                // 9
        System.out.println(max(7));                      // 7

        System.out.println(pick(1, 2));                  // fixed (int, int)
        System.out.println(pick(1, 2, 3));               // varargs, length 3
        System.out.println(pick());                      // varargs, length 0

        String[] names = {"Asha", "Ravi", "Meera"};
        System.out.println(count((Object[]) names));     // 3 (array spread into Object...)
        System.out.println(count((Object) names));       // 1 (array as a single element)
        System.out.println(count(1, "two", 3.0));        // 3

        System.out.println(listOf("x", "y"));            // [x, y]
        System.out.printf("%s is %d%n", "Ravi", 30);     // Ravi is 30  (printf is varargs)
        System.out.println(Arrays.asList(3, 1, 2));      // [3, 1, 2]

        // ❌ static void bad(int... a, String s) {}
        //    error: varargs parameter must be the last parameter
        // ❌ static void bad(int... a, String... b) {}
        //    error: varargs parameter must be the last parameter
        // ❌ static void m(int... a) {}  together with  static void m(int[] a) {}
        //    error: cannot declare both m(int[]) and m(int...) in Main
        // ❌ with show(int... a) and show(String... s): show();
        //    error: reference to show is ambiguous
        // ❌ max();
        //    error: method max in class Main cannot be applied to given types;
    }
}
```

## Common mistakes / gotchas
- Assuming an empty call gives `null` — it gives an empty array.
- Overloading varargs methods with different element types and then calling with no args → ambiguity error.
- Passing an array to `Object...` when you meant it as one element (or vice versa).
- Mutating the varargs array inside the method mutates the caller's array if they passed one directly.
- Validating "at least one argument" at runtime when a `first, rest...` signature would catch it at compile time.
- Ignoring "heap pollution" warnings on generic varargs — only suppress with `@SafeVarargs` when the method doesn't store or expose the array.

## My doubts / to revisit
- [ ] Exactly why is a generic varargs array unsafe? Build a heap-pollution example.
- [ ] How does `main(String... args)` interact with the launcher — identical to `String[]`?
- [ ] Measure the allocation cost of varargs in a tight loop (JMH).
