# Input/Output — JavaScript vs Java

> Companion to [04-input-output.md](../../geeksforgeeks-notes/01-basics/04-input-output.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Print with newline | `console.log(x)` | `System.out.println(x)` |
| Print without newline | `process.stdout.write(s)` | `System.out.print(x)` |
| Formatted output | template literals, `padStart`, `toFixed` | `printf("%5d %.2f%n", ...)`, `"...".formatted(...)` |
| Errors | `console.error` | `System.err.println` |
| Read typed values | read text, then `Number(...)` yourself | `Scanner`: `nextInt()`, `nextDouble()`, `next()`... |
| Read lines fast | `node:readline` | `BufferedReader.readLine()` |
| Input is | asynchronous (events / `for await`) | blocking (the call waits for input) |

## 1. Printing

**JavaScript**
```js
process.stdout.write("no newline, ");
console.log("then newline");          // no newline, then newline
console.log("Asha", 21, true);        // Asha 21 true   (spaces added between arguments)
console.log();                        // (blank line)
```

**Java**
```java
System.out.print("no newline, ");
System.out.println("then newline");   // no newline, then newline
System.out.println("Asha" + " " + 21 + " " + true); // Asha 21 true  (println takes ONE argument)
System.out.println();                 // (blank line)
```

**What changed:** `println` accepts a single value, so you build the string with `+`; there's no automatic spacing between arguments.

## 2. Formatting numbers and text

**JavaScript**
```js
const n = 42;
console.log(`[${String(n).padStart(5)}][${String(n).padEnd(5)}][${String(n).padStart(5, "0")}]`);
// [   42][42   ][00042]
console.log((3.14159).toFixed(2));                    // 3.14
console.log(`${"Ravi"} has ${90}%`);                  // Ravi has 90%
console.log((1234567).toLocaleString("en-US"));       // 1,234,567
```

**Java**
```java
int n = 42;
System.out.printf("[%5d][%-5d][%05d]%n", n, n, n);    // [   42][42   ][00042]
System.out.printf("%.2f%n", 3.14159);                 // 3.14
System.out.println("%s has %d%%".formatted("Ravi", 90)); // Ravi has 90%
System.out.println(String.format(Locale.US, "%,d", 1234567)); // 1,234,567
```

**What changed:** Java uses C-style format specifiers in one string; `printf` adds **no** newline, so end with `%n`, and a literal `%` is `%%`.

## 3. Standard error

**JavaScript**
```js
console.log("normal output");          // normal output
console.error("this goes to stderr");  // (on the error stream)
```

**Java**
```java
System.out.println("normal output");          // normal output
System.err.println("this goes to stderr");    // (on the error stream)
```

**What changed:** nothing — in both, `> out.txt` redirects only standard output; errors still reach the screen.

## 4. Reading typed values — split + convert vs `Scanner`

**JavaScript**
```js
// Pretend this is what the user typed.
const typed = "Asha 21\nBengaluru India\n88.5 true\n";
const lines = typed.split("\n");
const [name, ageText] = lines[0].split(" ");
const age = Number(ageText);
const city = lines[1];
const [marksText, passedText] = lines[2].split(" ");
console.log(`${name} (${age}) from ${city}`);                         // Asha (21) from Bengaluru India
console.log(`marks=${Number(marksText)} passed=${passedText === "true"}`); // marks=88.5 passed=true
```

**Java**
```java
String typed = """
        Asha 21
        Bengaluru India
        88.5 true
        """;
Scanner sc = new Scanner(typed).useLocale(Locale.US);
String name = sc.next();           // "Asha"
int age = sc.nextInt();            // 21 — leaves the "\n" behind!
String leftover = sc.nextLine();   // ""  — the classic trap
String city = sc.nextLine();       // "Bengaluru India"
double marks = sc.nextDouble();
boolean passed = sc.nextBoolean();
System.out.println("leftover=[" + leftover + "]");             // leftover=[]
System.out.printf("%s (%d) from %s%n", name, age, city);      // Asha (21) from Bengaluru India
System.out.printf("marks=%.1f passed=%b%n", marks, passed);    // marks=88.5 passed=true
sc.close();
```

**What changed:** JS has no `Scanner` — you get text and convert it yourself. `Scanner` parses tokens for you, but mixing `nextInt()` with `nextLine()` leaves an empty line to swallow, a trap JS doesn't have.

## 5. Reading line by line

**JavaScript**
```js
import readline from "node:readline";
import { Readable } from "node:stream";

// any stream works: process.stdin for the keyboard, a string stream here
const rl = readline.createInterface({ input: Readable.from(["3\n10 20 30\n"]) });
const lines = [];
for await (const line of rl) lines.push(line);     // asynchronous
const count = Number(lines[0]);
const sum = lines[1].trim().split(/\s+/).slice(0, count).map(Number).reduce((a, b) => a + b, 0);
console.log(`sum of ${count} numbers = ${sum}`);   // sum of 3 numbers = 60
```

**Java**
```java
try (BufferedReader br = new BufferedReader(new StringReader("3\n10 20 30\n"))) {
    int count = Integer.parseInt(br.readLine().trim());      // blocking: waits for a line
    String[] parts = br.readLine().trim().split("\\s+");
    int sum = 0;
    for (int i = 0; i < count; i++) sum += Integer.parseInt(parts[i]);
    System.out.println("sum of " + count + " numbers = " + sum); // sum of 3 numbers = 60
    System.out.println("next line: " + br.readLine());           // next line: null
} catch (IOException e) {          // checked exception: must be caught or declared
    System.out.println("read failed: " + e.getMessage());
}
```

**What changed:** Node reads input **asynchronously** (`for await`, events); Java's `readLine()` simply **blocks**. Java also forces you to handle `IOException`, and end of input is `null`.

## 6. Reading from the real keyboard

**JavaScript**
```js
// no-run  (waits for the keyboard)
import readline from "node:readline/promises";
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const name = await rl.question("Your name? ");
console.log(`Hi, ${name}`);
rl.close();
```

**Java**
```java
// no-run  (waits for the keyboard)
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);   // ONE Scanner for the whole program
        System.out.print("Your name? ");
        String name = in.nextLine();
        System.out.println("Hi, " + name);
        // don't close it early: closing it also closes System.in for good
    }
}
```

**What changed:** Java waits on `nextLine()` with no `await`; and closing a `Scanner(System.in)` closes the keyboard stream permanently.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Print line | `console.log(a, b)` | `System.out.println(a + " " + b)` |
| Print, no newline | `process.stdout.write` | `System.out.print` |
| Format | `` `${x}` ``, `padStart`, `toFixed(2)` | `printf("%5d %.2f%n")`, `formatted` |
| Error output | `console.error` | `System.err.println` |
| Parse a number | `Number("21")` → `NaN` if bad | `Integer.parseInt("21")` → exception if bad |
| Read lines | `readline` + `for await` | `BufferedReader.readLine()` (blocks) |
| Read typed tokens | split + convert | `Scanner.nextInt()` etc. |
| End of input | stream ends / `close` event | `readLine()` returns `null` |
