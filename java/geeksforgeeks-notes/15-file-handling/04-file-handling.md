# File Handling in Java

**Source:** https://www.geeksforgeeks.org/java/file-handling-in-java/
**Date studied:** 2026-12-08

## Key points
- **File handling** = creating, reading, writing and deleting files so data outlives the program (persistence, sharing between programs, handling data too big for memory).
- `java.io.File` represents a **path** (file or directory), not the content. `new File("x.txt")` does **not** create anything on disk.
- `File` methods the article uses:

| Method | Returns |
|---|---|
| `createNewFile()` | `true` if created, `false` if it already existed; throws `IOException` (e.g. missing parent dir) |
| `exists()` | does the file/dir exist |
| `canRead()` / `canWrite()` | permission checks |
| `getName()` / `getAbsolutePath()` | name / full path (depends on the working dir) |
| `length()` | size in bytes (0 if missing) |
| `delete()` | `true` if deleted |

- Also useful (my addition): `isFile()`, `isDirectory()`, `mkdir()` / `mkdirs()`, `list()` / `listFiles()`, `renameTo()`, `getParentFile()`, `toPath()`.
- **Streams** do the actual reading/writing (see [Java IO](01-java-io.md)):
  - byte streams: `FileInputStream` / `FileOutputStream`, `BufferedInputStream` / `BufferedOutputStream`, `ByteArrayInputStream` / `ByteArrayOutputStream`
  - character streams: `FileReader` / `FileWriter`, `BufferedReader` (`readLine()`) / `BufferedWriter`, `StringReader` / `StringWriter`
- The 4 basic operations: **create** (`createNewFile`), **write** (`FileWriter` in try-with-resources), **read** (`Scanner(file)` with `hasNextLine()` / `nextLine()`, or `read()` returning `-1` at EOF), **delete** (`delete()`).
- **Problem with `File`** (my addition): most methods return `boolean` instead of telling you *why* something failed. `delete()` just returns `false` whether the file is missing, locked or not permitted.
- **Modern way: `java.nio.file`** (my addition, the article skips it entirely):

| Old (`java.io.File`) | New (`java.nio.file`) |
|---|---|
| `new File("a.txt")` | `Path.of("a.txt")` (Java 11) / `Paths.get(...)` |
| `f.createNewFile()` | `Files.createFile(p)`, throws `FileAlreadyExistsException` |
| `f.exists()` | `Files.exists(p)` |
| `f.length()` | `Files.size(p)` |
| `f.delete()` | `Files.delete(p)` (throws `NoSuchFileException`) / `Files.deleteIfExists(p)` |
| `f.mkdirs()` | `Files.createDirectories(p)` |
| FileWriter loop | `Files.writeString(p, s)` / `Files.write(p, lines)` |
| Scanner loop | `Files.readString(p)` / `Files.readAllLines(p)` / `Files.lines(p)` |
| `f.listFiles()` | `Files.list(dir)` / `Files.walk(dir)` (close the stream!) |
| — | `Files.copy`, `Files.move`, `Files.createTempFile`, attributes |

- Convert between them with `file.toPath()` and `path.toFile()`.
- The article handles errors with `e.printStackTrace()`; in real code, rethrow or log.

## Example
```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("filehandling-demo");
        try {
            // ---------- classic java.io.File ----------
            File f = new File(dir.toFile(), "students.txt");
            System.out.println("exists before: " + f.exists());          // exists before: false
            System.out.println("created: " + f.createNewFile());         // created: true
            System.out.println("created again: " + f.createNewFile());   // created again: false

            try (FileWriter w = new FileWriter(f, StandardCharsets.UTF_8)) {
                w.write("Asha,91\nRavi,78\nMeena,85\n");
            }

            System.out.println("name: " + f.getName());                  // name: students.txt
            System.out.println("absolute: " + f.isAbsolute());           // absolute: true
            System.out.println("size: " + f.length() + " bytes");       // size: 25 bytes
            System.out.println("canRead/canWrite: " + f.canRead() + "/" + f.canWrite()); // canRead/canWrite: true/true

            try (Scanner sc = new Scanner(f, StandardCharsets.UTF_8)) {
                while (sc.hasNextLine()) {
                    String[] parts = sc.nextLine().split(",");
                    System.out.println(parts[0] + " scored " + parts[1]);
                }
            }
            // Asha scored 91
            // Ravi scored 78
            // Meena scored 85

            File sub = new File(dir.toFile(), "reports/2026");
            System.out.println("mkdirs: " + sub.mkdirs());               // mkdirs: true
            System.out.println("delete non-empty parent: "
                    + new File(dir.toFile(), "reports").delete());       // delete non-empty parent: false

            // ---------- modern java.nio.file ----------
            Path p = dir.resolve("marks.txt");
            Files.writeString(p, "91\n78\n85\n");
            List<String> lines = Files.readAllLines(p);
            int total = lines.stream().mapToInt(Integer::parseInt).sum();
            System.out.println("lines: " + lines + " total: " + total);  // lines: [91, 78, 85] total: 254
            System.out.println("size: " + Files.size(p));                // size: 9

            try {
                Files.createFile(p);
            } catch (FileAlreadyExistsException e) {
                System.out.println("nio says why: FileAlreadyExistsException"); // nio says why: FileAlreadyExistsException
            }

            try (Stream<Path> s = Files.list(dir)) {
                System.out.println("dir has: " + s.map(x -> x.getFileName().toString())
                        .sorted().collect(Collectors.toList()));          // dir has: [marks.txt, reports, students.txt]
            }

            System.out.println("deleted: " + f.delete());                // deleted: true
            Files.delete(p);
            try {
                Files.delete(p);
            } catch (NoSuchFileException e) {
                System.out.println("second delete: NoSuchFileException"); // second delete: NoSuchFileException
            }
        } finally {
            try (Stream<Path> walk = Files.walk(dir)) {
                walk.sorted(Comparator.reverseOrder()).forEach(x -> x.toFile().delete());
            }
            System.out.println("temp dir gone: " + Files.notExists(dir)); // temp dir gone: true
        }
    }
}
```

## Common mistakes / gotchas
- Thinking `new File(...)` creates a file. Only `createNewFile()`, `Files.createFile()` or opening an output stream does.
- `createNewFile()` throws `IOException` if the parent directory doesn't exist; call `mkdirs()` / `Files.createDirectories()` first.
- `File.delete()` can't delete a non-empty directory and only returns `false`; delete children first (walk in reverse order).
- Ignoring the `boolean` results of `File` methods, so failures go unnoticed. Prefer `Files.*`, which throws with a reason.
- Relative paths are resolved against the **working directory** (`user.dir`), not the class/source file location.
- `Files.lines`, `Files.list` and `Files.walk` return streams that hold an open handle; use them in try-with-resources.
- `Files.readAllLines` loads the whole file into memory; for huge files stream it with `Files.lines` or `BufferedReader`.

## My doubts / to revisit
- [ ] `Files.walkFileTree` with a `FileVisitor` for recursive copy/delete
- [ ] `StandardOpenOption` combinations (CREATE_NEW, APPEND, TRUNCATE_EXISTING, SYNC)
- [ ] Reading file attributes (`BasicFileAttributes`, `PosixFileAttributes`)
