# BufferedOutputStream in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-bufferedoutputstream-class-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.BufferedOutputStream extends FilterOutputStream`: it wraps another `OutputStream` and collects bytes in an **internal buffer**, so many tiny writes become **one big write** to the underlying stream (file, socket, ...).
- Why it matters: each write on a raw `FileOutputStream` is a system call; 10 000 single-byte writes = 10 000 system calls. Buffered: a handful.
- Constructors:
  - `BufferedOutputStream(OutputStream out)` uses an **8192-byte** buffer
  - `BufferedOutputStream(OutputStream out, int size)` custom size (`size <= 0` → `IllegalArgumentException`)
- How it works:
  1. `write` puts bytes into the buffer.
  2. When the buffer is full, it is written out in one call.
  3. A `write(byte[])` **bigger than the buffer** flushes the buffer and then writes the array **directly**, skipping the buffer.
  4. `flush()` writes the buffer and calls `flush()` on the wrapped stream.
  5. `close()` flushes, then closes the wrapped stream.
- Methods:

| Method | Notes |
|---|---|
| `write(int b)` | writes the **low 8 bits** as one byte (`write(321)` writes `65` = `'A'`) |
| `write(byte[] b)` | whole array (inherited from `FilterOutputStream`) |
| `write(byte[] b, int off, int len)` | `len` bytes from `off` |
| `flush()` | buffer → underlying stream |
| `close()` | flush + close underlying stream |

- `flush()` only hands bytes to the OS; it does **not** guarantee they're on the physical disk. For that use `FileDescriptor.sync()` / `FileChannel.force(true)` (see [FileDescriptor](08-filedescriptor.md)).
- The article's first example claims console output "Hello Geeks", but the program only writes to a file and prints nothing (article mistake).
- Write text through a `Writer` (`BufferedWriter`) instead; `BufferedOutputStream` is for **bytes** (images, binary formats, or text you've already encoded with `getBytes(UTF_8)`).
- **Modern alternatives** (my addition): `Files.newOutputStream(path)` returns an unbuffered stream, so you still wrap it; `Files.write(path, bytes)` writes a whole `byte[]` in one call. `in.transferTo(out)` (Java 9+) copies with its own buffer.
- `BufferedOutputStream` is not useful around a `ByteArrayOutputStream` (already in memory) or when you always write big arrays.

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        // 1. count how many times the underlying stream is called
        CountingStream raw = new CountingStream(OutputStream.nullOutputStream());
        for (int i = 0; i < 10_000; i++) raw.write('x');
        System.out.println("unbuffered calls: " + raw.calls);      // unbuffered calls: 10000

        CountingStream under = new CountingStream(OutputStream.nullOutputStream());
        try (BufferedOutputStream bos = new BufferedOutputStream(under)) { // 8192-byte buffer
            for (int i = 0; i < 10_000; i++) bos.write('x');
        }
        System.out.println("buffered calls: " + under.calls);      // buffered calls: 2

        // 2. data sits in the buffer until flush()
        ByteArrayOutputStream sink = new ByteArrayOutputStream();
        BufferedOutputStream bos = new BufferedOutputStream(sink, 16);
        bos.write(65);                                  // 'A'
        bos.write(321);                                 // 321 & 0xFF = 65 -> 'A'
        bos.write("BCDEF".getBytes(StandardCharsets.US_ASCII));
        bos.write("0123456789".getBytes(StandardCharsets.US_ASCII), 3, 4); // "3456"
        System.out.println("in sink before flush: " + sink.size());        // in sink before flush: 0
        bos.flush();
        System.out.println("after flush: " + sink);                         // after flush: AABCDEF3456

        // 3. array bigger than the buffer bypasses it (one direct call)
        CountingStream big = new CountingStream(OutputStream.nullOutputStream());
        BufferedOutputStream small = new BufferedOutputStream(big, 16);
        small.write(new byte[100]);
        System.out.println("calls for 100-byte write: " + big.calls); // calls for 100-byte write: 1
        small.close();

        // 4. writing a file in a temp dir
        Path dir = Files.createTempDirectory("bos-demo");
        Path file = dir.resolve("numbers.bin");
        try {
            try (BufferedOutputStream out = new BufferedOutputStream(Files.newOutputStream(file))) {
                for (int i = 0; i < 256; i++) out.write(i);  // bytes 0..255
            }
            byte[] back = Files.readAllBytes(file);
            System.out.println("file size: " + back.length);          // file size: 256
            System.out.println("last byte: " + (back[255] & 0xFF));   // last byte: 255
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(dir);
        }

        // 5. invalid buffer size
        try {
            new BufferedOutputStream(sink, 0);
        } catch (IllegalArgumentException e) {
            System.out.println("size 0: " + e.getMessage());          // size 0: Buffer size <= 0
        }
    }
}

// counts calls that reach the wrapped stream
class CountingStream extends FilterOutputStream {
    int calls;
    CountingStream(OutputStream out) { super(out); }

    @Override public void write(int b) throws IOException { calls++; out.write(b); }

    @Override public void write(byte[] b, int off, int len) throws IOException {
        calls++;
        out.write(b, off, len);
    }
}
```

## Common mistakes / gotchas
- Not closing/flushing: the last partial buffer is never written and the file is truncated.
- Calling `close()` on the underlying `FileOutputStream` directly instead of the `BufferedOutputStream`: buffered bytes are lost.
- Expecting `write(int)` to write the number's digits or 4 bytes; it writes **one** byte (low 8 bits). Use `DataOutputStream.writeInt` for 4-byte ints.
- Wrapping a stream that is already buffered (double buffering) adds copying without benefit.
- Assuming `flush()` = safely on disk (needs `sync()` / `force()`).
- Using it for text and calling `getBytes()` without a charset (platform default before Java 18).

## My doubts / to revisit
- [ ] Is 8192 the best buffer size on SSDs, or does 64 KB help for big copies?
- [ ] `BufferedOutputStream` vs NIO `FileChannel` + `ByteBuffer` for large writes
- [ ] Thread-safety: `write` methods are `synchronized` in Java 17, but changed to internal locks in Java 21 (virtual threads)?
