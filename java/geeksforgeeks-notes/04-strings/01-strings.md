# Strings in Java

**Source:** https://www.geeksforgeeks.org/java/strings-in-java/
**Date studied:** 2026-12-08

## Key points
- A `String` is an **object** holding a sequence of characters. Class `java.lang.String` — no import needed. It is **not** a primitive, even though literals make it feel like one.
- **Immutable:** once created, a String's contents never change. Methods like `concat`, `toUpperCase`, `replace` return a **new** String; the original stays the same. To "keep" the change, reassign: `s = s.toUpperCase();`.
- **Why immutable** (my addition): safe to share between threads, safe as `HashMap` keys (hash can be cached), safe for security-sensitive values (file paths, class names), and it makes the string pool possible.
- **Two ways to create:**

| | `String a = "Asha";` (literal) | `String b = new String("Asha");` |
|---|---|---|
| Where | **String pool** (special area in the heap) | a new object on the heap every time |
| Reuse | same literal → **same object** | always a different object |
| `a == "Asha"` | `true` | `false` |
| Recommended? | ✅ yes | ❌ almost never needed |

- `s.intern()` returns the pooled copy of a string (my addition).
- **Comparing:** `==` checks if two references point to the **same object**; `equals()` checks the **characters**. Always use `equals` for text → [.equals() vs ==](02-equals-vs-double-equals.md).
- **Internals:** Strings model text as **UTF-16** code units (`char`). Since **Java 9 (Compact Strings)** they're stored as a `byte[]` + a coder flag: 1 byte per char when all chars are Latin-1, otherwise 2 bytes — saves memory for mostly-ASCII text.
- **Concatenation with `+`**: `"Age: " + 30` → `"Age: 30"`. Evaluated left to right: `1 + 2 + "x"` → `"3x"`, but `"x" + 1 + 2` → `"x12"` (my addition). Compile-time constants (`"a" + "b"`) are joined by the compiler and pooled.
- In a loop, repeated `+=` creates a new String each time → use `StringBuilder` (my addition).
- **Related types:**
  - `CharSequence` — interface implemented by `String`, `StringBuilder`, `StringBuffer`; lets methods accept any of them.
  - `StringBuilder` — mutable, not synchronized, fast → [StringBuilder](06-stringbuilder.md).
  - `StringBuffer` — mutable, synchronized → [StringBuffer](05-stringbuffer.md).
- **Modern additions** (my addition):
  - **Text blocks** (Java 15): `"""` multi-line strings, no `\n` escaping needed.
  - `isBlank`, `strip`, `lines`, `repeat` (Java 11); `formatted` (Java 15).
  - `switch` on strings (Java 7) and switch **expressions** (Java 14).
- `null` vs `""` (my addition): `""` is a real empty String (length 0); `null` is no object at all — calling a method on it → `NullPointerException`.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // literal vs new
        String a = "Asha";
        String b = "Asha";
        String c = new String("Asha");
        System.out.println(a == b);              // true  (same pooled object)
        System.out.println(a == c);              // false (different objects)
        System.out.println(a.equals(c));         // true  (same characters)
        System.out.println(a == c.intern());     // true

        // immutability
        String city = "pune";
        city.toUpperCase();                      // result thrown away
        System.out.println(city);                // pune
        city = city.toUpperCase();               // reassign to keep it
        System.out.println(city);                // PUNE

        String greeting = "Hello";
        String more = greeting.concat(", Ravi");
        System.out.println(greeting + " | " + more);   // Hello | Hello, Ravi

        // + concatenation order
        System.out.println(1 + 2 + "x");         // 3x
        System.out.println("x" + 1 + 2);         // x12

        // a String is a sequence of chars
        String word = "Java";
        System.out.println(word.length() + " " + word.charAt(0));   // 4 J
        for (char ch : word.toCharArray()) System.out.print(ch + "-");   // J-a-v-a-
        System.out.println();

        // CharSequence accepts String and StringBuilder
        System.out.println(countVowels("Meera"));                  // 3
        System.out.println(countVowels(new StringBuilder("Om")));  // 1

        // text block (Java 15+)
        String json = """
            {"name": "Asha", "age": 21}
            """;
        System.out.print(json);                  // {"name": "Asha", "age": 21}

        // switch expression on a String (Java 14+)
        String day = "SAT";
        String type = switch (day) {
            case "SAT", "SUN" -> "weekend";
            default -> "weekday";
        };
        System.out.println(type);                // weekend

        // empty vs null
        String empty = "";
        String nothing = null;
        System.out.println(empty.isEmpty());     // true
        System.out.println(nothing == null);     // true
        // nothing.length();  → NullPointerException at run time
        // ❌ String s = 'Asha';
        //    error: unclosed character literal
    }

    static int countVowels(CharSequence text) {
        int n = 0;
        for (int i = 0; i < text.length(); i++) {
            if ("aeiouAEIOU".indexOf(text.charAt(i)) >= 0) n++;
        }
        return n;
    }
}
```

## Common mistakes / gotchas
- Comparing strings with `==`.
- Calling `s.trim()` / `s.replace(...)` and not using the result.
- `+=` in a big loop → O(n²) copying.
- Single quotes are for `char`, double quotes for `String`.
- `"x" + 1 + 2` surprises: concatenation starts once a String appears.
- `length()` counts UTF-16 units, so an emoji counts as 2 (`"😀".length() == 2`).

## My doubts / to revisit
- [ ] Is the string pool garbage-collected? Where does it live since Java 7/8?
- [ ] How does `invokedynamic` string concatenation (Java 9, JEP 280) work?
- [ ] String templates — were they dropped from Java? What replaced them?
