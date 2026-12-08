# Writer Class in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-writer-class-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.Writer` is the **abstract base class for writing characters**. `FileWriter`, `BufferedWriter`, `PrintWriter`, `StringWriter`, `OutputStreamWriter`, `CharArrayWriter`, `PipedWriter` all extend it.
- Declaration: `public abstract class Writer implements Appendable, Closeable, Flushable`.
- A subclass must implement `write(char[] cbuf, int off, int len)`, `flush()` and `close()` (my addition).
- Constructors are `protected`: `Writer()` (locks on `this`) and `Writer(Object lock)`.
- Methods:

| Method | Notes |
|---|---|
| `write(int c)` | writes one char; only the **low 16 bits** of the int are used |
| `write(String s)` / `write(String s, int off, int len)` | whole string / part of it |
| `write(char[] b)` / `write(char[] b, int off, int len)` | whole array / part of it |
| `append(char c)` / `append(CharSequence cs)` / `append(cs, start, end)` | like `write` but **return the Writer**, so calls chain; `append(null)` writes `"null"`; `end` is exclusive |
| `flush()` | pushes buffered chars to the destination |
| `close()` | flushes, then closes; writing after close throws `IOException` |
| `static Writer nullWriter()` | discards everything (Java 11, my addition) |

- **Append mode**: `new FileWriter(file, true)` keeps the existing content and adds to the end. Without `true` the file is truncated.
- Use `System.lineSeparator()` (or `BufferedWriter.newLine()`, `PrintWriter.println()`) for a platform line break; `"\n"` is fine when you want Unix-style files on purpose.
- Which writer to pick (my addition):

| Need | Use |
|---|---|
| Write text to a file | `Files.newBufferedWriter(path)` (UTF-8 default) or `new FileWriter(file, UTF_8)` |
| Lots of small writes | wrap in `BufferedWriter` |
| `printf` / `println` style | `PrintWriter` (note: it **swallows** IOExceptions, check `checkError()`) |
| Build a String in memory | `StringWriter` (`toString()` at the end) |
| Bytes stream → text | `OutputStreamWriter(out, charset)` |

- **Charset** (my addition): before Java 18 `FileWriter(file)` uses the platform default charset. From Java 11 pass one: `new FileWriter(file, StandardCharsets.UTF_8, true)`.
- **Modern way** (my addition): `Files.writeString(path, text)` and `Files.writeString(path, text, StandardOpenOption.APPEND)` cover the article's two file examples in one line each.

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("writer-demo");
        File log = dir.resolve("log.txt").toFile();
        try {
            // 1. write a new file (truncates if it exists)
            try (Writer w = new FileWriter(log, StandardCharsets.UTF_8)) {
                w.write("first line");
            }
            // 2. append mode: the third argument 'true' keeps old content
            try (Writer w = new FileWriter(log, StandardCharsets.UTF_8, true)) {
                w.write(System.lineSeparator());
                w.write("second line");
            }
            System.out.println(Files.readAllLines(log.toPath())); // [first line, second line]

            // 3. all write/append variants on a StringWriter
            StringWriter sw = new StringWriter();
            sw.write(65);                          // 'A'
            sw.write(0x10042);                     // only low 16 bits used -> 0x0042 'B'
            sw.write("Ravi", 0, 2);                // "Ra"
            sw.write(new char[]{'x', 'y', 'z'}, 1, 2); // "yz"
            sw.append('-').append("Asha").append("0123456", 2, 4); // chaining, "23"
            sw.append(null);                       // appends the text "null"
            System.out.println(sw);                // ABRayz-Asha23null

            // 4. forgetting to flush/close a BufferedWriter loses data
            File lost = dir.resolve("lost.txt").toFile();
            BufferedWriter bw = new BufferedWriter(new FileWriter(lost, StandardCharsets.UTF_8));
            bw.write("still in the buffer");
            System.out.println("size before flush: " + lost.length()); // size before flush: 0
            bw.flush();
            System.out.println("size after flush: " + lost.length());  // size after flush: 19
            bw.close();

            // 5. writing after close throws
            try {
                bw.write("late");
            } catch (IOException e) {
                System.out.println("after close: " + e.getMessage()); // after close: Stream closed
            }

            // 6. PrintWriter hides IOExceptions, check checkError()
            PrintWriter pw = new PrintWriter(new StringWriter());
            pw.close();
            pw.println("ignored");
            System.out.println("PrintWriter error flag: " + pw.checkError()); // PrintWriter error flag: true

            // 7. NIO one-liners: the modern equivalent
            Path p = dir.resolve("nio.txt");
            Files.writeString(p, "a\n");
            Files.writeString(p, "b\n", StandardOpenOption.APPEND);
            System.out.println(Files.readAllLines(p));  // [a, b]
            Files.delete(p);
            Files.delete(lost.toPath());
        } finally {
            Files.deleteIfExists(log.toPath());
            Files.deleteIfExists(dir);
        }
    }
}
```

## Common mistakes / gotchas
- Opening a `FileWriter` without `true` when you meant to append: the old file content is wiped.
- Not closing/flushing a buffered writer: the last chunk never reaches the file (example 4).
- `write(int)` writes a **char**, not the number: `w.write(65)` writes `A`. Use `w.write(String.valueOf(65))` for the digits.
- `PrintWriter` never throws `IOException`; errors are only visible through `checkError()`.
- Platform-default charset on Java 17 when no charset is given.
- `append(cs, start, end)` takes **start/end**, while `write(s, off, len)` takes **offset/length**. Easy to mix up.

## My doubts / to revisit
- [ ] When does `PrintWriter(..., autoFlush=true)` actually flush (only on println/printf/format)?
- [ ] `OutputStreamWriter` vs `Files.newBufferedWriter` performance for big files
- [ ] How `Writer(Object lock)` is used by `PrintWriter` to synchronise
