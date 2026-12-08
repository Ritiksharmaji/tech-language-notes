# Reader Class in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-reader-class-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.Reader` is the **abstract base class for reading characters** (text). Every character input source in `java.io` extends it.
- Declaration: `public abstract class Reader implements Readable, Closeable`. Being abstract, you never write `new Reader()`; you use a subclass.
- A subclass only **must** implement two methods: `read(char[] cbuf, int off, int len)` and `close()`. Everything else (`read()`, `skip()`, ...) is built on top of them (my addition).
- Constructors are `protected`: `Reader()` locks on `this`; `Reader(Object lock)` locks on the given object (used to make reads thread-safe).
- Main methods:

| Method | What it does | Since |
|---|---|---|
| `int read()` | one char as `int` (0–65535), `-1` at end | 1.1 |
| `int read(char[] buf)` | fills the array, returns count read or `-1` | 1.1 |
| `int read(char[] buf, int off, int len)` | reads up to `len` chars into `buf[off..]` | 1.1 |
| `int read(CharBuffer cb)` | reads into an NIO `CharBuffer` | 1.5 |
| `long skip(long n)` | skips chars, returns how many were really skipped | 1.1 |
| `boolean ready()` | true if the next read won't block | 1.1 |
| `boolean markSupported()` / `mark(int limit)` / `reset()` | bookmark a position and jump back | 1.1 |
| `long transferTo(Writer out)` | copies everything left to a writer | 9 |
| `static Reader nullReader()` | a reader that is always empty | 11 |
| `static Reader of(CharSequence)` | reader over a String/StringBuilder | **24** |
| `readAllAsString()` / `readAllLines()` | read the rest at once | **25** |

- The last two rows are listed by the article but **don't exist in Java 17** (my addition). On 17 use `new StringReader(s)` and `new BufferedReader(r).lines()` / `Files.readString(path)`.
- `mark`/`reset` is **not** supported by every reader. `StringReader`, `CharArrayReader` and `BufferedReader` support it; `FileReader`/`InputStreamReader` throw `IOException("mark() not supported")`. Check `markSupported()` first.
- Common subclasses:

| Subclass | Reads from |
|---|---|
| `FileReader` | a file (an `InputStreamReader` over a `FileInputStream`) |
| `InputStreamReader` | any byte stream, decoding with a charset |
| `BufferedReader` | another reader, adds a buffer + `readLine()` / `lines()` |
| `StringReader` | a `String` |
| `CharArrayReader` | a `char[]` |
| `PipedReader` | a connected `PipedWriter` (thread to thread) |
| `FilterReader` | abstract base for readers that transform another reader |
| `PushbackReader` (my addition) | lets you "unread" chars, handy for parsers |
| `LineNumberReader` (my addition) | a `BufferedReader` that counts lines |

- `StringReader` is perfect for tests and demos: same API as a file reader, no file needed.

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        // 1. basic read() loop on a StringReader
        try (Reader r = new StringReader("Hi Asha")) {
            int c;
            StringBuilder sb = new StringBuilder();
            while ((c = r.read()) != -1) sb.append((char) c).append('|');
            System.out.println(sb);                         // H|i| |A|s|h|a|
        }

        // 2. ready, mark/reset, read(char[]), skip
        try (Reader r = new StringReader("Ravi Kumar")) {
            System.out.println("ready: " + r.ready());      // ready: true
            System.out.println("mark ok: " + r.markSupported()); // mark ok: true
            r.mark(100);                                    // bookmark position 0
            char[] buf = new char[4];
            int n = r.read(buf);
            System.out.println("read " + n + ": " + new String(buf, 0, n)); // read 4: Ravi
            r.reset();                                      // back to the bookmark
            System.out.println("after reset: " + (char) r.read()); // after reset: R
            System.out.println("skipped: " + r.skip(4));    // skipped: 4  (a,v,i,space)
            StringWriter rest = new StringWriter();
            r.transferTo(rest);                             // Java 9+
            System.out.println("rest: " + rest);            // rest: Kumar
        }

        // 3. FileReader does not support mark()
        Path dir = Files.createTempDirectory("reader-demo");
        Path file = dir.resolve("a.txt");
        try {
            Files.writeString(file, "data");
            try (Reader fr = new FileReader(file.toFile(), StandardCharsets.UTF_8)) {
                System.out.println("FileReader mark: " + fr.markSupported()); // FileReader mark: false
                fr.mark(10);
            } catch (IOException e) {
                System.out.println("error: " + e.getMessage());  // error: mark() not supported
            }
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(dir);
        }

        // 4. nullReader (Java 11) is always at end
        System.out.println("nullReader: " + Reader.nullReader().read()); // nullReader: -1

        // 5. a custom Reader: only read(char[],int,int) and close() are required
        try (Reader up = new UpperCaseReader(new StringReader("make me loud"))) {
            char[] buf = new char[32];
            int n = up.read(buf, 0, buf.length);
            System.out.println(new String(buf, 0, n));      // MAKE ME LOUD
        }

        // 6. PushbackReader: peek one char, then put it back
        try (PushbackReader pr = new PushbackReader(new StringReader("7days"))) {
            int first = pr.read();
            pr.unread(first);
            System.out.println("peeked " + (char) first + ", next read " + (char) pr.read()); // peeked 7, next read 7
        }
    }
}

class UpperCaseReader extends Reader {
    private final Reader in;
    UpperCaseReader(Reader in) { this.in = in; }

    @Override
    public int read(char[] cbuf, int off, int len) throws IOException {
        int n = in.read(cbuf, off, len);
        for (int i = off; i < off + Math.max(n, 0); i++) {
            cbuf[i] = Character.toUpperCase(cbuf[i]);
        }
        return n;
    }

    @Override
    public void close() throws IOException { in.close(); }
}
```

## Common mistakes / gotchas
- Storing `read()` in a `char` before checking for `-1`: `(char) -1` is `'￿'`, so the loop never ends. Keep it in an `int`.
- Assuming `read(char[])` fills the whole array. It can return fewer chars; always use the returned count (`new String(buf, 0, n)`).
- Calling `mark()`/`reset()` on a reader that doesn't support it, or reading past the `readAheadLimit` before `reset()`.
- `skip()` may skip fewer chars than asked; check its return value.
- Using `Reader.of(...)` or `readAllAsString()` from a newer tutorial on Java 17: they won't compile (`cannot find symbol`).
- Reading byte data (images) through a `Reader` corrupts it; readers decode bytes into chars.

## My doubts / to revisit
- [ ] How does the `lock` object in `Reader(Object lock)` matter in practice?
- [ ] `PipedReader`/`PipedWriter` between two threads vs a `BlockingQueue`
- [ ] When to extend `FilterReader` instead of `Reader` directly
