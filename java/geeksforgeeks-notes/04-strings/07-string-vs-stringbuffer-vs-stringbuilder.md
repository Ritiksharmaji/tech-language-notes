# String vs StringBuffer vs StringBuilder in Java

**Source:** https://www.geeksforgeeks.org/java/string-vs-stringbuilder-vs-stringbuffer-in-java/
**Date studied:** 2026-12-08

## Key points
- All three hold a sequence of characters and implement `CharSequence`. They differ in **mutability**, **thread safety** and **speed**.

| | `String` | `StringBuilder` | `StringBuffer` |
|---|---|---|---|
| Mutable? | ❌ immutable — every change makes a new object | ✅ edits in place | ✅ edits in place |
| Thread-safe? | ✅ (because immutable) | ❌ | ✅ methods are `synchronized` |
| Speed for many edits | slowest (copies each time) | fastest | a bit slower than StringBuilder (locking) |
| Since | 1.0 | 5 | 1.0 |
| Literal syntax | `"text"` | ❌ | ❌ |
| String pool | ✅ literals pooled | ❌ | ❌ |
| `equals` by content | ✅ | ❌ (identity) | ❌ (identity) |
| Use as `HashMap` key | ✅ | ❌ | ❌ |
| Typical use | fixed values, keys, messages, return types | building/editing text in one thread | text shared and edited by several threads (rare) |

- **String**: methods like `concat`, `replace`, `substring` return new Strings; the original stays. Great for values you pass around.
- **StringBuilder**: `append`, `insert`, `delete`, `reverse` change the same object. Default choice for building text.
- **StringBuffer**: same API, but synchronized. Each **single** call is atomic; a **sequence** of calls still needs external `synchronized`.
- Both mutable classes have a **capacity** and occasionally copy into a bigger internal array as they grow.
- **Decision guide:**
  1. Text doesn't change after creation → `String`.
  2. Text is built up step by step in one thread (loops!) → `StringBuilder`.
  3. One buffer really is shared by several threads → `StringBuffer` (or better: build per thread and combine).
- **Conversions** (my addition — the article doesn't cover them):

| From → To | How |
|---|---|
| `String` → `StringBuilder` | `new StringBuilder(str)` |
| `String` → `StringBuffer` | `new StringBuffer(str)` |
| builder/buffer → `String` | `.toString()` (or `String.valueOf(sb)`) |
| `StringBuilder` ↔ `StringBuffer` | via a constructor: `new StringBuffer(sb)` (both accept any `CharSequence`) |

- **API design tip** (my addition): accept `CharSequence` parameters when you only read text, so callers can pass any of the three; return `String` from public methods so callers get an immutable value.
- **Single-line `+` is fine** (my addition): `"Hi " + name` is compiled efficiently; the cost appears with `+=` in loops.
- **Benchmarks** (my addition): the "StringBuffer is much slower" claim is mostly historical — modern JITs can elide uncontended locks, so the gap is small. The `String` `+=` loop is the one that's dramatically slower.

## Example
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1. mutability
        String s = "Asha";
        String s2 = s.concat(" Rao");
        System.out.println(s + " | " + s2);                 // Asha | Asha Rao

        StringBuilder sb = new StringBuilder("Asha");
        StringBuilder sbSame = sb.append(" Rao");
        System.out.println(sb + " | " + (sb == sbSame));    // Asha Rao | true

        StringBuffer buf = new StringBuffer("Asha");
        buf.append(" Rao");
        System.out.println(buf);                            // Asha Rao

        // 2. equals behaviour
        System.out.println("x".equals("x"));                               // true
        System.out.println(new StringBuilder("x").equals(new StringBuilder("x"))); // false
        System.out.println(new StringBuffer("x").equals(new StringBuffer("x")));   // false

        // 3. conversions
        StringBuilder fromString = new StringBuilder("text");
        StringBuffer fromBuilder = new StringBuffer(fromString);
        String back = fromBuilder.reverse().toString();
        System.out.println(back);                           // txet

        // 4. one method accepting all three via CharSequence
        System.out.println(countUpper("HeLLo"));                      // 3
        System.out.println(countUpper(new StringBuilder("JaVa")));    // 2
        System.out.println(countUpper(new StringBuffer("OK")));       // 2

        // 5. rough timing: building a 20,000-char text
        int n = 20_000;
        long t0 = System.nanoTime();
        String slow = "";
        for (int i = 0; i < n; i++) slow += "x";
        long t1 = System.nanoTime();
        StringBuilder fast = new StringBuilder();
        for (int i = 0; i < n; i++) fast.append("x");
        long t2 = System.nanoTime();
        StringBuffer safe = new StringBuffer();
        for (int i = 0; i < n; i++) safe.append("x");
        long t3 = System.nanoTime();
        System.out.println(slow.length() + " " + fast.length() + " " + safe.length()); // 20000 20000 20000
        // timings vary by machine, so only the comparison is printed:
        System.out.println("String += slower than StringBuilder: " + ((t1 - t0) > (t2 - t1)));
        // String += slower than StringBuilder: true
        System.out.printf("String %d ms, Builder %d ms, Buffer %d ms%n",
                (t1 - t0) / 1_000_000, (t2 - t1) / 1_000_000, (t3 - t2) / 1_000_000);
        // e.g. String 45 ms, Builder 0 ms, Buffer 1 ms  (varies)

        // 6. thread safety: two threads appending to the same StringBuffer
        StringBuffer shared = new StringBuffer();
        Runnable task = () -> { for (int i = 0; i < 5000; i++) shared.append('#'); };
        Thread a = new Thread(task), b = new Thread(task);
        a.start(); b.start();
        a.join(); b.join();
        System.out.println(shared.length());                // 10000
        // with a shared StringBuilder the length could be < 10000 or an exception could be thrown

        // ❌ StringBuilder x = "literal";
        //    error: incompatible types: String cannot be converted to StringBuilder
    }

    static int countUpper(CharSequence cs) {
        int count = 0;
        for (int i = 0; i < cs.length(); i++) if (Character.isUpperCase(cs.charAt(i))) count++;
        return count;
    }
}
```

## Common mistakes / gotchas
- Using `String +=` in loops over large data.
- Picking `StringBuffer` by default "for safety" in single-threaded code.
- Comparing builders/buffers with `equals`.
- Returning a `StringBuilder` from an API — callers can mutate it; return `toString()` instead.
- Believing `StringBuffer` makes multi-step logic thread-safe.

## My doubts / to revisit
- [ ] Redo the timing comparison properly with JMH (warm-up, dead-code elimination).
- [ ] Does escape analysis remove `StringBuffer` locking entirely for local buffers?
- [ ] How do the three behave with very large text (> 1 GB) — max capacity limits?
