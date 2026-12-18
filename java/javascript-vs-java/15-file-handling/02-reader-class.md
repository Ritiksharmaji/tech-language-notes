# Reader Class — JavaScript vs Java

> Companion to [02-reader-class.md](../../geeksforgeeks-notes/15-file-handling/02-reader-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Base type for reading text | `stream.Readable` (with an encoding) | abstract `java.io.Reader` |
| Make your own source | `class X extends Readable { _read() {} }` | `class X extends Reader { read(char[],int,int); close(); }` |
| Read from a string | the string itself, or `Readable.from([str])` | `new StringReader(str)` |
| End of data | `null` from `read()`, loop ends, `'end'` event | `-1` from `read()` |
| Mark / reset | no stream equivalent — keep an index | `mark(limit)` / `reset()` (only some readers) |
| Copy everything | `pipeline(src, dest)` | `reader.transferTo(writer)` |

## 1. An abstract base you extend

**JavaScript**
```js
import { Readable } from "node:stream";

// a source that produces "a", "b", "c" — only _read() is required
class LetterStream extends Readable {
  #next = 97;
  _read() {
    this.push(this.#next <= 99 ? String.fromCharCode(this.#next++) : null); // null = end
  }
}

let text = "";
for await (const chunk of new LetterStream({ encoding: "utf8" })) text += chunk;
console.log(text); // abc
```

**Java**
```java
// only read(char[], int, int) and close() are required
class LetterReader extends Reader {
    private char next = 'a';
    @Override public int read(char[] buf, int off, int len) {
        if (next > 'c') return -1;                  // -1 = end
        int n = 0;
        while (n < len && next <= 'c') buf[off + n++] = next++;
        return n;
    }
    @Override public void close() {}
}

try (Reader r = new LetterReader()) {
    StringBuilder sb = new StringBuilder();
    int c;
    while ((c = r.read()) != -1) sb.append((char) c);  // read() is built on top of read(char[],..)
    System.out.println(sb);                            // abc
}
```

**What changed:** both use the "implement one primitive, inherit the rest" idea. Node *pushes* chunks into a queue; Java's reader *fills* the array it is given and returns a count.

## 2. Reading one character at a time

**JavaScript**
```js
const text = "Hi!";
for (const ch of text) console.log(ch, ch.codePointAt(0));
// H 72
// i 105
// ! 33
```

**Java**
```java
try (Reader r = new StringReader("Hi!")) {
    int c;
    while ((c = r.read()) != -1) {            // int, not char, so -1 can mean "end"
        System.out.println((char) c + " " + c);
    }
}
// H 72
// i 105
// ! 33
```

**What changed:** in JS a string is already in memory, so you just loop over it. Java's `Reader` gives the same API for a string, a file or a socket, so you loop with `read()` until `-1`.

## 3. Reading into a buffer (chunks)

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-reader-${process.pid}.txt`);
fs.writeFileSync(p, "abcdefg");
const fd = fs.openSync(p, "r");
const buf = Buffer.alloc(3);
let n;
try {
  while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {   // 0 at end
    console.log(n, buf.toString("utf8", 0, n));
  }
} finally {
  fs.closeSync(fd);
  fs.rmSync(p);
}
// 3 abc
// 3 def
// 1 g
```

**Java**
```java
Path p = Files.createTempFile("jv-reader-", ".txt");
Files.writeString(p, "abcdefg");
try (Reader r = Files.newBufferedReader(p)) {
    char[] buf = new char[3];
    int n;
    while ((n = r.read(buf)) != -1) {                      // -1 at end
        System.out.println(n + " " + new String(buf, 0, n));
    }
} finally {
    Files.delete(p);
}
// 3 abc
// 3 def
// 1 g
```

**What changed:** Node's `readSync` fills **bytes** and returns `0` at the end; Java's `Reader.read(char[])` fills **chars** and returns `-1`. Always use the returned count — the last chunk is shorter.

## 4. `mark` / `reset` / `skip`

**JavaScript**
```js
// streams can't rewind; for text you keep your own position
const text = "hello world";
let pos = 0;
pos += 6;                       // "skip" 6 chars
const mark = pos;               // "mark"
console.log(text.slice(pos, pos + 3)); // wor
pos = mark;                     // "reset"
console.log(text.slice(pos));          // world
```

**Java**
```java
try (Reader r = new StringReader("hello world")) {
    r.skip(6);
    System.out.println(r.markSupported());          // true
    r.mark(100);
    char[] three = new char[3];
    r.read(three);
    System.out.println(new String(three));          // wor
    r.reset();
    System.out.println(new BufferedReader(r).readLine()); // world
}

// not every reader supports it
Path p = Files.createTempFile("jv-mark-", ".txt");
try (Reader fr = new FileReader(p.toFile())) {
    System.out.println(fr.markSupported());         // false
    fr.mark(10);
} catch (IOException e) {
    System.out.println(e.getMessage());             // mark() not supported
} finally {
    Files.delete(p);
}
```

**What changed:** Node streams have no rewind at all (you buffer data yourself, or `unshift()` a chunk back). Java builds it into `Reader`, but only buffered/in-memory readers actually support it — check `markSupported()`.

## 5. Copying everything: `pipeline` vs `transferTo`

**JavaScript**
```js
import { Readable, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";

let copy = "";
await pipeline(
  Readable.from(["line one\n", "line two\n"]),
  new Writable({ write(chunk, _enc, done) { copy += chunk; done(); } }),
);
console.log(JSON.stringify(copy)); // "line one\nline two\n"
```

**Java**
```java
try (Reader in = new StringReader("line one\nline two\n");
     StringWriter out = new StringWriter()) {
    long n = in.transferTo(out);                    // Java 9+
    System.out.println(n);                          // 18
    System.out.println(out.toString().lines().count()); // 2
}
```

**What changed:** both copy until the source is exhausted; `pipeline` is async and also handles errors/backpressure, `transferTo` is a blocking loop that returns how many chars it copied.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Base class | `Readable` | abstract `Reader` |
| Required to implement | `_read()` | `read(char[],int,int)`, `close()` |
| In-memory source | the string itself | `StringReader` |
| End marker | `null` / `0` bytes | `-1` |
| Rewind | your own index | `mark`/`reset` if `markSupported()` |
| Copy all | `pipeline()` | `transferTo()` |
