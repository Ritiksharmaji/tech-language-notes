# FileDescriptor Class — JavaScript vs Java

> Companion to [08-filedescriptor.md](../../geeksforgeeks-notes/15-file-handling/08-filedescriptor.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| What an fd is | a plain **number** | a `FileDescriptor` **object** wrapping the OS handle |
| Get one | `fs.openSync(p)` / `fileHandle.fd` | `stream.getFD()` |
| Standard streams | `0`, `1`, `2` | `FileDescriptor.in`, `.out`, `.err` |
| Still open? | try `fs.fstatSync(fd)` (→ `EBADF` when closed) | `fd.valid()` |
| Force to disk | `fs.fsyncSync(fd)` | `fd.sync()` |
| Modern alternative | `fileHandle.sync()` | `FileChannel.force(true)` |

## 1. Getting a descriptor

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-fd-${process.pid}.txt`);
const fd = fs.openSync(p, "w");
console.log(typeof fd, fd > 2);   // number true  (0, 1, 2 are already taken)
fs.closeSync(fd);
fs.rmSync(p);
```

**Java**
```java
Path p = Files.createTempFile("jv-fd-", ".txt");
try (FileOutputStream out = new FileOutputStream(p.toFile())) {
    FileDescriptor fd = out.getFD();
    System.out.println(fd.getClass().getSimpleName() + " " + fd.valid()); // FileDescriptor true
}
Files.delete(p);
System.out.println(new FileDescriptor().valid());   // false — a bare one points at nothing
```

**What changed:** Node hands you the raw OS integer; Java hides it inside a final class you can't build a working one of yourself — you get it from an open stream.

## 2. The standard descriptors

**JavaScript**
```js
import fs from "node:fs";
fs.writeSync(1, "straight to fd 1 (stdout)\n");  // straight to fd 1 (stdout)
fs.writeSync(2, "straight to fd 2 (stderr)\n");  // goes to stderr
```

**Java**
```java
import java.nio.charset.StandardCharsets;

FileOutputStream stdout = new FileOutputStream(FileDescriptor.out);  // don't close it — System.out still needs fd 1
stdout.write("straight to FileDescriptor.out\n".getBytes(StandardCharsets.UTF_8));
stdout.flush();
// straight to FileDescriptor.out
```

**What changed:** same OS handles 0/1/2; Java names them as static fields and makes you wrap them in a stream before writing.

## 3. Closing invalidates it

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-fd2-${process.pid}.txt`);
const fd = fs.openSync(p, "w");
fs.fstatSync(fd);                     // fine while open
fs.closeSync(fd);
try {
  fs.fstatSync(fd);
} catch (e) {
  console.log(e.code);                // EBADF
}
fs.rmSync(p);
```

**Java**
```java
Path p = Files.createTempFile("jv-fd2-", ".txt");
FileOutputStream out = new FileOutputStream(p.toFile());
FileDescriptor fd = out.getFD();
System.out.println(fd.valid());       // true
out.close();
System.out.println(fd.valid());       // false
Files.delete(p);
```

**What changed:** Java gives you a safe `valid()` check; in Node the number stays the same after closing (and may be **reused** by the next `open`), so you only find out by getting `EBADF`.

## 4. Flush vs sync — two layers of buffering

**JavaScript**
```js
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-sync-${process.pid}.log`);
const fh = await fs.open(p, "w");
try {
  await fh.write("order #42 paid\n");   // Node has no user-space buffer here: goes to the OS
  await fh.sync();                      // OS cache -> disk (fsync)
  console.log("durable");               // durable
} finally {
  await fh.close();
  await fs.rm(p);
}
```

**Java**
```java
import java.nio.charset.StandardCharsets;

Path p = Files.createTempFile("jv-sync-", ".log");
try (FileOutputStream fos = new FileOutputStream(p.toFile());
     BufferedOutputStream bos = new BufferedOutputStream(fos)) {
    bos.write("order #42 paid\n".getBytes(StandardCharsets.UTF_8));
    bos.flush();             // 1) Java buffer -> OS
    fos.getFD().sync();      // 2) OS cache -> disk
    System.out.println("durable");   // durable
} finally {
    Files.delete(p);
}
```

**What changed:** same idea (`fsync`), but in Java you usually have one extra layer — a `BufferedOutputStream` — so the order matters: `flush()` first, then `sync()`.

## 5. Two readers sharing one descriptor

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-share-${process.pid}.txt`);
fs.writeFileSync(p, "ABCDEF");
const fd = fs.openSync(p, "r");
const a = Buffer.alloc(2), b = Buffer.alloc(2);
fs.readSync(fd, a, 0, 2, null);       // position null = "current position", shared
fs.readSync(fd, b, 0, 2, null);
console.log(a.toString(), b.toString()); // AB CD
fs.closeSync(fd);
fs.rmSync(p);
```

**Java**
```java
Path p = Files.createTempFile("jv-share-", ".txt");
Files.writeString(p, "ABCDEF");
try (RandomAccessFile raf = new RandomAccessFile(p.toFile(), "r")) {
    FileInputStream second = new FileInputStream(raf.getFD());   // same fd, same position
    byte[] a = new byte[2], b = new byte[2];
    raf.read(a);
    second.read(b);
    System.out.println(new String(a) + " " + new String(b));     // AB CD
}   // closing raf closes the fd for "second" too
Files.delete(p);
```

**What changed:** in both, the read position belongs to the **descriptor**, not to the object reading from it — so two readers on one fd take turns through the file.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Type | `number` | `FileDescriptor` |
| Std streams | `0/1/2` | `FileDescriptor.in/out/err` |
| Open check | `EBADF` on use | `valid()` |
| Durability | `fsyncSync(fd)` / `fh.sync()` | `flush()` then `getFD().sync()` |
| Shared position | yes (same fd) | yes (same fd) |
