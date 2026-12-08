# Introduction to Java IO in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-input-output-in-java-with-examples/
**Date studied:** 2026-12-08

## Key points
- `java.io` is the classic package for **input/output**: reading/writing files, the console, memory buffers and network sockets, all through the same idea, the **stream** (a one-way flow of data).
- **Standard streams** are opened for you by the JVM:

| Stream | Type | Used for |
|---|---|---|
| `System.in` | `InputStream` | standard input (keyboard / piped input) |
| `System.out` | `PrintStream` | normal output (`print`, `println`, `printf`) |
| `System.err` | `PrintStream` | error output, a separate channel (can be redirected separately: `2> err.txt`) |

- `System.in.read()` returns **one byte** (0–255) or `-1` at end of input, not a full character. For text input wrap it: `Scanner` or `new BufferedReader(new InputStreamReader(System.in))`.
- Two families of streams, chosen by **what kind of data** you move:

| | Byte streams | Character streams |
|---|---|---|
| Unit | 8-bit `byte` | 16-bit `char` (UTF-16 code unit) |
| Base classes | `InputStream` / `OutputStream` | `Reader` / `Writer` |
| File classes | `FileInputStream` / `FileOutputStream` | `FileReader` / `FileWriter` |
| Buffered | `BufferedInputStream` / `BufferedOutputStream` | `BufferedReader` / `BufferedWriter` |
| Encoding | none, raw bytes | bytes ⇄ chars via a `Charset` |
| Use for | images, audio, zip, any binary | text, CSV, JSON, source code |

- **Bridges** between the two: `InputStreamReader` (bytes → chars) and `OutputStreamWriter` (chars → bytes), both take a `Charset` (my addition).
- **Decorator pattern** (my addition): streams wrap other streams to add features, e.g. `new BufferedReader(new InputStreamReader(new FileInputStream(f), UTF_8))`. Closing the outer one closes the whole chain.
- **Always close** streams; use **try-with-resources** (Java 7+), which closes them even when an exception is thrown.
- **Charset gotcha** (my addition, the article never mentions it): before Java 18, `FileReader`/`FileWriter`/`InputStreamReader` without a charset used the **platform default** encoding (could be Windows-1252 on Windows). Java 18+ defaults to UTF-8 (JEP 400). On Java 11+ always pass it: `new FileWriter(file, StandardCharsets.UTF_8)`.
- One `char` is not always one character: emoji and other characters outside the BMP take **two** `char`s (a surrogate pair) (my addition).
- Copying byte by byte (the article's example) works but is slow; use a `byte[]` buffer, `in.transferTo(out)` (Java 9+) or `Files.copy` (my addition).
- **Modern way** (my addition): `java.nio.file` (`Path`, `Files`, Java 7+) covers most everyday file work in one line: `Files.writeString`, `Files.readString` (Java 11), `Files.readAllLines`, `Files.copy`, `Files.newBufferedReader`. `java.io` streams are still what those methods give you underneath, and still used for sockets, `System.in` and custom pipelines.

```java
Path p = Path.of("notes.txt");
Files.writeString(p, "hi\n");            // UTF-8 by default
String s = Files.readString(p);          // whole file as a String
```

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Comparator;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("javaio-demo");
        try {
            File text = dir.resolve("greeting.txt").toFile();

            // 1. character stream: write text with an explicit charset
            try (Writer w = new FileWriter(text, StandardCharsets.UTF_8)) {
                w.write("Namaste ₹100");
            }

            // 2. character stream: read it back char by char
            StringBuilder sb = new StringBuilder();
            try (Reader r = new FileReader(text, StandardCharsets.UTF_8)) {
                int c;
                while ((c = r.read()) != -1) sb.append((char) c);
            }
            System.out.println("chars read: " + sb);               // chars read: Namaste ₹100
            System.out.println("char count: " + sb.length());      // char count: 12
            System.out.println("byte count: " + text.length());    // byte count: 14  (₹ is 3 bytes in UTF-8)

            // 3. byte stream: copy the file with a buffer (works for any binary file)
            File copy = dir.resolve("copy.bin").toFile();
            try (InputStream in = new FileInputStream(text);
                 OutputStream out = new FileOutputStream(copy)) {
                byte[] buf = new byte[4];
                int n, chunks = 0;
                while ((n = in.read(buf)) != -1) {
                    out.write(buf, 0, n);
                    chunks++;
                }
                System.out.println("copied in chunks: " + chunks);  // copied in chunks: 4
            }

            // 4. reading raw bytes shows the UTF-8 encoding of ₹
            byte[] raw = Files.readAllBytes(copy.toPath());
            System.out.printf("UTF-8 bytes of ₹: %02X %02X %02X%n",
                    raw[8], raw[9], raw[10]);                       // UTF-8 bytes of ₹: E2 82 B9

            // 5. Scanner over a String instead of System.in (same API as keyboard input)
            Scanner sc = new Scanner("42 7");
            int a = sc.nextInt(), b = sc.nextInt();
            System.out.println("sum from scanner: " + (a + b));    // sum from scanner: 49

            // 6. System.in.read() gives bytes, not chars; here stdin is empty
            System.out.println("System.in.read(): " + System.in.read()); // System.in.read(): -1

            // 7. modern NIO one-liner
            Path p = dir.resolve("nio.txt");
            Files.writeString(p, "line1\nline2\n");
            System.out.println("nio lines: " + Files.readAllLines(p)); // nio lines: [line1, line2]
        } finally {
            // delete the temp dir, children first
            try (var walk = Files.walk(dir)) {
                walk.sorted(Comparator.reverseOrder()).forEach(q -> q.toFile().delete());
            }
            System.out.println("cleaned up: " + !Files.exists(dir)); // cleaned up: true
        }
    }
}
```

## Common mistakes / gotchas
- Forgetting to close (or flush) a writer, so the file ends up empty or cut short. Use try-with-resources.
- Using `FileReader`/`FileWriter` without a charset on Java 17: the result depends on the machine's default encoding.
- Using `Reader`/`Writer` for binary data (images, PDFs): decoding corrupts bytes. Binary means byte streams.
- `read()` returns an `int`, not a `byte`/`char`, so `-1` (end) can be told apart from real data. Store it in an `int` before casting.
- Closing a wrapper around `System.in`/`System.out` closes the real standard stream too; later reads/prints silently fail.
- The article's "character streams" table is labelled "byte stream classes", a typo in the source.

## My doubts / to revisit
- [ ] When is `java.io` still the better choice over `java.nio.file.Files` / NIO channels?
- [ ] How do `InputStreamReader` decoders handle malformed bytes (replace vs throw)?
- [ ] `Console` class (`System.console()`) for password input
