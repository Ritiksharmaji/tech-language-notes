# Wrapper Classes in Java

**Source:** https://www.geeksforgeeks.org/java/wrapper-classes-java/
**Date studied:** 2026-12-08

## Key points
- A **wrapper class** turns a primitive value into an **object**. All live in `java.lang` (no import), are **`final`** (can't extend) and **immutable** (the value inside never changes).

| Primitive | Wrapper | Primitive | Wrapper |
|---|---|---|---|
| `byte` | `Byte` | `float` | `Float` |
| `short` | `Short` | `double` | `Double` |
| `int` | **`Integer`** | `char` | **`Character`** |
| `long` | `Long` | `boolean` | `Boolean` |

- The six numeric wrappers extend `Number` (so `intValue()`, `doubleValue()`... on all of them) — my addition.
- **Why wrappers exist**:
  1. **Generics/collections** only accept objects: `List<Integer>`, not `List<int>`.
  2. **`null`** can mean "no value" (e.g. a nullable DB column).
  3. **Utility methods/constants**: parsing, conversion, `MAX_VALUE`, `Character.isDigit`...
  4. Passing to APIs that take `Object`.
- **Autoboxing** (Java 5+): primitive → wrapper automatically. `Integer n = 25;` really calls `Integer.valueOf(25)`.
- **Unboxing**: wrapper → primitive automatically. `int m = n;` really calls `n.intValue()`.
  - Happens in assignments, method arguments, arithmetic (`n + 1`), comparisons (`n > 3`), collections (`list.add(5)`).

### Common methods

| Method | Example | Result |
|---|---|---|
| `Integer.parseInt(String)` → primitive | `Integer.parseInt("42")` | `42` (int) |
| `Integer.valueOf(String/int)` → wrapper (cached) | `Integer.valueOf("42")` | `Integer 42` |
| `xxxValue()` | `n.doubleValue()` | `42.0` |
| `toString()` / `Integer.toString(int, radix)` | `Integer.toString(255, 16)` | `"ff"` |
| `compareTo` / `Integer.compare(a, b)` | `Integer.compare(3, 7)` | negative |
| `equals` | `n.equals(42)` | `true` |
| `Integer.min / max / sum` | `Integer.max(3, 9)` | `9` (handy as `Integer::sum`) |
| `Integer.toBinaryString / toHexString` (my addition) | `Integer.toBinaryString(5)` | `"101"` |
| `Character.isDigit / isLetter / toUpperCase` (my addition) | `Character.isDigit('7')` | `true` |
| `Boolean.parseBoolean` (my addition) | `Boolean.parseBoolean("YES")` | `false` (only "true", any case) |

- `parseInt` vs `valueOf`: `parseInt` returns `int`, `valueOf` returns `Integer`. Both throw `NumberFormatException` on bad input.

### Things the article skips (my additions)
- **Constructors are deprecated**: `new Integer(5)` is deprecated since Java 9 and *for removal* since 16 — always use `valueOf` / autoboxing.
- **Integer cache**: `Integer.valueOf` returns cached objects for **−128 to 127** (also `Byte`, `Short`, `Long`, `Character` ≤ 127, `Boolean.TRUE/FALSE`). That's why `==` "works" for small numbers and fails for big ones. **Always use `equals()`** — the article says this but not why.
- **Unboxing `null` → `NullPointerException`**, often hidden: `int count = map.get("missing");`.
- Mixed `==` between `Integer` and `int` unboxes → compares values (works, but can NPE).
- **Performance**: a `List<Integer>` of a million numbers is many times bigger than an `int[]`; boxing in tight loops is slow. Prefer primitives / `IntStream` for heavy number crunching.
- `Double.NaN` quirk: `Double.NaN == Double.NaN` is `false` but `Double.valueOf(Double.NaN).equals(Double.NaN)` is `true`.
- Overloading surprise: `list.remove(1)` on a `List<Integer>` removes **index** 1; `list.remove(Integer.valueOf(1))` removes the **value** 1.

## Example
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        // autoboxing and unboxing
        Integer boxed = 25;                 // Integer.valueOf(25)
        int raw = boxed;                    // boxed.intValue()
        System.out.println(boxed + raw);    // 50

        // collections need wrappers
        List<Integer> marks = new ArrayList<>();
        marks.add(90);                      // autoboxed
        marks.add(75);
        marks.add(1);
        int total = 0;
        for (int m : marks) {               // unboxed
            total += m;
        }
        System.out.println(total);          // 166

        // remove(int index) vs remove(Object value)
        marks.remove(1);                    // removes index 1 (75)
        marks.remove(Integer.valueOf(1));   // removes the value 1
        System.out.println(marks);          // [90]

        // parsing and conversion
        int age = Integer.parseInt("21");
        Double price = Double.valueOf("99.5");
        System.out.println(age + 1);                        // 22
        System.out.println(price.intValue());               // 99
        System.out.println(Integer.toString(255, 16));      // ff
        System.out.println(Integer.toBinaryString(10));     // 1010
        System.out.println(Character.isDigit('7') + " " + Character.toUpperCase('a')); // true A
        System.out.println(Boolean.parseBoolean("TRUE"));   // true
        System.out.println(Integer.compare(3, 7) < 0);      // true

        try {
            Integer.parseInt("12a");
        } catch (NumberFormatException e) {
            System.out.println(e.getMessage());             // For input string: "12a"
        }

        // the Integer cache: == compares identity!
        Integer a1 = 127, a2 = 127;
        Integer b1 = 128, b2 = 128;
        System.out.println(a1 == a2);       // true   (same cached object)
        System.out.println(b1 == b2);       // false  (two different objects)
        System.out.println(b1.equals(b2));  // true   (compare values with equals)

        // unboxing null -> NullPointerException
        Map<String, Integer> stock = new HashMap<>();
        stock.put("pen", 10);
        Integer missing = stock.get("pencil");              // null, fine as Integer
        try {
            int n = stock.get("pencil");                    // unboxing null
            System.out.println(n);
        } catch (NullPointerException e) {
            System.out.println("NPE when unboxing null");   // NPE when unboxing null
        }
        System.out.println(stock.getOrDefault("pencil", 0)); // 0
        System.out.println(missing);                         // null

        // Number superclass
        Number num = 3.75;                  // autoboxed to Double
        System.out.println(num.getClass().getSimpleName() + " " + num.intValue()); // Double 3

        // ❌ List<int> bad;          error: unexpected type  (required: reference, found: int)
        // Integer old = new Integer(5);  compiles with: warning: [removal] Integer(int) in Integer has been deprecated and marked for removal
    }
}
```

## Common mistakes / gotchas
- Comparing wrappers with `==` — works up to 127, silently breaks at 128. Use `equals` or unbox first.
- `int x = map.get(key);` when the key is missing → NPE. Use `getOrDefault` or keep it as `Integer` and null-check.
- `new Integer(...)`, `new Double(...)` in old tutorials — deprecated; use `valueOf`.
- `Long l = 5;` → `error: incompatible types: int cannot be converted to Long` (autoboxing doesn't widen). Write `5L`.
- `new Long(5).equals(5)` / `Long.valueOf(5).equals(5)` is `false` — different wrapper types are never equal.
- `list.remove(i)` on `List<Integer>` removes by index, not value.
- Boxing in loops (`Long sum = 0L; sum += i;`) creates garbage — use primitive `long`.

## My doubts / to revisit
- [ ] Can the Integer cache upper bound be raised (`-XX:AutoBoxCacheMax`)? When would I?
- [ ] Look at `OptionalInt` and `IntStream` as boxing-free alternatives.
- [ ] How do records/Valhalla value types change the wrapper story?
