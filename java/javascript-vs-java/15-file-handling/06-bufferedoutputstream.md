# BufferedOutputStream — JavaScript vs Java

> Companion to [06-bufferedoutputstream.md](../../geeksforgeeks-notes/15-file-handling/06-bufferedoutputstream.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Raw byte output | `fs.writeSync(fd, buf)` (one syscall each) | `FileOutputStream.write(...)` (one syscall each) |
| Batch small writes | collect into a `Buffer`, or `ws.cork()` / `uncork()` | wrap in `BufferedOutputStream` (8192 bytes) |
| "Push it out now" | `uncork()`, `end()` | `flush()`, `close()` |
| A byte from a number | `buf[i] = 321` keeps the low 8 bits → 65 | `write(321)` keeps the low 8 bits → 65 |
| Text → bytes | `Buffer.from(str, "utf8")` | `str.getBytes(UTF_8)` |
| Whole array at once | `fs.writeFileSync(p, buf)` | `Files.write(p, bytes)` |

## 1. Many tiny writes vs one big write

**JavaScript**
```js
import { Writable } from "node:stream";

function sink() {
  const s = new Writable({
    write(_c, _e, done) { s.calls++; done(); },
    writev(_chunks, done) { s.calls++; done(); },   // receives a whole batch
  });
  s.calls = 0;
  return s;
}

const plain = sink();
for (let i = 0; i < 1000; i++) plain.write("x");
console.log("plain:", plain.calls);               // plain: 1000

const corked = sink();
corked.cork();                                     // start collecting
for (let i = 0; i < 1000; i++) corked.write("x");
corked.uncork();                                   // hand over in one batch
console.log("corked:", corked.calls);             // corked: 1
```

**Java**
```java
// count how many writes reach the "real" destination
class CountingStream extends OutputStream {
    int calls;
    @Override public void write(int b) { calls++; }
    @Override public void write(byte[] b, int off, int len) { calls++; }
}

CountingStream raw = new CountingStream();
for (int i = 0; i < 1000; i++) raw.write('x');
System.out.println("plain: " + raw.calls);                 // plain: 1000

CountingStream target = new CountingStream();
try (BufferedOutputStream bos = new BufferedOutputStream(target)) {   // 8192-byte buffer
    for (int i = 0; i < 1000; i++) bos.write('x');
}                                                          // close() flushes once
System.out.println("buffered: " + target.calls);           // buffered: 1
```

**What changed:** same goal — turn 1000 tiny writes into one. Java does it with a wrapper object; Node with `cork()`/`uncork()` on the stream itself (or by building one `Buffer` and writing it once).

## 2. A byte is only 8 bits

**JavaScript**
```js
const buf = Buffer.alloc(3);
buf[0] = 65;
buf[1] = 321;          // 321 & 0xFF = 65
buf[2] = -1;           // wraps to 255
console.log([...buf], buf.toString("latin1", 0, 2)); // [ 65, 65, 255 ] AA
```

**Java**
```java
ByteArrayOutputStream out = new ByteArrayOutputStream();
try (BufferedOutputStream bos = new BufferedOutputStream(out)) {
    bos.write(65);
    bos.write(321);        // only the low 8 bits: 65
    bos.write(-1);         // stored as 0xFF
}
byte[] b = out.toByteArray();
System.out.println(Arrays.toString(b));        // [65, 65, -1]
System.out.println(new String(b, 0, 2));       // AA
```

**What changed:** both keep only the low 8 bits. Node shows the stored byte as `255`, Java as `-1` because Java's `byte` is signed.

## 3. Forgetting to flush

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { once } from "node:events";

const p = path.join(os.tmpdir(), `jv-flush-${process.pid}.bin`);
const ws = fs.createWriteStream(p);
await once(ws, "ready");                             // the file is opened asynchronously
ws.cork();
ws.write("Hello Ravi");
console.log("before uncork:", fs.statSync(p).size); // before uncork: 0
ws.end();                                            // end() uncorks + flushes + closes
ws.on("finish", () => {
  console.log("after end:", fs.statSync(p).size);   // after end: 10
  fs.rmSync(p);
});
```

**Java**
```java
import java.nio.charset.StandardCharsets;

Path p = Files.createTempFile("jv-flush-", ".bin");
BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(p.toFile()));
bos.write("Hello Ravi".getBytes(StandardCharsets.UTF_8));
System.out.println("before flush: " + Files.size(p));   // before flush: 0
bos.flush();
System.out.println("after flush: " + Files.size(p));    // after flush: 10
bos.close();
Files.delete(p);
```

**What changed:** the danger is the same — data sitting in a buffer is not in the file yet. In Java, skipping `close()`/`flush()` (no try-with-resources) can lose the tail of the file; in Node, `end()` (and its `'finish'` event) is the signal that everything was handed to the OS.

## 4. Text must be encoded first

**JavaScript**
```js
const bytes = Buffer.from("नमस्ते", "utf8");
console.log("chars:", "नमस्ते".length, "bytes:", bytes.length); // chars: 6 bytes: 18
```

**Java**
```java
import java.nio.charset.StandardCharsets;

String s = "नमस्ते";
byte[] bytes = s.getBytes(StandardCharsets.UTF_8);
System.out.println("chars: " + s.length() + " bytes: " + bytes.length); // chars: 6 bytes: 18
```

**What changed:** a byte stream only takes bytes in both languages; for text in Java you'd rather use a `BufferedWriter`, which encodes for you (Node's `ws.write(str)` encodes as UTF-8 automatically).

## 5. When you don't need the wrapper

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jv-copy-"));
const a = path.join(dir, "a.bin"), b = path.join(dir, "b.bin");
fs.writeFileSync(a, Buffer.from([1, 2, 3, 4]));   // whole buffer in one call
fs.copyFileSync(a, b);                            // OS-level copy
console.log([...fs.readFileSync(b)]);             // [ 1, 2, 3, 4 ]
fs.rmSync(dir, { recursive: true });
```

**Java**
```java
Path dir = Files.createTempDirectory("jv-copy-");
Path a = dir.resolve("a.bin"), b = dir.resolve("b.bin");
Files.write(a, new byte[]{1, 2, 3, 4});           // whole array in one call
try (InputStream in = Files.newInputStream(a); OutputStream out = Files.newOutputStream(b)) {
    in.transferTo(out);                           // copies with its own buffer
}
System.out.println(Arrays.toString(Files.readAllBytes(b))); // [1, 2, 3, 4]
Files.delete(a); Files.delete(b); Files.delete(dir);
```

**What changed:** if you already have the whole array, both languages write it in one call and buffering adds nothing.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Batching | `cork()`/`uncork()` or one big `Buffer` | `BufferedOutputStream` |
| Push out | `uncork()` / `end()` | `flush()` / `close()` |
| Out-of-range byte | wraps (0..255) | wraps (-128..127) |
| Text | `Buffer.from(str)` / auto-UTF-8 on write | `getBytes(UTF_8)` or use a `Writer` |
| Whole array | `writeFileSync` | `Files.write` |
