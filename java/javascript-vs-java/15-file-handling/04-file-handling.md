# File Handling — JavaScript vs Java

> Companion to [04-file-handling.md](../../geeksforgeeks-notes/15-file-handling/04-file-handling.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node `fs`) | Java |
|---|---|---|
| A path | a plain string (`path.join(...)`) | `File` object (old) / `Path` (modern) |
| Create only if new | `writeFileSync(p, "", { flag: "wx" })` → `EEXIST` | `createNewFile()` → `false` / `Files.createFile` → exception |
| Exists | `fs.existsSync(p)` | `f.exists()` / `Files.exists(p)` |
| Size | `fs.statSync(p).size` | `f.length()` / `Files.size(p)` |
| Delete | `fs.rmSync(p)` → `ENOENT` if missing | `f.delete()` → `false` / `Files.delete` → `NoSuchFileException` |
| Make folders | `mkdirSync(p, { recursive: true })` | `mkdirs()` / `Files.createDirectories(p)` |
| List folder | `fs.readdirSync(dir)` | `f.list()` / `Files.list(dir)` |
| Error detail | `err.code` (`ENOENT`, `EEXIST`, ...) | exception class (`NoSuchFileException`, ...) |

## 1. A path is not a file

**JavaScript**
```js
import fs from "node:fs";
import path from "node:path";

const p = path.join("reports", "april.txt");   // just a string
console.log(p);                                // reports/april.txt  (reports\april.txt on Windows)
console.log(path.basename(p), path.extname(p)); // april.txt .txt
console.log(fs.existsSync(p));                 // false — nothing was created
```

**Java**
```java
File f = new File("reports", "april.txt");      // an object describing a path
System.out.println(f.getPath());                // reports/april.txt
System.out.println(f.getName());                // april.txt
System.out.println(f.exists());                 // false — nothing was created

Path p = Path.of("reports", "april.txt");       // modern equivalent
System.out.println(p.getFileName());            // april.txt
```

**What changed:** Node uses plain strings plus the `path` module; Java wraps a path in an object (`File` / `Path`). Neither touches the disk until you call a method that does.

## 2. Create → write → read → delete

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jv-files-"));
const p = path.join(dir, "notes.txt");
try {
  fs.writeFileSync(p, "", { flag: "wx" });          // create, fail if it exists
  fs.writeFileSync(p, "Asha\nRavi\n");
  console.log(fs.existsSync(p), fs.statSync(p).size); // true 10
  for (const line of fs.readFileSync(p, "utf8").split("\n").filter(Boolean)) {
    console.log("line:", line);
  }
  fs.rmSync(p);
  console.log(fs.existsSync(p));                    // false
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
// true 10
// line: Asha
// line: Ravi
// false
```

**Java**
```java
Path dir = Files.createTempDirectory("jv-files-");
File f = dir.resolve("notes.txt").toFile();
try {
    System.out.println(f.createNewFile());                 // true (false if it already existed)
    try (FileWriter w = new FileWriter(f)) { w.write("Asha\nRavi\n"); }
    System.out.println(f.exists() + " " + f.length());     // true 10
    try (Scanner sc = new Scanner(f)) {
        while (sc.hasNextLine()) System.out.println("line: " + sc.nextLine());
    }
    System.out.println(f.delete());                        // true
} finally {
    Files.deleteIfExists(f.toPath());
    Files.delete(dir);
}
// true
// true 10
// line: Asha
// line: Ravi
// true
```

**What changed:** same four steps. Java's old `File` API answers with booleans; Node answers by returning or throwing.

## 3. Why did it fail?

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const missing = path.join(os.tmpdir(), `jv-missing-${process.pid}.txt`);
try {
  fs.rmSync(missing);
} catch (e) {
  console.log(e.code);                    // ENOENT
}
fs.rmSync(missing, { force: true });      // force: ignore "missing"
console.log("no error with force");       // no error with force
```

**Java**
```java
Path missing = Path.of(System.getProperty("java.io.tmpdir"), "jv-missing-" + ProcessHandle.current().pid() + ".txt");
System.out.println(missing.toFile().delete());     // false — but why? no idea
try {
    Files.delete(missing);
} catch (NoSuchFileException e) {
    System.out.println("NoSuchFileException");     // NoSuchFileException — now we know
}
System.out.println(Files.deleteIfExists(missing)); // false, no exception
```

**What changed:** Node always tells you why via `err.code`. In Java you need `java.nio.file.Files` to get a specific exception; the old `File.delete()` only says `false`.

## 4. Folders: create and list

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "jv-dirs-"));
try {
  fs.mkdirSync(path.join(root, "2026", "dec"), { recursive: true });
  fs.writeFileSync(path.join(root, "2026", "a.txt"), "x");
  console.log(fs.readdirSync(path.join(root, "2026")).sort()); // [ 'a.txt', 'dec' ]
  const entries = fs.readdirSync(path.join(root, "2026"), { withFileTypes: true });
  console.log(entries.filter((e) => e.isDirectory()).map((e) => e.name)); // [ 'dec' ]
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
```

**Java**
```java
Path root = Files.createTempDirectory("jv-dirs-");
try {
    Files.createDirectories(root.resolve("2026/dec"));       // like mkdirs()
    Files.writeString(root.resolve("2026/a.txt"), "x");
    try (var s = Files.list(root.resolve("2026"))) {          // a Stream — close it
        System.out.println(s.map(x -> x.getFileName().toString()).sorted().toList()); // [a.txt, dec]
    }
    try (var s = Files.list(root.resolve("2026"))) {
        System.out.println(s.filter(Files::isDirectory).map(x -> x.getFileName().toString()).toList()); // [dec]
    }
} finally {
    try (var walk = Files.walk(root)) {                       // delete deepest first
        walk.sorted(Comparator.reverseOrder()).forEach(x -> x.toFile().delete());
    }
}
```

**What changed:** Node deletes a whole tree with `rmSync(dir, { recursive: true })`; Java has no one-call recursive delete, so you walk the tree and delete children before parents.

## 5. Async by default vs blocking by default

**JavaScript**
```js
import { writeFile, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-async-${process.pid}.txt`);
const pending = writeFile(p, "hello");      // returns a Promise immediately
console.log("not blocked");                 // not blocked
await pending;
console.log(await readFile(p, "utf8"));     // hello
await rm(p);
```

**Java**
```java
Path p = Files.createTempFile("jv-async-", ".txt");
Files.writeString(p, "hello");              // blocks until done
System.out.println(Files.readString(p));    // hello

// to get "not blocked" you hand the work to another thread
var future = java.util.concurrent.CompletableFuture.supplyAsync(() -> {
    try { return Files.readString(p); } catch (IOException e) { throw new UncheckedIOException(e); }
});
System.out.println("not blocked");          // not blocked
System.out.println(future.join());          // hello
Files.delete(p);
```

**What changed:** Node's `fs/promises` never blocks the event loop; Java's file calls block the current thread, and you move them to another thread when that matters.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Path | string + `path` module | `File` / `Path` object |
| Create-if-new | flag `"wx"` | `createNewFile()` / `Files.createFile` |
| Failure reason | `err.code` | exception type (nio) / `false` (old `File`) |
| Recursive delete | `rmSync(dir, {recursive:true})` | `Files.walk` + delete in reverse |
| Default model | async (promises) | blocking |
