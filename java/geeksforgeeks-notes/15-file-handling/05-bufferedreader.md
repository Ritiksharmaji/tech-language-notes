# BufferedReader in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-bufferedreader-class-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.BufferedReader extends Reader` wraps another `Reader` and reads **big chunks into an in-memory buffer**, so most `read()` calls are served from memory instead of hitting the disk/OS each time.
- Its killer feature: **`readLine()`** returns one line **without** the line terminator (`\n`, `\r` or `\r\n`), or `null` at end of stream.
- Constructors: `BufferedReader(Reader in)` (default buffer **8192 chars**, my addition, the article doesn't say) and `BufferedReader(Reader in, int size)`.
- Methods:

| Method | Notes |
|---|---|
| `int read()` | one char, `-1` at end |
| `int read(char[] buf, int off, int len)` | bulk read |
| `String readLine()` | next line or `null` |
| `Stream<String> lines()` | lazy stream of remaining lines (Java 8) |
| `boolean ready()` | buffer has data or underlying reader is ready |
| `long skip(long n)` | skip chars |
| `mark(int limit)` / `reset()` / `markSupported()` | supported (always `true`) |
| `close()` | closes the wrapped reader too |

- Typical sources:
  - file: `new BufferedReader(new FileReader(file, UTF_8))` or better `Files.newBufferedReader(path)` (UTF-8 by default, my addition)
  - keyboard: `new BufferedReader(new InputStreamReader(System.in))`
  - a String (tests): `new BufferedReader(new StringReader(text))`
- **BufferedReader vs Scanner** (my addition):

| | `BufferedReader` | `Scanner` |
|---|---|---|
| Speed | fast (big buffer, no parsing) | slower (regex-based tokenizing) |
| Reads | chars and lines | tokens: `nextInt()`, `nextDouble()`, ... |
| Parsing | you do it (`Integer.parseInt`, `split`) | built in |
| Exceptions | checked `IOException` | hides IOExceptions (`ioException()`) |
| Thread-safe | yes (synchronized) | no |

- Competitive-programming pattern: read whole lines with `BufferedReader`, split with `split(" ")` or `StringTokenizer`, parse by hand.
- Java 17 note: `try-with-resources` (Java 7) and `lines()` (Java 8) are both fine; for small files `Files.readAllLines(path)` / `Files.readString(path)` is shorter.

## Example
```java
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) throws IOException {
        // 1. readLine loop (a StringReader stands in for a file or System.in)
        String text = "Asha\r\nRavi\nMeena";        // mixed line endings
        try (BufferedReader br = new BufferedReader(new StringReader(text))) {
            String line;
            int no = 1;
            while ((line = br.readLine()) != null) {
                System.out.println(no++ + ": [" + line + "]");
            }
        }
        // 1: [Asha]
        // 2: [Ravi]
        // 3: [Meena]

        // 2. fast-input pattern: first line = count, second line = numbers
        String input = "4\n10 20 30 40\n";
        try (BufferedReader br = new BufferedReader(new StringReader(input))) {
            int n = Integer.parseInt(br.readLine().trim());
            StringTokenizer st = new StringTokenizer(br.readLine());
            long sum = 0;
            for (int i = 0; i < n; i++) sum += Long.parseLong(st.nextToken());
            System.out.println("sum of " + n + " numbers = " + sum);  // sum of 4 numbers = 100
        }

        // 3. lines() stream + mark/reset
        try (BufferedReader br = new BufferedReader(new StringReader("x=1\ny=2\nz=3"))) {
            br.mark(1000);
            System.out.println("first char: " + (char) br.read()); // first char: x
            br.reset();
            Map<String, String> kv = br.lines()
                    .map(l -> l.split("="))
                    .collect(Collectors.toMap(a -> a[0], a -> a[1], (a, b) -> a, TreeMap::new));
            System.out.println(kv);                                // {x=1, y=2, z=3}
        }

        // 4. a real file via Files.newBufferedReader (UTF-8 default)
        Path dir = Files.createTempDirectory("br-demo");
        Path file = dir.resolve("log.txt");
        try {
            Files.write(file, List.of("INFO start", "ERROR disk full", "INFO stop", "ERROR timeout"));
            try (BufferedReader br = Files.newBufferedReader(file)) {
                long errors = br.lines().filter(l -> l.startsWith("ERROR")).count();
                System.out.println("errors: " + errors);           // errors: 2
            }
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(dir);
        }

        // 5. stdin version (here stdin is empty, so readLine() returns null right away)
        BufferedReader console = new BufferedReader(new InputStreamReader(System.in));
        System.out.println("from stdin: " + console.readLine());  // from stdin: null
    }
}
```

## Common mistakes / gotchas
- Calling `readLine()` twice per loop iteration (once in the condition, once in the body) and skipping every other line.
- Forgetting that `readLine()` returns `null` at end, so `br.readLine().trim()` throws `NullPointerException` on empty input.
- `readLine()` strips the line terminator; add it back yourself if you re-write the file.
- `FileReader` without a charset (pre-Java 18 default encoding issue); prefer `Files.newBufferedReader(path)`.
- Closing a `BufferedReader` wrapped around `System.in` closes standard input for the rest of the program.
- Mixing `Scanner` and `BufferedReader` on the same `System.in`: each buffers ahead and steals input from the other.
- `lines()` stream must be consumed before the reader is closed.

## My doubts / to revisit
- [ ] Does a bigger buffer size than 8192 actually help for large files?
- [ ] `LineNumberReader` for parsers that report line numbers
- [ ] `Files.lines(path)` vs `BufferedReader.lines()`: who closes what?
