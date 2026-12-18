# Introduction to Java IO — JavaScript vs Java

> Companion to [01-java-io.md](../../geeksforgeeks-notes/15-file-handling/01-java-io.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Standard streams | `process.stdin`, `process.stdout`, `process.stderr` | `System.in`, `System.out`, `System.err` |
| Raw bytes | `Buffer` / `Uint8Array` | `byte[]`, `InputStream` / `OutputStream` |
| Text | `string` (decoded with an encoding) | `char` / `String`, `Reader` / `Writer` |
| Bytes → text bridge | `buf.toString('utf8')`, `TextDecoder`, `stream.setEncoding()` | `InputStreamReader(in, UTF_8)` |
| Default style | async (`fs/promises`, streams with events) | blocking calls |
| Closing | `await fh.close()` in `finally` | try-with-resources |
| One-liners | `fs.readFileSync` / `fs.writeFileSync` | `Files.readString` / `Files.writeString` |

## 1. Standard streams

**JavaScript**
```js
process.stdout.write("normal output\n");     // like console.log without the extra formatting
process.stderr.write("error output\n");      // separate channel: `node a.mjs 2> err.txt`
console.log(typeof process.stdin.on);        // function — stdin is a Readable stream
// normal output
// function
```

**Java**
```java
System.out.println("normal output");
System.err.println("error output");          // separate channel: `java Main.java 2> err.txt`
System.out.println(System.in instanceof InputStream);
// normal output
// true
```

**What changed:** same three channels; Java's `System.out` is a `PrintStream` with `println`/`printf`, Node's are stream objects you `write()` to (or use `console`).

## 2. Bytes vs characters

**JavaScript**
```js
const bytes = Buffer.from("Hi é", "utf8");   // raw bytes
console.log(bytes.length);                   // 5 — "é" takes 2 bytes in UTF-8
console.log([...bytes]);                     // [ 72, 105, 32, 195, 169 ]
const text = bytes.toString("utf8");         // decode back to a string
console.log(text, text.length);              // Hi é 4
```

**Java**
```java
import java.nio.charset.StandardCharsets;

byte[] bytes = "Hi é".getBytes(StandardCharsets.UTF_8);
System.out.println(bytes.length);                              // 5
System.out.println(Arrays.toString(bytes));                    // [72, 105, 32, -61, -87]
String text = new String(bytes, StandardCharsets.UTF_8);
System.out.println(text + " " + text.length());                // Hi é 4
```

**What changed:** Java's `byte` is **signed** (-128..127), so `195` prints as `-61`; Node's `Buffer` bytes are 0..255. Java also splits the whole IO library into two families (byte streams vs `Reader`/`Writer`), while Node has one stream type that carries either `Buffer`s or strings.

## 3. Wrapping streams (bridge + decorator)

**JavaScript**
```js
import { Readable } from "node:stream";

// a byte stream, split in the middle of "é" on purpose
const src = Readable.from([Buffer.from([72, 105, 32, 195]), Buffer.from([169])]);
src.setEncoding("utf8");                    // the bridge: bytes -> text, handles split characters
let out = "";
for await (const chunk of src) out += chunk;
console.log(out);                           // Hi é
```

**Java**
```java
import java.nio.charset.StandardCharsets;

InputStream bytesIn = new ByteArrayInputStream(new byte[]{72, 105, 32, (byte) 195, (byte) 169});
try (BufferedReader r = new BufferedReader(                 // decorator: adds buffer + readLine
        new InputStreamReader(bytesIn, StandardCharsets.UTF_8))) {  // bridge: bytes -> chars
    System.out.println(r.readLine());                       // Hi é
}
```

**What changed:** Java builds features by **nesting constructors** (`new A(new B(new C()))`); Node sets options on one stream (`setEncoding`) or connects streams with `pipe()`/`pipeline()`.

## 4. Always close — try-with-resources vs `finally`

**JavaScript**
```js
import { open, rm, mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const dir = await mkdtemp(path.join(os.tmpdir(), "jv-io-"));
const fh = await open(path.join(dir, "log.txt"), "w");
try {
  await fh.write("line 1\n");
  throw new Error("boom");                 // something fails half way
} catch (e) {
  console.log("caught:", e.message);       // caught: boom
} finally {
  await fh.close();                        // you must remember this yourself
  await rm(dir, { recursive: true, force: true });
}
console.log("closed");                     // closed
```

**Java**
```java
Path dir = Files.createTempDirectory("jv-io-");
Path file = dir.resolve("log.txt");
try (Writer w = Files.newBufferedWriter(file)) {   // closed automatically, even on exceptions
    w.write("line 1\n");
    throw new IOException("boom");
} catch (IOException e) {
    System.out.println("caught: " + e.getMessage()); // caught: boom
} finally {
    Files.deleteIfExists(file);
    Files.delete(dir);
}
System.out.println("closed");                        // closed
```

**What changed:** Java's `try (resource)` closes for you; in Node you write `finally { await fh.close() }` (newer runtimes add `await using`, but plain `finally` works everywhere).

## 5. Characters that don't fit one unit

**JavaScript**
```js
const s = "a😀";
console.log(s.length);                         // 3 — the emoji is 2 UTF-16 units
console.log([...s].length);                    // 2 — real characters (code points)
console.log(Buffer.byteLength(s, "utf8"));     // 5 — 1 + 4 bytes
```

**Java**
```java
import java.nio.charset.StandardCharsets;

String s = "a😀";
System.out.println(s.length());                                    // 3
System.out.println(s.codePointCount(0, s.length()));               // 2
System.out.println(s.getBytes(StandardCharsets.UTF_8).length);     // 5
```

**What changed:** nothing — both languages store strings as UTF-16, so the surrogate-pair gotcha is identical.

## 6. The modern one-liners

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-notes-${process.pid}.txt`);
fs.writeFileSync(p, "hi\n");                 // UTF-8 by default
console.log(JSON.stringify(fs.readFileSync(p, "utf8"))); // "hi\n"
fs.rmSync(p);
```

**Java**
```java
Path p = Files.createTempFile("jv-notes-", ".txt");
Files.writeString(p, "hi\n");                // UTF-8 by default
System.out.println(Files.readString(p).equals("hi\n")); // true
Files.delete(p);
```

**What changed:** `Files` (java.nio.file) is Java's answer to Node's `fs` helpers — one call, UTF-8 default, but it throws checked `IOException` instead of rejecting a promise / throwing at runtime.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Std streams | `process.stdout.write` | `System.out.println` |
| Byte type | unsigned `Buffer` (0..255) | signed `byte` (-128..127) |
| Stream families | one `Stream` (Buffer or string) | byte streams + `Reader`/`Writer` |
| Decode bytes | `setEncoding('utf8')` / `toString` | `InputStreamReader(in, UTF_8)` |
| Cleanup | `finally { await fh.close() }` | try-with-resources |
| Quick file IO | `fs.readFileSync(p, 'utf8')` | `Files.readString(p)` |
