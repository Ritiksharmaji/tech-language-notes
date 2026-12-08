# Packages in Java

**Source:** https://www.geeksforgeeks.org/java/packages-in-java/
**Date studied:** 2026-12-08

## Key points
- A **package** is a namespace that groups related classes, interfaces, enums and records — like a folder for types.
- Why: avoid **name clashes** (`java.util.Date` vs `java.sql.Date`), organise code, and control access (**package-private** visibility).
- **Built-in packages** (a few):

| Package | Contains |
|---|---|
| `java.lang` | `String`, `Math`, `Object`, `System`, wrappers — **imported automatically** |
| `java.util` | collections, `Random`, `Scanner`, `Optional` |
| `java.io` / `java.nio.file` | streams, readers/writers / `Path`, `Files` |
| `java.time` | `LocalDate`, `Duration` … (my addition — the modern date API) |
| `java.net` | sockets, URLs, `HttpClient` (`java.net.http`) |
| `java.awt`, `javax.swing` | old desktop GUI |

- **User-defined package:** first statement of the file (before imports):
  ```java
  package com.asha.shop.billing;
  ```
- **Naming convention:** all lowercase, reverse domain name: `com.company.project.module`. `java.*` is reserved.
- **Folder must match the package** (javac/IDE convention): `com/asha/shop/billing/Invoice.java`.
- Multi-file layout:
  ```text
  project/
  └── src/
      └── com/asha/shop/
          ├── App.java                 // package com.asha.shop;  import com.asha.shop.billing.Invoice;
          └── billing/
              ├── Invoice.java         // package com.asha.shop.billing;  public class Invoice
              └── TaxRules.java        // package com.asha.shop.billing;  class TaxRules (package-private)
  ```
- **Compile & run** from `project/`:
  ```bash
  javac -d out $(find src -name "*.java")    # -d creates out/com/asha/shop/... folders
  java -cp out com.asha.shop.App             # run by FULLY-QUALIFIED class name
  jar --create --file shop.jar --main-class com.asha.shop.App -C out .
  java -jar shop.jar
  ```
- **Ways to use a class from another package:**

| Way | Example | Note |
|---|---|---|
| Single-type import | `import java.util.List;` | preferred — explicit |
| On-demand (wildcard) import | `import java.util.*;` | imports types of that package only, **not** subpackages (`java.util.function` not included) |
| Fully-qualified name | `java.time.LocalDate.now()` | no import; use for clashes |
| Static import | `import static java.lang.Math.sqrt;` / `Math.*` | use static members without the class name |

- Imports are compile-time only — no runtime cost, they don't "load" anything.
- **Subpackages are not special:** `com.shop` and `com.shop.billing` are completely separate packages; package-private members are **not** visible between them.
- **Access modifiers vs packages:**

| Modifier | Same class | Same package | Subclass in other package | Other package |
|---|---|---|---|---|
| `private` | ✅ | ❌ | ❌ | ❌ |
| default (no keyword) | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅ (via inheritance) | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

- A **top-level** class can only be `public` or package-private; at most **one public top-level type per file**, and its name must match the file name.
- A class with no `package` line is in the **unnamed (default) package** — fine for scratch files, but such classes can't be imported by named packages.
- (my addition) **Modules (Java 9, JPMS)** sit above packages: `module-info.java` with `exports com.asha.shop.api;` — public types in non-exported packages are hidden from other modules.
- (my addition) `java Main.java` (single-file source launcher, Java 11+) allows a `package` line; the example below uses one.

## Example
```java
package com.asha.notes.packages;

import java.util.ArrayList;               // single-type import
import java.util.*;                       // on-demand import (List, Map, Random...)
import static java.lang.Math.max;         // static import of one member
import static java.lang.Math.*;           // static import of all (PI, sqrt...)

public class Main {
    public static void main(String[] args) {
        // which package am I in?
        System.out.println(Main.class.getPackageName());   // com.asha.notes.packages
        System.out.println(Main.class.getName());          // com.asha.notes.packages.Main

        // java.lang is automatic: String, Math, Integer need no import
        System.out.println(Integer.parseInt("42") + 1);    // 43

        // imported types
        List<String> names = new ArrayList<>(List.of("Asha", "Ravi"));
        Map<String, Integer> ages = new TreeMap<>(Map.of("Asha", 21, "Ravi", 23));
        System.out.println(names + " " + ages);            // [Asha, Ravi] {Asha=21, Ravi=23}

        // seeded Random from java.util -> repeatable
        Random rnd = new Random(7);
        int roll = rnd.nextInt(6) + 1;
        System.out.println(roll >= 1 && roll <= 6);        // true

        // static imports
        System.out.println(max(3, 9));                     // 9
        System.out.println(sqrt(16));                      // 4.0
        System.out.printf("%.2f%n", PI);                   // 3.14

        // fully-qualified names: no import needed, resolves clashes
        java.time.LocalDate d = java.time.LocalDate.of(2026, 12, 8);
        System.out.println(d.getDayOfWeek());              // TUESDAY
        java.util.Date utilDate = new java.util.Date(0);
        java.sql.Date sqlDate = new java.sql.Date(0);      // same simple name, different package
        System.out.println(utilDate.getClass().getName()); // java.util.Date
        System.out.println(sqlDate.getClass().getName());  // java.sql.Date

        // package-private class in the same package: accessible
        Helper h = new Helper();
        System.out.println(h.greet("Ravi"));               // Hello Ravi from com.asha.notes.packages
        System.out.println(h.secretCount);                 // 3   (package-private field)

        // which package does a JDK type come from?
        System.out.println(String.class.getPackageName()); // java.lang
        System.out.println(Optional.class.getPackageName()); // java.util
        System.out.println(java.util.function.Function.class.getPackageName()); // java.util.function
        // Function<String, String> f = s -> s;
        // ❌ error: cannot find symbol  (java.util.* does NOT include java.util.function)
    }
}

class Helper {                              // package-private: only visible inside this package
    int secretCount = 3;                    // package-private field

    String greet(String who) {
        return "Hello " + who + " from " + getClass().getPackageName();
    }
}
```

## Common mistakes / gotchas
- Folder doesn't match the `package` line → javac/IDE errors or `ClassNotFoundException` at run time.
- Running `java Main` instead of `java -cp out com.asha.shop.App` — the JVM needs the **fully-qualified** name and the classpath root (not the package folder).
- Expecting `import java.util.*` to include `java.util.function` / `java.util.stream` — it doesn't.
- Two wildcard imports with the same simple name (`java.util.*` + `java.sql.*` → `Date` is ambiguous) → `error: reference to Date is ambiguous`. Use a single-type import or the full name.
- Thinking `protected` means "subclasses only" — it also includes the whole package.
- Putting real code in the default package — it can't be imported from named packages.
- Overusing `import static ...*` — makes it unclear where `max` or `PI` came from.

## My doubts / to revisit
- [ ] JPMS modules: `module-info.java`, `exports`, `requires`, `opens` — and when to bother
- [ ] Classpath vs module path; how build tools (Maven/Gradle) lay out `src/main/java`
- [ ] Split packages across JARs — why modules forbid them
