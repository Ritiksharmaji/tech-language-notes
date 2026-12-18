# Packages — JavaScript vs Java

> Companion to [09-packages.md](../../geeksforgeeks-notes/05-oop-concepts/09-packages.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (ES modules) | Java (packages) |
|---|---|---|
| Unit of grouping | one **file** = one module | a **package** = a folder of many files |
| Declared by | nothing — the file path is the module | `package com.asha.shop;` first line |
| Naming | relative paths / npm names | reverse domain, lowercase: `com.asha.shop` |
| Make something visible | `export` | `public` |
| Hidden by default | anything not exported (module-private) | no modifier = **package-private** |
| Bring it in | `import { x } from "./file.js"` | `import com.asha.shop.Invoice;` |
| Rename on import | `import { x as y }` | ❌ — use the fully-qualified name |
| Built-ins | global (`Math`, `JSON`) + `node:` modules | `java.lang` auto-imported, rest via `import` |

## 1. Using built-in code

**JavaScript**
```js
import { join } from "node:path";     // a named export from a built-in module
import * as os from "node:os";        // the whole module as a namespace object

console.log(join("notes", "java"));   // notes/java
console.log(typeof os.tmpdir);        // function
console.log(Math.max(2, 7));          // 7 — Math is a global, no import
```

**Java**
```java
// no-run
import java.util.List;                 // one type from a package
import java.util.*;                    // every type in java.util (not its subpackages)

List<String> names = List.of("Asha", "Ravi");
System.out.println(Math.max(2, 7));    // Math lives in java.lang — imported automatically
```

```java
// jshell already imports java.util.* etc., so the same code runs as-is:
List<String> names = List.of("Asha", "Ravi");
System.out.println(names.size());      // 2
System.out.println(Math.max(2, 7));    // 7
var today = java.time.LocalDate.of(2026, 1, 5);   // fully-qualified, no import needed
System.out.println(today.getYear());   // 2026
```

**What changed:** JS imports *things a file exports*; Java imports *type names from a package*. An import in Java only saves typing — it loads nothing; the fully-qualified name always works.

## 2. Declaring where your code lives

**JavaScript**
```js
// A module has no "package" line — its identity is its file path/URL.
console.log(import.meta.url.startsWith("file://")); // true
console.log(import.meta.url.endsWith(".mjs"));      // true
```

**Java**
```java
package com.asha.shop;          // must be the first statement (before imports)

public class Main {
    public static void main(String[] args) {
        System.out.println(Main.class.getName());               // com.asha.shop.Main
        System.out.println(Main.class.getPackageName());        // com.asha.shop
        System.out.println(String.class.getPackageName());      // java.lang
    }
}
```

**What changed:** Java writes the namespace into the source and expects the folder to match: `src/com/asha/shop/Main.java`. The class's real name becomes `com.asha.shop.Main` — that's what `java -cp out com.asha.shop.Main` needs.

## 3. Name clashes — alias vs fully-qualified name

**JavaScript**
```js
import { basename as pathBase } from "node:path";   // rename to avoid a clash
const basename = (s) => s.toUpperCase();            // our own function with the same name

console.log(pathBase("/notes/java.md")); // java.md
console.log(basename("asha"));           // ASHA
```

**Java**
```java
// java.util.Date and java.sql.Date share a simple name — Java has no "import as"
java.util.Date now = new java.util.Date(0);
java.sql.Date day = java.sql.Date.valueOf("2026-01-05");
System.out.println(now.getClass().getName());   // java.util.Date
System.out.println(day.getClass().getName());   // java.sql.Date
// import java.util.*; import java.sql.*;  then just "Date" → ❌ reference to Date is ambiguous
```

**What changed:** JS renames at the import; Java can import only one of them by its simple name and must spell out the other in full.

## 4. Visibility — `export` vs `public` / package-private

**JavaScript**
```js
import { writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "pkg-"));
const file = join(dir, "billing.mjs");
writeFileSync(file, `
  const TAX = 0.18;                         // not exported → private to this file
  export function total(amount) { return amount + amount * TAX; }
`);

const billing = await import(pathToFileURL(file).href);
console.log(billing.total(100)); // 118
console.log(billing.TAX);        // undefined — not exported
rmSync(dir, { recursive: true });
```

**Java**
```java
// no-run
// file: com/asha/shop/billing/Invoice.java
package com.asha.shop.billing;

public class Invoice {                               // visible everywhere
    public static double total(double amount) { return amount + TaxRules.tax(amount); }
}

class TaxRules {                                     // no modifier → package-private
    static double tax(double amount) { return amount * 0.18; }
}

// file: com/asha/shop/App.java  (a DIFFERENT package: com.asha.shop)
// import com.asha.shop.billing.Invoice;   ✅
// import com.asha.shop.billing.TaxRules;  ❌ TaxRules is not public in com.asha.shop.billing; cannot be accessed from outside package
```

**What changed:** JS hides per **file**; Java hides per **package** (all files in the same folder share package-private members). A sub-folder is a *different* package — `com.asha.shop` can't see `com.asha.shop.billing`'s package-private classes.

## 5. Access modifiers — Java has four levels, JS has two

**JavaScript**
```js
class Account {
  #pin = 1234;                 // private to the class
  owner = "Asha";              // public
  checkPin(p) { return p === this.#pin; }
}
const acc = new Account();
console.log(acc.owner, acc.checkPin(1234)); // Asha true
console.log(acc.pin);                       // undefined — #pin is not reachable
```

**Java**
```java
class Account {
    private int pin = 1234;       // this class only
    String branch = "Pune";       // package-private: same package only
    protected String type = "SB"; // same package + subclasses elsewhere
    public String owner = "Asha"; // everyone
    boolean checkPin(int p) { return p == pin; }
}
Account acc = new Account();
System.out.println(acc.owner + " " + acc.checkPin(1234)); // Asha true
System.out.println(acc.branch);                           // Pune — we're in the same (unnamed) package
// acc.pin  → ❌ pin has private access in Account
```

**What changed:** JS has public and `#private` (plus module scope). Java adds package-private and `protected`, both tied to packages.

## 6. Building and running

**JavaScript**
```bash
node src/app.mjs            # Node follows the import paths itself
```

**Java**
```bash
javac -d out $(find src -name "*.java")   # compiles into out/com/asha/shop/...
java -cp out com.asha.shop.App            # run by fully-qualified class name
jar --create --file shop.jar --main-class com.asha.shop.App -C out .
java -jar shop.jar
```

**What changed:** Node resolves files at run time from import paths; Java compiles to `.class` files laid out by package and finds them through the **classpath**.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Grouping | module = file | package = folder namespace |
| Declare | implicit (file path) | `package a.b.c;` first line, folder must match |
| Expose | `export` | `public` |
| Hide | don't export / `#private` | `private`, package-private (default) |
| Extra level | — | `protected` (package + subclasses) |
| Import one thing | `import { x } from "m"` | `import a.b.X;` |
| Import all | `import * as m from "m"` (namespace object) | `import a.b.*;` (types only, no subpackages) |
| Rename | `as` | not possible — fully-qualified name |
| Static members | `import { max } from ...` | `import static java.lang.Math.max;` |
| Run | `node file.mjs` | `java -cp out pkg.Main` / `java -jar` |
| Above packages | npm packages | modules (`module-info.java`, Java 9) |
