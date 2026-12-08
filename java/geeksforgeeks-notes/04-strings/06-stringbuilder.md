# StringBuilder Class in Java

**Source:** https://www.geeksforgeeks.org/java/stringbuilder-class-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `StringBuilder` (Java 5+, `java.lang`) is a **mutable** character sequence — edits happen **in place** instead of creating a new String each time.
- **Not synchronized** → faster than `StringBuffer`, but must not be shared between threads without your own locking. It's the **default choice** for building text in a loop or method.
- **Hierarchy:** `public final class StringBuilder extends AbstractStringBuilder implements Serializable, CharSequence, Comparable<StringBuilder>` (`Comparable` since Java 11). Same API as `StringBuffer`.
- **Constructors:**

| Constructor | Initial capacity |
|---|---|
| `StringBuilder()` | 16 |
| `StringBuilder(int capacity)` | given value |
| `StringBuilder(String s)` | `s.length() + 16` |
| `StringBuilder(CharSequence cs)` | `cs.length() + 16` |

- Grows automatically (≈ `old * 2 + 2`) when full. If you know the rough final size, pass it to the constructor to avoid repeated copying.
- **Core methods:** `append`, `insert`, `replace`, `delete`, `deleteCharAt`, `reverse`, `setCharAt`, `setLength`, `length`, `capacity`, `ensureCapacity`, `charAt`, `indexOf`, `lastIndexOf`, `substring`, `toString`. Ranges are `[start, end)`. Mutators return `this` → chainable.
- **Advantages:** fewer temporary objects when concatenating repeatedly; in-place edits; control over initial capacity.
- **Limitations:** not thread-safe; a huge initial capacity wastes memory.
- **When `+` is fine** (my addition): a single expression like `"Hi " + name + "!"` is already optimised by the compiler (since Java 9 via `invokedynamic`/`StringConcatFactory`, before that via a hidden `StringBuilder`). The problem is **`+=` inside a loop**, which creates a new String on every iteration → O(n²) copying.
- **Alternatives** (my addition): `String.join`, `Collectors.joining(", ", "[", "]")`, and `StringJoiner` handle separators for you — no "remove the last comma" hacks.
- **`equals`/`hashCode` not overridden** (my addition): compare with `sb.toString().equals(...)`, `"x".contentEquals(sb)` or `sb.compareTo(other) == 0` (11+). Don't use a StringBuilder as a `HashMap` key.
- **Unicode** (my addition): `reverse()` correctly keeps surrogate pairs (emoji) together; manual char-by-char reversing does not.
- `sb.chars()` gives an `IntStream`, and since it's a `CharSequence`, regex `Matcher` can work on it directly (my addition).
- `isEmpty()` was added to `StringBuilder`/`StringBuffer` in **Java 15** (via `CharSequence`) (my addition).

## Example
```java
import java.util.List;
import java.util.StringJoiner;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        // constructors / capacity
        StringBuilder sb = new StringBuilder("Java");
        System.out.println(sb.length() + " " + sb.capacity());   // 4 20

        // chained edits on one object
        sb.append(" is").append(' ').append(17).append("!");
        System.out.println(sb);                                  // Java is 17!
        sb.insert(0, "Modern ");
        System.out.println(sb);                                  // Modern Java is 17!
        sb.replace(15, 17, "21");
        System.out.println(sb);                                  // Modern Java is 21!
        sb.delete(0, 7).deleteCharAt(sb.length() - 1);
        System.out.println(sb);                                  // Java is 21
        sb.setCharAt(0, 'j');
        System.out.println(sb + " | index of 'is': " + sb.indexOf("is")); // java is 21 | index of 'is': 5

        // palindrome check with reverse()
        System.out.println(isPalindrome("Malayalam"));           // true
        System.out.println(isPalindrome("Asha"));                // false

        // building in a loop: StringBuilder instead of +=
        StringBuilder row = new StringBuilder(32);
        for (int i = 1; i <= 5; i++) {
            if (row.length() > 0) row.append(", ");
            row.append(i * i);
        }
        System.out.println(row);                                 // 1, 4, 9, 16, 25

        // separators without manual comma handling
        List<String> names = List.of("Asha", "Ravi", "Meera");
        StringJoiner joiner = new StringJoiner(", ", "[", "]");
        names.forEach(joiner::add);
        System.out.println(joiner);                              // [Asha, Ravi, Meera]
        System.out.println(names.stream().collect(Collectors.joining(" & "))); // Asha & Ravi & Meera

        // setLength to truncate / clear for reuse
        StringBuilder buf = new StringBuilder("temporary");
        buf.setLength(4);
        System.out.println(buf);                                 // temp
        buf.setLength(0);
        System.out.println(buf.isEmpty());                       // true (Java 15+)

        // reverse keeps emoji intact
        StringBuilder e = new StringBuilder("ab😀");   // "ab😀"
        System.out.println(e.reverse().codePointAt(0) == 0x1F600); // true

        // content comparison
        StringBuilder p = new StringBuilder("ok");
        StringBuilder q = new StringBuilder("ok");
        System.out.println(p.equals(q) + " " + (p.compareTo(q) == 0)); // false true

        // ❌ StringBuilder s = "text";
        //    error: incompatible types: String cannot be converted to StringBuilder
        // ❌ String t = sb;
        //    error: incompatible types: StringBuilder cannot be converted to String
    }

    static boolean isPalindrome(String word) {
        String lower = word.toLowerCase();
        return new StringBuilder(lower).reverse().toString().equals(lower);
    }
}
```

## Common mistakes / gotchas
- Sharing one `StringBuilder` across threads → corrupted content or `ArrayIndexOutOfBoundsException` inside `append`.
- Comparing builders with `equals`.
- Forgetting `toString()` where a `String` is required.
- Using `sb.toString()` inside a loop unnecessarily — each call copies the content.
- Replacing *every* `+` with `StringBuilder` — single-expression concatenation is already efficient and more readable.
- `new StringBuilder('a')` → capacity 97, empty content (char widened to int).

## My doubts / to revisit
- [ ] Look at `StringConcatFactory` strategies — how does `+` compile on Java 17?
- [ ] Benchmark `+=` vs `StringBuilder` vs `Collectors.joining` for 10k items.
- [ ] Is it worth reusing one builder with `setLength(0)` vs creating a new one?
