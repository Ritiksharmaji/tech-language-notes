# StringBuffer Class in Java

**Source:** https://www.geeksforgeeks.org/java/stringbuffer-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `StringBuffer` is a **mutable** sequence of characters in `java.lang`. Methods change the **same object** instead of creating new Strings.
- Its public methods are **`synchronized`** → safe to call from several threads on the same object. That locking costs a little time even when only one thread uses it.
- Exists since **Java 1.0**. Java 5 added `StringBuilder` with the same API minus synchronization — **prefer `StringBuilder`** unless the buffer is really shared between threads.
- **Hierarchy:** `public final class StringBuffer extends AbstractStringBuilder implements Serializable, CharSequence, Comparable<StringBuffer>` (`Comparable` since Java 11). `Appendable` comes via the parent.
- **Constructors and starting capacity:**

| Constructor | Initial capacity |
|---|---|
| `StringBuffer()` | 16 |
| `StringBuffer(int capacity)` | the given number |
| `StringBuffer(String s)` | `s.length() + 16` |
| `StringBuffer(CharSequence cs)` | `cs.length() + 16` |

- **length vs capacity:** `length()` = characters actually stored; `capacity()` = room available before it has to grow.
- **Growth rule** (my addition, the article skips it): when full, new capacity = `(old * 2) + 2`, or the needed size if that's still too small. E.g. 16 → 34 → 70.
- **Methods:**

| Changing | Reading | Capacity |
|---|---|---|
| `append(x)` (any type, returns `this`) | `length()` | `capacity()` |
| `insert(index, x)` | `charAt(i)` | `ensureCapacity(min)` |
| `replace(start, end, str)` | `indexOf`, `lastIndexOf` | `trimToSize()` |
| `delete(start, end)` | `substring`, `subSequence` | `setLength(n)` (cuts or pads with `\0`) |
| `deleteCharAt(i)` | `getChars(...)` | |
| `reverse()` | `toString()` | |
| `setCharAt(i, c)`, `appendCodePoint(cp)` | | |

- Ranges are `[start, end)`.
- Methods return `this` → **chaining**: `sb.append("a").append(1).reverse()`.
- **Thread-safety caveat:** each single call is atomic, but a **sequence** (`if (sb.length() > 0) sb.deleteCharAt(0);`) is not — wrap it in `synchronized (sb) { ... }`.
- **`equals` is not overridden** (my addition): two buffers with the same text are not `equals`. Compare `sb1.toString().equals(sb2.toString())`, `sb1.compareTo(sb2) == 0` (Java 11+), or `"text".contentEquals(sb)`.
- Not a `String`: you can't pass it where a `String` is required without `toString()`; but you can where a `CharSequence` is (my addition).
- In practice (my addition): `StringBuffer` is mostly seen in legacy code and some old APIs (`Matcher.appendReplacement` took only `StringBuffer` until Java 9 added `StringBuilder` overloads). For real multi-threaded text building, collecting per-thread results and joining is usually better than sharing one buffer.

## Example
```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        // capacity rules
        StringBuffer empty = new StringBuffer();
        System.out.println(empty.capacity());               // 16
        StringBuffer named = new StringBuffer("Asha");
        System.out.println(named.length() + " " + named.capacity()); // 4 20
        System.out.println(new StringBuffer(50).capacity()); // 50

        // growth: 16 → 34
        empty.append("12345678901234567");                   // 17 chars > 16
        System.out.println(empty.capacity());               // 34

        // editing in place (same object every time)
        StringBuffer sb = new StringBuffer("Hello");
        StringBuffer same = sb.append(" World");
        System.out.println(sb == same);                      // true
        sb.insert(5, ",");
        System.out.println(sb);                              // Hello, World
        sb.replace(7, 12, "Ravi");
        System.out.println(sb);                              // Hello, Ravi
        sb.delete(0, 7);
        System.out.println(sb);                              // Ravi
        sb.deleteCharAt(3).append("ndra");
        System.out.println(sb);                              // Ravndra
        sb.setCharAt(3, 'i');
        System.out.println(sb);                              // Ravidra
        System.out.println(sb.reverse());                    // ardivaR
        sb.setLength(3);
        System.out.println(sb + " " + sb.length());          // ard 3

        // appending different types
        StringBuffer mix = new StringBuffer();
        mix.append(42).append(' ').append(3.5).append(' ').append(true);
        System.out.println(mix);                             // 42 3.5 true
        System.out.println(mix.indexOf("3.5"));              // 3

        // equals is NOT content-based
        StringBuffer x = new StringBuffer("hi");
        StringBuffer y = new StringBuffer("hi");
        System.out.println(x.equals(y));                     // false
        System.out.println(x.compareTo(y) == 0);             // true  (Java 11+)
        System.out.println("hi".contentEquals(x));           // true

        // thread safety: 4 threads × 1000 appends on one shared buffer
        StringBuffer shared = new StringBuffer();
        Thread[] workers = new Thread[4];
        for (int t = 0; t < workers.length; t++) {
            workers[t] = new Thread(() -> {
                for (int i = 0; i < 1000; i++) shared.append('x');
            });
            workers[t].start();
        }
        for (Thread w : workers) w.join();
        System.out.println(shared.length());                 // 4000 (always, because append is synchronized)

        // trimToSize
        StringBuffer big = new StringBuffer(100).append("tiny");
        big.trimToSize();
        System.out.println(big.capacity());                  // 4

        // ❌ String s = new StringBuffer("a");
        //    error: incompatible types: StringBuffer cannot be converted to String
        // ❌ StringBuffer b = "text";
        //    error: incompatible types: String cannot be converted to StringBuffer
    }
}
```

## Common mistakes / gotchas
- Using `StringBuffer` in single-threaded code "to be safe" — `StringBuilder` is the default choice.
- Thinking a check-then-act sequence is thread-safe just because each method is.
- `sb.equals(other)` to compare content.
- `StringBuffer sb = "x";` — no literal syntax; use the constructor.
- Off-by-one with `delete(start, end)` / `replace` — `end` is exclusive.
- `new StringBuffer('a')` — the char is widened to `int` 97 and treated as **capacity**, giving an empty buffer (my addition).

## My doubts / to revisit
- [ ] Does the JIT remove StringBuffer locks when the object never escapes (lock elision)?
- [ ] Is `trimToSize()` ever worth calling in practice?
- [ ] Any modern JDK API that still requires `StringBuffer`?
