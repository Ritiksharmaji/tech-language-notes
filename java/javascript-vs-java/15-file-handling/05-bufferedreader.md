# BufferedReader — JavaScript vs Java

> Companion to [05-bufferedreader.md](../../geeksforgeeks-notes/15-file-handling/05-bufferedreader.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Read a file line by line | `readline.createInterface({ input: fs.createReadStream(p) })` | `BufferedReader.readLine()` |
| End of lines | the `for await` loop ends | `readLine()` returns `null` |
| Lazy sequence of lines | async iterator (`for await`) | `br.lines()` (`Stream<String>`) |
| Default buffer | 64 KiB (`highWaterMark` of `fs.createReadStream`) | 8192 chars |
| Keyboard input | `readline` on `process.stdin` | `new BufferedReader(new InputStreamReader(System.in))` |
| Parse numbers | `Number(x)` / `parseInt` | `Integer.parseInt(x)` |

## 1. Line by line from a file

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

const p = path.join(os.tmpdir(), `jv-br-${process.pid}.txt`);
fs.writeFileSync(p, "Asha,91\nRavi,78\nMeena,85\n");
const rl = readline.createInterface({ input: fs.createReadStream(p), crlfDelay: Infinity });
let n = 0;
for await (const line of rl) console.log(++n, line);
fs.rmSync(p);
// 1 Asha,91
// 2 Ravi,78
// 3 Meena,85
```

**Java**
```java
Path p = Files.createTempFile("jv-br-", ".txt");
Files.writeString(p, "Asha,91\nRavi,78\nMeena,85\n");
try (BufferedReader br = Files.newBufferedReader(p)) {     // UTF-8 by default
    String line;
    int n = 0;
    while ((line = br.readLine()) != null) {                // null = end of file
        System.out.println(++n + " " + line);
    }
} finally {
    Files.delete(p);
}
// 1 Asha,91
// 2 Ravi,78
// 3 Meena,85
```

**What changed:** Node needs two pieces (a byte stream + `readline`) and an async loop; Java's `BufferedReader` does buffering and line splitting in one blocking object.

## 2. Line terminators are stripped

**JavaScript**
```js
import { Readable } from "node:stream";
import readline from "node:readline";

const rl = readline.createInterface({ input: Readable.from(["a\r\nb\rc\nd"]), crlfDelay: Infinity });
const lines = [];
for await (const line of rl) lines.push(line);
console.log(JSON.stringify(lines)); // ["a","b","c","d"]
```

**Java**
```java
try (BufferedReader br = new BufferedReader(new StringReader("a\r\nb\rc\nd"))) {
    List<String> lines = new ArrayList<>();
    String line;
    while ((line = br.readLine()) != null) lines.add(line);
    System.out.println(lines);         // [a, b, c, d]
}
```

**What changed:** both accept `\n`, `\r\n` and a lone `\r`, and neither keeps the terminator. The last line counts even without a trailing newline.

## 3. Lines as a lazy sequence

**JavaScript**
```js
import { Readable } from "node:stream";
import readline from "node:readline";

const rl = readline.createInterface({ input: Readable.from(["Asha,91\nRavi,78\nMeena,85\n"]) });
let total = 0;
for await (const line of rl) {
  const score = Number(line.split(",")[1]);
  if (score > 80) total += score;
}
console.log(total); // 176
```

**Java**
```java
try (BufferedReader br = new BufferedReader(new StringReader("Asha,91\nRavi,78\nMeena,85\n"))) {
    int total = br.lines()                                  // Stream<String>, read lazily
            .mapToInt(l -> Integer.parseInt(l.split(",")[1]))
            .filter(s -> s > 80)
            .sum();
    System.out.println(total);                              // 176
}
```

**What changed:** JS loops with `for await` (or uses async-iterator helpers); Java turns the lines into a `Stream` and uses `map`/`filter`/`sum`. Both read on demand, not all at once.

## 4. Buffering: why it's fast

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-buf-${process.pid}.txt`);
fs.writeFileSync(p, "x".repeat(200_000));
let chunks = 0;
for await (const chunk of fs.createReadStream(p)) chunks++;   // 64 KiB per chunk
console.log(chunks);                                          // 4
let small = 0;
for await (const chunk of fs.createReadStream(p, { highWaterMark: 1024 })) small++;
console.log(small);                                           // 196
fs.rmSync(p);
```

**Java**
```java
// count how many times the buffer goes back to the source
class CountingReader extends FilterReader {
    int calls;
    CountingReader(Reader in) { super(in); }
    @Override public int read(char[] b, int off, int len) throws IOException { calls++; return super.read(b, off, len); }
}

CountingReader src = new CountingReader(new StringReader("x".repeat(200_000)));
try (BufferedReader br = new BufferedReader(src)) {        // 8192-char buffer
    while (br.read() != -1) { }                             // 200 000 single-char reads...
}
System.out.println(src.calls);                              // 26  ...but only 26 trips to the source
```

**What changed:** Node streams are *always* chunked (you tune `highWaterMark`); in Java a raw `Reader` may hit the source on every `read()`, so you add `BufferedReader` yourself.

## 5. Parsing input by hand (contest style)

**JavaScript**
```js
// input normally comes from process.stdin; a string stands in for it here
const input = "3\n10 20 30\n";
const [first, second] = input.trim().split("\n");
const n = Number(first);
const nums = second.split(" ").map(Number);
console.log(n, nums.reduce((a, b) => a + b, 0)); // 3 60
```

**Java**
```java
// normally: new BufferedReader(new InputStreamReader(System.in))
BufferedReader br = new BufferedReader(new StringReader("3\n10 20 30\n"));
int n = Integer.parseInt(br.readLine().trim());
StringTokenizer st = new StringTokenizer(br.readLine());
int sum = 0;
while (st.hasMoreTokens()) sum += Integer.parseInt(st.nextToken());
System.out.println(n + " " + sum);                       // 3 60
```

**What changed:** same "read lines, split, parse" recipe. Java's `Integer.parseInt("x")` throws `NumberFormatException`; JS's `Number("x")` quietly gives `NaN`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Line reader | `readline` + read stream | `BufferedReader.readLine()` |
| End signal | loop finishes | `null` |
| Stream of lines | `for await` | `lines()` |
| Buffer | always on (64 KiB chunks) | opt-in wrapper (8192 chars) |
| Bad number | `NaN` | `NumberFormatException` |
