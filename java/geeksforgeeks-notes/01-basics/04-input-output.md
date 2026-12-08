# Input/Output in Java

**Source:** https://www.geeksforgeeks.org/java/java-basic-input-and-output/
**Date studied:** 2026-12-08

## Key points
- Three **standard streams**, all static fields of `System`:

| Stream | Type | Default | Use |
|---|---|---|---|
| `System.in` | `InputStream` (bytes) | keyboard | read input |
| `System.out` | `PrintStream` | console | normal output |
| `System.err` | `PrintStream` | console (unbuffered-ish, separate stream) | error messages |

- `System.err` is a different stream: `java Main > out.txt` redirects only `out`; errors still show on screen (my addition).

### Output
- `print(x)` → no newline; `println(x)` → adds a line separator; `println()` alone → blank line.
- `printf(format, args...)` (same as `String.format` / `"...".formatted(...)` in Java 15+):

| Specifier | For | Example → output |
|---|---|---|
| `%d` | integers | `printf("%d", 42)` → `42` |
| `%5d` / `%-5d` | width, right/left aligned | `[%5d]` → `[   42]` |
| `%05d` | zero-padded | `00042` |
| `%f`, `%.2f` | floating point | `%.2f` of 3.14159 → `3.14` (rounds) |
| `%s` | anything (calls `toString()`) | `%s` of "Asha" → `Asha` |
| `%c` | char | `A` |
| `%b` | boolean | `true` |
| `%,d` | grouping | `1,234,567` (locale-dependent) |
| `%n` | platform newline | use instead of `\n` in printf |
| `%%` | literal % | `%` |

- `printf` does **not** add a newline — end with `%n`.

### Input with `Scanner` (`java.util.Scanner`)
- `new Scanner(System.in)` for keyboard; can also wrap a `String`, `File`, `Path`, or any `Readable`.
- Splits input into **tokens** separated by whitespace (configurable with `useDelimiter`).

| Method | Reads |
|---|---|
| `nextInt()`, `nextLong()`, `nextShort()`, `nextByte()` | integer token |
| `nextDouble()`, `nextFloat()` | decimal token (locale-sensitive: `3,5` in some locales!) |
| `nextBoolean()` | `true`/`false` (case-insensitive) |
| `next()` | one word (token) |
| `nextLine()` | rest of the current line (without the `\n`) |
| `hasNext()`, `hasNextInt()`, `hasNextLine()` ... | check before reading — avoids exceptions |

- Wrong type → `InputMismatchException`; nothing left → `NoSuchElementException`.
- **The classic trap** (the article skips it): `nextInt()` leaves the `\n` in the buffer, so a following `nextLine()` returns `""`. Fix: call an extra `nextLine()` to eat the rest of the line, or read everything with `nextLine()` and `Integer.parseInt`.

### Other ways to read input
- **`BufferedReader`** (my addition — the article only names it): `new BufferedReader(new InputStreamReader(System.in))`. Reads whole lines with `readLine()` (returns `null` at end of input); you parse yourself. **Much faster** than Scanner → the usual choice in competitive programming. Throws checked `IOException`.
- **`Console`** (`System.console()`): has `readPassword()` that hides typing; returns **null** when there's no real terminal (IDE run window, piped input).
- **`StreamTokenizer`**: fast numeric token reading, rarely used now.
- Command-line `args` are another form of input.

| | Scanner | BufferedReader |
|---|---|---|
| Parsing | built in (`nextInt`...) | manual (`Integer.parseInt`, `split`) |
| Speed | slower (regex based) | fast (8 KB buffer) |
| Checked exceptions | none | `IOException` |
| Thread-safe | no | yes (synchronized) |
| Best for | small/simple programs | large input |

- **Closing** (my addition): use **try-with-resources** for readers on files/strings. But closing a reader wrapping `System.in` also closes `System.in` — you can't reopen it, so for console input create **one** Scanner for the whole program and don't close it early.
- Modern bits (my addition): `"%s is %d".formatted(name, age)` (Java 15+), `String.lines()`, text blocks for multi-line literals; Java 25 adds `IO.println` / `IO.readln`.

## Example
```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.util.Locale;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        // Pretend this text is what a user typed on the keyboard.
        // (Real programs use System.in; a String keeps the demo non-interactive.)
        String typed = """
                Asha 21
                Bengaluru India
                88.5 true
                """;

        // ---------- Scanner ----------
        try (Scanner sc = new Scanner(typed).useLocale(Locale.US)) {
            String name = sc.next();          // "Asha"
            int age = sc.nextInt();           // 21   -> leaves "\n" behind!
            String leftover = sc.nextLine();  // ""   -> the classic trap
            String city = sc.nextLine();      // "Bengaluru India"
            double marks = sc.nextDouble();   // 88.5 (US locale -> '.' decimal)
            boolean passed = sc.nextBoolean();// true

            System.out.println("leftover=[" + leftover + "]");           // leftover=[]
            System.out.printf("%s (%d) from %s%n", name, age, city);    // Asha (21) from Bengaluru India
            System.out.printf("marks=%.1f passed=%b%n", marks, passed);  // marks=88.5 passed=true
            System.out.println("more tokens? " + sc.hasNext());          // more tokens? false
        }

        // ---------- BufferedReader ----------
        String numbers = "3\n10 20 30\n";
        try (BufferedReader br = new BufferedReader(new StringReader(numbers))) {
            int count = Integer.parseInt(br.readLine().trim());         // 3
            String[] parts = br.readLine().trim().split("\\s+");        // ["10","20","30"]
            int sum = 0;
            for (int i = 0; i < count; i++) {
                sum += Integer.parseInt(parts[i]);
            }
            System.out.println("sum of " + count + " numbers = " + sum); // sum of 3 numbers = 60
            System.out.println("next line: " + br.readLine());           // next line: null
        }

        // ---------- output formatting ----------
        System.out.print("no newline, ");
        System.out.println("then newline");          // no newline, then newline
        System.out.printf("[%5d][%-5d][%05d]%n", 42, 42, 42); // [   42][42   ][00042]
        System.out.println("%s has %d%%".formatted("Ravi", 90)); // Ravi has 90%
        System.err.println("this goes to stderr");   // (printed on the error stream)
    }
}
```

## Common mistakes / gotchas
- `nextInt()` followed by `nextLine()` returns an empty string — consume the leftover newline first.
- Closing a `Scanner(System.in)` closes `System.in`; a second Scanner later then throws `NoSuchElementException`.
- `nextDouble()` is locale-dependent; on a German/French locale `88.5` throws `InputMismatchException` — use `sc.useLocale(Locale.US)`.
- `printf` without `%n` → next output appears on the same line.
- `BufferedReader.readLine()` returns `null` at end of input → calling `.trim()` on it gives `NullPointerException`; check for null.
- Forgetting `throws IOException` / try-catch with BufferedReader → `error: unreported exception IOException; must be caught or declared to be thrown`.
- `System.console()` is `null` inside IntelliJ's Run window.

## My doubts / to revisit
- [ ] Benchmark Scanner vs BufferedReader on 10⁶ integers.
- [ ] How does `Scanner.useDelimiter` work with regexes like `",\\s*"`?
- [ ] Look at Java 25's `IO.readln()` and compare to Scanner.
