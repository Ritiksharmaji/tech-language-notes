# Writer Class — JavaScript vs Java

> Companion to [03-writer-class.md](../../geeksforgeeks-notes/15-file-handling/03-writer-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Base type for writing text | `stream.Writable` | abstract `java.io.Writer` |
| Write text | `ws.write(str)` | `w.write(str)` / `w.append(str)` (chainable) |
| Overwrite file | `fs.writeFileSync(p, s)` / flag `"w"` | `new FileWriter(f)` / `Files.writeString(p, s)` |
| Append to file | `fs.appendFileSync` / flag `"a"` | `new FileWriter(f, true)` / `StandardOpenOption.APPEND` |
| Build text in memory | string `+=` / `array.join` | `StringWriter`, `StringBuilder` |
| Platform line break | `os.EOL` | `System.lineSeparator()` |
| Write after close | `ERR_STREAM_WRITE_AFTER_END` error | `IOException: Stream closed` |

## 1. `write` and chaining

**JavaScript**
```js
import { Writable } from "node:stream";

let result = "";
const sink = new Writable({
  decodeStrings: false,
  write(chunk, _enc, done) { result += chunk; done(); },
});
sink.write("Hi ");
sink.write("Asha");
sink.end("!", () => console.log(result)); // Hi Asha!
```

**Java**
```java
StringWriter sw = new StringWriter();
sw.write("Hi ");
sw.append("Asha").append('!');                 // append returns the Writer, so it chains
sw.append(null);                               // writes the text "null"
System.out.println(sw);                        // Hi Asha!null
```

**What changed:** Node's `write()` returns a boolean (backpressure signal), not the stream, so it doesn't chain. Java's `append()` returns the `Writer` itself, and quietly writes `"null"` for `null`.

## 2. Overwrite vs append mode

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-writer-${process.pid}.txt`);
fs.writeFileSync(p, "first\n");          // truncates / creates
fs.writeFileSync(p, "second\n");         // truncates again
fs.appendFileSync(p, "third\n");         // keeps what's there
console.log(JSON.stringify(fs.readFileSync(p, "utf8"))); // "second\nthird\n"
fs.rmSync(p);
```

**Java**
```java
import java.nio.charset.StandardCharsets;

File f = File.createTempFile("jv-writer-", ".txt");
try (Writer w = new FileWriter(f, StandardCharsets.UTF_8)) { w.write("first\n"); }
try (Writer w = new FileWriter(f, StandardCharsets.UTF_8)) { w.write("second\n"); }       // truncates
try (Writer w = new FileWriter(f, StandardCharsets.UTF_8, true)) { w.write("third\n"); }  // append = true
System.out.println(Files.readString(f.toPath()).equals("second\nthird\n"));              // true
f.delete();
```

**What changed:** same two modes. Node picks them by function name or flag (`"w"` / `"a"`); Java by a `boolean` constructor argument (or `StandardOpenOption.APPEND` with `Files.writeString`).

## 3. Line separators

**JavaScript**
```js
import os from "node:os";
console.log(JSON.stringify(os.EOL)); // "\n" on macOS/Linux, "\r\n" on Windows
```

**Java**
```java
System.out.println(System.lineSeparator().equals("\n") ? "LF" : "CRLF"); // LF on macOS/Linux, CRLF on Windows

StringWriter sw = new StringWriter();
try (BufferedWriter bw = new BufferedWriter(sw)) {
    bw.write("Ravi");
    bw.newLine();                                // writes System.lineSeparator()
}
System.out.println(sw.toString().length());      // 5 on macOS/Linux
```

**What changed:** nothing conceptually; `"\n"` in both is fine when you *want* Unix line endings.

## 4. Formatted writing into memory

**JavaScript**
```js
import { format } from "node:util";

const lines = [];
lines.push(format("%s scored %d", "Asha", 91));
lines.push(`${"Ravi"} scored ${78}`);
console.log(lines.join("\n"));
// Asha scored 91
// Ravi scored 78
```

**Java**
```java
StringWriter sw = new StringWriter();
try (PrintWriter pw = new PrintWriter(sw)) {
    pw.printf("%s scored %d%n", "Asha", 91);
    pw.println("Ravi scored " + 78);
}
System.out.print(sw);
// Asha scored 91
// Ravi scored 78
```

**What changed:** JS builds strings with template literals / `util.format`; Java wraps a `StringWriter` in a `PrintWriter` to get `printf`/`println`. `PrintWriter` swallows `IOException`s — check `checkError()` when writing to real files.

## 5. Writing after close

**JavaScript**
```js
import { Writable } from "node:stream";

const ws = new Writable({ write(_c, _e, done) { done(); } });
ws.end("last");
ws.on("error", (e) => console.log(e.code)); // ERR_STREAM_WRITE_AFTER_END
ws.write("too late");
```

**Java**
```java
Path p = Files.createTempFile("jv-closed-", ".txt");
Writer w = Files.newBufferedWriter(p);
w.write("last");
w.close();                                    // flushes, then closes
try {
    w.write("too late");
} catch (IOException e) {
    System.out.println(e.getMessage());       // Stream closed
} finally {
    Files.delete(p);
}
```

**What changed:** Node reports the mistake as an `'error'` event; Java throws a checked `IOException` from the `write()` call itself.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Base class | `Writable` | abstract `Writer` |
| Chain calls | no (`write` returns boolean) | `append(...)` returns the writer |
| Append to file | `appendFileSync` / `"a"` flag | `FileWriter(f, true)` |
| Line break | `os.EOL` | `System.lineSeparator()` / `newLine()` |
| Build text | template literal / `util.format` | `StringWriter` + `PrintWriter` |
| Write after close | `'error'` event | `IOException` |
