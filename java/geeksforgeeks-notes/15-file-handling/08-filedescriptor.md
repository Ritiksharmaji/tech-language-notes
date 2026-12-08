# FileDescriptor Class in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-filedescriptor-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.FileDescriptor` is Java's wrapper around the **OS handle** for an open file, socket or standard stream (an `int` fd on Linux/macOS, a `HANDLE` on Windows).
- `public final class`, so it can't be subclassed.
- You normally **get** one from an open stream rather than create it:
  - `FileInputStream.getFD()`, `FileOutputStream.getFD()`, `RandomAccessFile.getFD()`
- The public no-arg constructor `new FileDescriptor()` makes an **invalid** descriptor (not connected to anything).
- Static fields for the standard streams: `FileDescriptor.in`, `FileDescriptor.out`, `FileDescriptor.err`.
- Methods:

| Method | Meaning |
|---|---|
| `boolean valid()` | true while it refers to an open OS resource |
| `void sync()` | force all OS buffers for this fd to the physical device; throws `SyncFailedException` if it can't |

- Closing the stream **invalidates** the descriptor (`valid()` becomes false).
- Layers of buffering (my addition):

| Call | Moves data from → to |
|---|---|
| `BufferedOutputStream.flush()` | Java buffer → OS |
| `FileDescriptor.sync()` | OS cache → disk |

  So with a buffered stream: `flush()` first, **then** `sync()`. Databases and loggers do this for durability.
- **Sharing one descriptor** (my addition): you can build a new stream from an fd, e.g. `new FileInputStream(raf.getFD())`. They share the same file position, and closing **any** of them closes the fd for all.
- `new FileOutputStream(FileDescriptor.out)` gives a raw byte stream to stdout; don't close it if the app still prints.
- **Modern equivalent** (my addition): `FileChannel.force(boolean metaData)` (from `FileChannel.open(path, WRITE)` or `stream.getChannel()`) and `StandardOpenOption.SYNC` / `DSYNC` when opening with `Files.newOutputStream`.

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        // 1. a fresh descriptor is not connected to anything
        System.out.println("new FileDescriptor valid: " + new FileDescriptor().valid()); // new FileDescriptor valid: false

        // 2. standard descriptors are valid
        System.out.println("in/out/err valid: " + FileDescriptor.in.valid() + " "
                + FileDescriptor.out.valid() + " " + FileDescriptor.err.valid());     // in/out/err valid: true true true

        Path dir = Files.createTempDirectory("fd-demo");
        Path file = dir.resolve("journal.log");
        try {
            // 3. flush (Java -> OS), then sync (OS -> disk), then close invalidates
            FileOutputStream fos = new FileOutputStream(file.toFile());
            FileDescriptor fd = fos.getFD();
            try (BufferedOutputStream out = new BufferedOutputStream(fos)) {
                out.write("order#1 paid\n".getBytes(StandardCharsets.UTF_8));
                System.out.println("size before flush: " + Files.size(file)); // size before flush: 0
                out.flush();
                fd.sync();                                                     // durable on disk now
                System.out.println("size after flush+sync: " + Files.size(file)); // size after flush+sync: 13
                System.out.println("valid while open: " + fd.valid());         // valid while open: true
            }
            System.out.println("valid after close: " + fd.valid());            // valid after close: false

            // 4. sync() on a closed descriptor fails
            try {
                fd.sync();
            } catch (SyncFailedException e) {
                System.out.println("sync after close: SyncFailedException");   // sync after close: SyncFailedException
            }

            // 5. two streams sharing one descriptor (and one file position)
            try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "r")) {
                FileInputStream shared = new FileInputStream(raf.getFD());
                System.out.println("first byte via shared stream: " + (char) shared.read()); // first byte via shared stream: o
                System.out.println("raf position moved to: " + raf.getFilePointer());       // raf position moved to: 1
                shared.close();                                                // closes the fd for raf too
                System.out.println("raf fd valid after closing shared: " + raf.getFD().valid()); // raf fd valid after closing shared: false
            }

            // 6. raw byte stream on stdout's descriptor (flush, but don't close!)
            FileOutputStream stdout = new FileOutputStream(FileDescriptor.out);
            stdout.write("written through FileDescriptor.out\n".getBytes(StandardCharsets.UTF_8));
            stdout.flush();                                                    // written through FileDescriptor.out
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(dir);
        }
    }
}
```

## Common mistakes / gotchas
- Calling `sync()` without first flushing the Java-level buffer: the bytes still in `BufferedOutputStream` are not synced.
- Calling `sync()` after every small write: it's very slow (real disk I/O each time). Batch writes, then sync.
- Closing a stream built on `FileDescriptor.out`/`in`/`err`, which closes the real standard stream.
- Sharing one fd between streams and closing one of them, which silently breaks the others.
- Expecting `valid()` to tell you the file still exists on disk; it only says the handle is open.
- Mixing a `System.out` print and a raw `FileOutputStream(FileDescriptor.out)` write can interleave oddly because `System.out` has its own buffer.

## My doubts / to revisit
- [ ] `FileChannel.force(true)` vs `force(false)`: what metadata is skipped?
- [ ] Does `sync()` really reach the platter on macOS (`F_FULLFSYNC`)?
- [ ] How fds are inherited by child processes (`ProcessBuilder.inheritIO()`)
