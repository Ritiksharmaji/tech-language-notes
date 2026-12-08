# Operators in Java

**Source:** https://www.geeksforgeeks.org/java/operators-in-java/
**Date studied:** 2026-12-08

## Key points
- Operators act on **operands**: unary (1), binary (2), ternary (3).

### Arithmetic: `+ - * / %`
- Integer `/` **truncates toward zero**: `7 / 2` = `3`, `-7 / 2` = `-3`.
- `%` takes the sign of the **left** operand: `-7 % 3` = `-1` (use `Math.floorMod` for always-positive) — my addition.
- If either operand is `double`, the result is `double`: `7 / 2.0` = `3.5`.
- `+` with a `String` operand means **concatenation**, evaluated left to right: `1 + 2 + "x"` = `"3x"`, `"x" + 1 + 2` = `"x12"` (my addition).
- Int division by 0 → `ArithmeticException`; double → `Infinity`/`NaN`.

### Unary: `+ - ++ -- !` (and `~` bitwise)
- **Prefix** `++x`: increment, then use the new value. **Postfix** `x++`: use the old value, then increment.
- `x = x++;` leaves `x` unchanged — classic trick question.

### Assignment: `= += -= *= /= %= &= |= ^= <<= >>= >>>=`
- `=` is **right-associative**: `a = b = 5` sets both.
- Compound operators include an **implicit cast**: `byte b = 10; b += 5;` compiles, `b = b + 5;` doesn't.
- The article says the right side "must be declared or constant" — wrong/misleading: any expression of a compatible type works (method calls, calculations).

### Relational: `== != < > <= >=` → `boolean`
- `==` on **references** checks *same object*, not equal content → use `.equals()` for Strings/wrappers.
- Don't compare floating-point results with `==`; use a tolerance.

### Logical: `&& || !`
- `&&` / `||` **short-circuit**: right side not evaluated if the left already decides the result → `if (s != null && s.length() > 0)` is safe.
- `&` / `|` on booleans evaluate **both** sides (no short-circuit) — my addition.

### Ternary: `cond ? a : b`
- An *expression*, so it returns a value: `String r = marks >= 40 ? "pass" : "fail";`. Don't nest deeply.

### Bitwise and shift (on integers)
| Op | Meaning | `5` (`0101`) op `3` (`0011`) |
|---|---|---|
| `&` | AND | `1` |
| `\|` | OR | `7` |
| `^` | XOR | `6` |
| `~` | NOT (flip all bits) | `~5` = `-6` |
| `<<` | shift left (×2ⁿ, may overflow) | `5 << 1` = `10` |
| `>>` | signed shift right (keeps sign) | `-8 >> 1` = `-4` |
| `>>>` | unsigned shift right (fills 0) | `-8 >>> 28` = `15` |

- Shifting is not always equal to ×/÷ by powers of 2: `-7 >> 1` = `-4` but `-7 / 2` = `-3`.
- Shift distance is masked: for `int`, `1 << 32` = `1` (uses `32 & 31` = 0) — my addition.

### `instanceof`
- `obj instanceof Type` → `true` if obj is that type or a subtype; `null instanceof X` is always `false`.
- **Pattern matching** (Java 16+, my addition — the article shows the old style): `if (obj instanceof String s) { s.length(); }` tests and casts in one step.

### Precedence (my addition — the article only links elsewhere)
From highest to lowest (main ones):

| Level | Operators | Assoc. |
|---|---|---|
| postfix | `x++ x--` | — |
| unary | `++x --x + - ! ~ (cast)` | right |
| multiplicative | `* / %` | left |
| additive | `+ -` | left |
| shift | `<< >> >>>` | left |
| relational | `< > <= >= instanceof` | left |
| equality | `== !=` | left |
| bitwise | `&` then `^` then `\|` | left |
| logical | `&&` then `\|\|` | left |
| ternary | `? :` | right |
| assignment | `= += -= ...` | right |

