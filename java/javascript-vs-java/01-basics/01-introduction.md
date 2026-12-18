# Introduction — JavaScript vs Java

> Companion to [01-introduction.md](../../geeksforgeeks-notes/01-basics/01-introduction.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Typing | dynamic (types live on values) | static (types live on variables, checked by `javac`) |
| How it runs | engine (V8 in Node) parses source and JIT-compiles it | `javac` → bytecode `.class` → JVM interprets + JIT-compiles |
| Entry point | top of the file, line by line | `public static void main(String[] args)` |
| Code outside a class | ✅ normal | ❌ (only in `jshell` or Java 25 compact files) |
| Objects | object literals, classes optional | everything lives in a class / record / enum |
| Portability | "runs where Node / a browser runs" | "write once, run anywhere" — runs where a JVM runs |
| Name | — | unrelated to JavaScript despite the name |

## 1. From source to running program

**JavaScript**
```bash
node app.mjs            # one step: Node reads the source, V8 compiles it in memory
```

**Java**
```bash
javac Main.java         # step 1: source  -> Main.class (bytecode)
java Main               # step 2: the JVM loads Main.class and runs main()
java Main.java          # Java 11+: both steps in one, nothing written to disk
```

**What changed:** Java adds an explicit compile step that produces portable bytecode; type errors are found there, before the program ever runs.

## 2. Entry point — top-level code vs `main`

**JavaScript**
```js
// every top-level statement runs, in order
console.log("Hello, JavaScript!");                    // Hello, JavaScript!
console.log("args given: " + process.argv.slice(2).length); // args given: 0
```

**Java**
```java
public class Main {
    public static void main(String[] args) {        // the JVM looks for exactly this
        System.out.println("Hello, Java!");          // Hello, Java!
        System.out.println("args given: " + args.length); // args given: 0
    }
}
```

**What changed:** Java code must sit inside a class, and the JVM starts at `main`. `args` holds only the user's arguments — no `node` / script path in front like `process.argv`.

## 3. Dynamic vs static typing

**JavaScript**
```js
let score = 91;
score = "ninety-one";          // fine: the variable has no fixed type
console.log(typeof score);     // string
```

**Java**
```java
int score = 91;
// score = "ninety-one";       // ❌ incompatible types: String cannot be converted to int
score = 95;
System.out.println(score);     // 95
```

**What changed:** in Java the type belongs to the variable and is checked at compile time — the TypeScript idea, but enforced by the compiler, not erased.

## 4. Classes and objects

**JavaScript**
```js
class Student {
  #name;                        // private field
  #score;
  constructor(name, score) {
    this.#name = name;
    this.#score = score;
  }
  describe() {
    return `${this.#name} scored ${this.#score} ${this.#score >= 40 ? "(pass)" : "(fail)"}`;
  }
}
console.log(new Student("Asha", 91).describe()); // Asha scored 91 (pass)
```

**Java**
```java
class Student {
    private final String name;   // type + access modifier on every field
    private final int score;

    Student(String name, int score) {   // constructor has the class's name
        this.name = name;
        this.score = score;
    }

    String describe() {
        return name + " scored " + score + (score >= 40 ? " (pass)" : " (fail)");
    }
}
System.out.println(new Student("Asha", 91).describe()); // Asha scored 91 (pass)
```

**What changed:** same idea, but fields are declared with types, privacy is a keyword (`private`) instead of `#`, and the constructor is named after the class.

## 5. Plain data — object literal vs record

**JavaScript**
```js
const marks = [{ name: "Ravi", score: 72 }, { name: "Meera", score: 38 }];
for (const m of marks) console.log(m);
// { name: 'Ravi', score: 72 }
// { name: 'Meera', score: 38 }
```

**Java**
```java
record Mark(String name, int score) {}       // Java 16+: a one-line data class

var marks = List.of(new Mark("Ravi", 72), new Mark("Meera", 38));
for (Mark m : marks) System.out.println(m);
// Mark[name=Ravi, score=72]
// Mark[name=Meera, score=38]
```

**What changed:** Java has no object literals — you declare the shape first. A `record` gives you constructor, getters (`m.name()`), `equals` and `toString` for free.

## 6. Multi-line strings

**JavaScript**
```js
const banner = `Write once,
run anywhere`;
console.log(banner);
// Write once,
// run anywhere
```

**Java**
```java
String banner = """
        Write once,
        run anywhere""";        // text block (Java 15+): common indentation is stripped
System.out.println(banner);
// Write once,
// run anywhere
```

**What changed:** text blocks are multi-line only — there is no `${...}` interpolation; use `+` or `"...".formatted(...)`.

## 7. Which version am I running?

**JavaScript**
```js
const major = Number(process.versions.node.split(".")[0]);
console.log("Node 20+:", major >= 20); // Node 20+: true
```

**Java**
```java
int feature = Runtime.version().feature();
System.out.println("Java 17+: " + (feature >= 17)); // Java 17+: true
```

**What changed:** both runtimes report their version; Java ships a new release every 6 months with LTS versions (17, 21, 25), much like Node's even-numbered LTS lines.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Run a file | `node app.mjs` | `javac Main.java` + `java Main`, or `java Main.java` |
| Start of program | first top-level line | `public static void main(String[] args)` |
| CLI arguments | `process.argv.slice(2)` | `args` |
| Types | on values, can change | on variables, fixed, compile-checked |
| Private field | `#name` | `private String name;` |
| Data object | `{ name: "Ravi" }` | `record Mark(String name, int score) {}` |
| Multi-line string | template literal | text block `"""` (no interpolation) |
| Memory | garbage collected | garbage collected |
