# Data Types in Java

**Source:** https://www.geeksforgeeks.org/java/java-data-types/
**Date studied:** 2026-12-08

## Key points
- A data type decides **what values** a variable can hold and **what operations** are allowed. Java is **statically typed**: the type is checked at compile time, so `int x = "hi";` never compiles.
- Two families: **primitive** (8 built-in value types) and **reference / non-primitive** (everything else: `String`, arrays, classes, interfaces, enums, records).

### The 8 primitives

| Type | Size | Range (my addition: the article omits ranges) | Default (fields) | Literal example |
|---|---|---|---|---|
| `byte` | 8-bit signed | −128 … 127 | `0` | `(byte) 10` |
| `short` | 16-bit signed | −32,768 … 32,767 | `0` | `(short) 2000` |
| `int` | 32-bit signed | about ±2.1 billion (−2³¹ … 2³¹−1) | `0` | `100_000`, `0x1F`, `0b1010` |
| `long` | 64-bit signed | about ±9.2 × 10¹⁸ | `0L` | `7_800_000_000L` |
| `float` | 32-bit IEEE 754 | ~6–7 significant digits | `0.0f` | `3.14f` |
| `double` | 64-bit IEEE 754 | ~15–16 significant digits | `0.0` | `3.14159`, `1e-3` |
| `char` | 16-bit unsigned UTF-16 code unit | `'\u0000'` … `'￿'` (0 … 65,535) | `'\u0000'` | `'A'`, `'₹'` |
| `boolean` | not specified (JVM-dependent) | `true` / `false` | `false` | `true` |

- Defaults apply to **fields and array elements** only; local variables have no default.
- Integer literals are `int` by default → `long` needs `L`; decimal literals are `double` by default → `float` needs `f`.
- Underscores in numeric literals for readability (Java 7+): `1_000_000`.
- `char` is a number under the hood: `'A' + 1` is `66`. Emojis and some scripts need **two** chars (a surrogate pair) — a `char` is a UTF-16 *code unit*, not a full character (my addition).
- **`boolean` is not a number** in Java: `if (1)` doesn't compile.

### Reference types
- **String** — immutable sequence of chars; literals are pooled.
- **Arrays** — fixed size, one element type: `int[] marks = {90, 75};`
- **Classes / records / enums** — user-defined or from the JDK.
- **Interfaces** — a type that classes implement; a variable of interface type can point to any implementing object.
- A reference variable holds a pointer to an object on the heap, or `null`.

| | Primitive | Reference |
|---|---|---|
| Holds | the value itself | a reference to an object |
| Can be `null` | ❌ | ✅ |
| Methods | ❌ (use wrapper/`Math`) | ✅ |
| Default (field) | `0` / `false` / `'\u0000'` | `null` |
| `==` compares | values | identity (same object?) |
| Usable in generics `List<…>` | ❌ (use wrappers) | ✅ |
| Defined by | language (fixed 8) | JDK or you |

### Type conversion (my addition — key for the next topics)
- **Widening** (automatic, safe): `byte → short → int → long → float → double`, and `char → int`. Note `long → float` can lose precision even though it's "widening".
- **Narrowing** needs a **cast** and may lose data: `(int) 3.99` → `3` (truncates), `(byte) 200` → `-56` (wraps).
- **Integer overflow is silent**: `Integer.MAX_VALUE + 1` → `-2147483648`. Use `Math.addExact` to get an exception instead.
- **Promotion in expressions**: `byte`/`short`/`char` are promoted to `int` before arithmetic → `byte c = a + b;` fails, but `a += b` compiles (compound assignment casts implicitly).
- Floating point is binary: `0.1 + 0.2` is `0.30000000000000004`. Use `BigDecimal` for money.
- Integer division by zero throws `ArithmeticException`; floating division by zero gives `Infinity` / `NaN`.

## Example
```java
import java.math.BigDecimal;

public class Main {
    public static void main(String[] args) {
        byte b = 100;
        short s = 20_000;
        int i = 1_500_000;
        long population = 1_400_000_000_000L;
        float f = 3.14f;
        double d = 2.718281828;
        char rupee = '₹';
        boolean ok = true;
        System.out.println(b + " " + s + " " + i);          // 100 20000 1500000
        System.out.println(population);                     // 1400000000000
        System.out.println(f + " " + d);                    // 3.14 2.718281828
        System.out.println((int) rupee + " " + ok);         // 8377 true

        // ranges come from the wrapper classes
        System.out.println(Byte.MIN_VALUE + ".." + Byte.MAX_VALUE);   // -128..127
        System.out.println(Integer.MAX_VALUE);              // 2147483647

        // char is numeric
        char letter = 'A';
        System.out.println(letter + 1);                     // 66
        System.out.println((char) (letter + 1));            // B

        // widening is automatic, narrowing needs a cast
        long wide = i;
        double wider = wide;
        System.out.println(wider);                          // 1500000.0
        System.out.println((int) 3.99);                     // 3
        System.out.println((byte) 200);                     // -56

        // silent overflow vs exact arithmetic
        System.out.println(Integer.MAX_VALUE + 1);          // -2147483648
        try {
            Math.addExact(Integer.MAX_VALUE, 1);
        } catch (ArithmeticException e) {
            System.out.println("caught: " + e.getMessage()); // caught: integer overflow
        }

        // byte arithmetic promotes to int
        byte x = 10, y = 20;
        // byte z = x + y;   // ❌ error: incompatible types: possible lossy conversion from int to byte
        x += y;               // compiles: compound assignment casts back to byte
        System.out.println(x);                              // 30

        // floating point surprises
        System.out.println(0.1 + 0.2);                      // 0.30000000000000004
        System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2"))); // 0.3
        System.out.println(5.0 / 0);                        // Infinity
        System.out.println(7 / 2 + " " + 7 / 2.0);          // 3 3.5

        // reference types
        String name = "Asha";
        int[] marks = {90, 75, 60};
        Greeter g = new FriendlyGreeter();                  // interface type, class object
        System.out.println(name.length() + " " + marks.length); // 4 3
        System.out.println(g.greet(name));                  // Hello, Asha!
        String nothing = null;                              // only references can be null
        System.out.println(nothing);                        // null
        // int n = null;     // ❌ error: incompatible types: <null> cannot be converted to int
    }
}

interface Greeter {
    String greet(String who);
}

class FriendlyGreeter implements Greeter {
    public String greet(String who) {
        return "Hello, " + who + "!";
    }
}
```

## Common mistakes / gotchas
- `long big = 3000000000;` → `error: integer number too large` — add `L`.
- `float f = 3.14;` → `error: incompatible types: possible lossy conversion from double to float` — add `f`.
- Use uppercase `L`, not `l` (`10l` looks like `101`).
- `int` overflow is silent; computing `int millis = days * 24 * 60 * 60 * 1000` overflows past ~24 days. Use `long` and make the first operand long.
- Comparing doubles with `==` after arithmetic — compare with a tolerance, or use `BigDecimal`.
- `new BigDecimal(0.1)` (double constructor) gives `0.1000000000000000055...` — use the `String` constructor or `BigDecimal.valueOf`.
- `char` + `char` is an `int`: `'a' + 'b'` prints `195`, not `ab`.

## My doubts / to revisit
- [ ] How does the JVM actually store a `boolean` (1 byte in arrays? int on the stack?).
- [ ] Project Valhalla "value classes" — will they blur primitive vs reference?
- [ ] Practice `Character.toChars` / `codePointAt` with emojis.