- When unsure, add parentheses — clearer for the reader too.
- Operands are always evaluated **left to right** (my addition), even though precedence decides grouping.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // arithmetic
        int a = 17, b = 5;
        System.out.println(a / b + " " + a % b);          // 3 2
        System.out.println(-17 / 5 + " " + -17 % 5);      // -3 -2
        System.out.println(Math.floorMod(-17, 5));        // 3
        System.out.println(a / 2.0);                      // 8.5

        // string concatenation is left to right
        System.out.println(1 + 2 + "x" + 1 + 2);          // 3x12

        // prefix vs postfix
        int i = 5;
        int pre = ++i;      // i=6, pre=6
        int post = i++;     // post=6, i=7
        System.out.println(pre + " " + post + " " + i);  // 6 6 7
        int k = 3;
        k = k++;            // k stays 3
        System.out.println(k);                            // 3

        // compound assignment casts implicitly
        byte small = 10;
        small += 5;         // ok; small = small + 5 would not compile
        System.out.println(small);                        // 15
        int x, y;
        x = y = 4;          // right-associative
        System.out.println(x + y);                        // 8

        // relational and == on references
        String s1 = "Asha";
        String s2 = new String("Asha");
        System.out.println(s1 == s2);                     // false
        System.out.println(s1.equals(s2));                // true
        System.out.println(0.1 + 0.2 == 0.3);             // false

        // short-circuit
        String name = null;
        boolean safe = name != null && name.length() > 2; // right side skipped
        System.out.println(safe);                         // false
        int calls = 0;
        boolean both = (calls++ > 5) & (calls++ > 5);     // & evaluates both sides
        System.out.println(both + " calls=" + calls);     // false calls=2

        // ternary
        int marks = 72;
        String grade = marks >= 90 ? "A" : marks >= 60 ? "B" : "C";
        System.out.println(grade);                        // B

        // bitwise and shifts
        System.out.println((5 & 3) + " " + (5 | 3) + " " + (5 ^ 3) + " " + ~5); // 1 7 6 -6
        System.out.println((5 << 1) + " " + (-8 >> 1) + " " + (-8 >>> 28));      // 10 -4 15
        System.out.println((-7 >> 1) + " vs " + (-7 / 2));                        // -4 vs -3
        System.out.println(1 << 32);                                              // 1
        int flags = 0b0000;
        flags |= 0b0100;                          // set bit 2
        System.out.println((flags & 0b0100) != 0);                                // true

        // instanceof, old style vs pattern matching (Java 16+)
        Object o = "Ravi";
        if (o instanceof String) {
            String old = (String) o;
            System.out.println(old.length());                                     // 4
        }
        if (o instanceof String str && str.startsWith("R")) {
            System.out.println(str.toUpperCase());                                // RAVI
        }
        System.out.println(null instanceof Object);                               // false

        // precedence
        System.out.println(2 + 3 * 4 + " " + (2 + 3) * 4);                        // 14 20

        // ❌ if (marks = 72) {}   error: incompatible types: int cannot be converted to boolean
    }
}
```

## Common mistakes / gotchas
- `=` instead of `==` in a condition — Java catches it for ints, but `if (flag = true)` with a boolean compiles and is always true.
- `==` on Strings/wrappers compares identity.
- Expecting `5 / 2` to be `2.5` — make one operand a double: `5 / 2.0` or `(double) 5 / 2`.
- `"Total: " + a + b` concatenates both (`"Total: 35"` for 3 and 5) — use `"Total: " + (a + b)`.
- Mixing up `++i` and `i++` inside bigger expressions — keep increments on their own line.
- `%` with negatives gives negative results → wrong "is odd" check: `n % 2 == 1` fails for negative odd numbers; use `n % 2 != 0`.
- Using `&`/`|` instead of `&&`/`||` loses short-circuiting (and can NPE).
- `^` is XOR, not power — use `Math.pow`.

## My doubts / to revisit
- [ ] Practice bit tricks: check power of two (`n & (n-1)`), count bits (`Integer.bitCount`).
- [ ] When does `Math.floorDiv` vs `/` matter in real code (time buckets, pagination)?
- [ ] Look at pattern matching in `switch` (Java 21) as the next step after `instanceof` patterns.
