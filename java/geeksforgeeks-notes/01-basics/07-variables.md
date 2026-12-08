# Variables in Java

**Source:** https://www.geeksforgeeks.org/java/variables-in-java/
**Date studied:** 2026-12-08

## Key points
- A **variable** is a named slot that holds a value while the program runs. Every variable has a **type** (fixed at compile time), a **name**, a **value**, and a **scope**.
- **Declaration** → type + name: `int age;`
- **Initialization** → first value: `age = 21;` or together `int age = 21;`
- **Reassignment** → `age = 22;` replaces the old value (type stays the same).
- Multiple in one line: `int a = 1, b = 2;` (legal; one per line is more readable).
- **Local variables must be definitely assigned before use** — the compiler checks every path. (Fields get defaults; locals don't.)
- Naming rules = identifier rules (see `05-identifiers.md`): letters/digits/`_`/`$`, no leading digit, no keywords, case-sensitive, lone `_` illegal since Java 9. Convention: **camelCase**.

### Kinds of variables (my addition — the article now skips this, but it's core)

| Kind | Declared | Lifetime | Default value | Accessed via |
|---|---|---|---|---|
| **Local** (incl. parameters) | inside a method/block | until the block ends (on the stack) | none — must assign | its name, only in that block |
| **Instance** field | in class, no `static` | as long as the object lives (on the heap) | `0`, `false`, `'\u0000'`, `null` | `obj.field` |
| **Static** (class) field | in class, with `static` | as long as the class is loaded | same defaults | `ClassName.field` (one copy shared by all objects) |

- **Scope**: a variable is visible from its declaration to the end of the enclosing `{ }`. You **cannot** redeclare a local with the same name in a nested block (unlike C / JavaScript `let` shadowing) — but a local *can* shadow a field (use `this.name` to reach the field).
- **`final`** (my addition): assign exactly once → constant. `static final` + UPPER_SNAKE_CASE for real constants: `static final double GST_RATE = 0.18;`. A `final` reference can't be repointed, but the object it points to can still change (`final List<String> l` → `l.add(...)` is fine).
- **`var`** (Java 10+, my addition): local type inference — the compiler infers the type from the initializer. Still statically typed!
  - `var name = "Asha";` → `String`. `var list = new ArrayList<String>();` → `ArrayList<String>`.
  - Only for **locals with an initializer** (and for-loop variables, lambda params). Not for fields, method params, return types; not `var x;` or `var x = null;`.
- **Primitive vs reference** variables (my addition): an `int` variable holds the number itself; a `String`/`int[]`/object variable holds a **reference** (address) to an object on the heap. Copying a reference copies the arrow, not the object.

## Example
```java
import java.util.ArrayList;

public class Main {
    static int studentCount = 0;          // static (class) variable: one shared copy
    static final double PASS_MARK = 40.0; // constant

    String name;                          // instance variable: default null
    int score;                            // instance variable: default 0

    Main(String name, int score) {
        this.name = name;                 // parameter 'name' shadows the field
        this.score = score;
        studentCount++;
    }

    public static void main(String[] args) {
        // declaration, then initialization, then reassignment
        int age;
        age = 21;
        age = age + 1;
        System.out.println("age = " + age);              // age = 22

        double price = 99.5;
        String city = "Pune";
        System.out.println(city + " " + price);          // Pune 99.5

        // fields get default values, locals don't
        Main blank = new Main(null, 0);
        System.out.println(blank.name + " " + blank.score); // null 0

        Main asha = new Main("Asha", 85);
        Main ravi = new Main("Ravi", 35);
        System.out.println("students = " + studentCount); // students = 3
        System.out.println(ravi.score >= PASS_MARK);      // false

        // scope: 'bonus' only exists inside the if-block
        if (asha.score > 80) {
            int bonus = 5;
            System.out.println("with bonus: " + (asha.score + bonus)); // with bonus: 90
        }
        // System.out.println(bonus);   // ❌ error: cannot find symbol

        // var: inferred, still statically typed
        var names = new ArrayList<String>();
        names.add("Meera");
        var total = 10 + 2.5;                     // inferred as double
        System.out.println(names + " " + total);  // [Meera] 12.5
        // names = "oops";              // ❌ error: incompatible types: String cannot be converted to ArrayList<String>

        // primitive copy vs reference copy
        int x = 5;
        int y = x;
        y++;
        System.out.println(x + " " + y);          // 5 6
        int[] a = {1, 2};
        int[] b = a;                              // same array, two names
        b[0] = 99;
        System.out.println(a[0]);                 // 99

        // final reference: can't repoint, can mutate the object
        final StringBuilder sb = new StringBuilder("hi");
        sb.append("!");
        System.out.println(sb);                   // hi!
        // sb = new StringBuilder();    // ❌ error: cannot assign a value to final variable sb

        // int count; System.out.println(count); // ❌ error: variable count might not have been initialized
    }
}
```

## Common mistakes / gotchas
- Using a local before assigning it → `variable x might not have been initialized` (even if every "real" path assigns it, the compiler must be able to prove it).
- Redeclaring a name in an inner block: `int i = 0; { int i = 1; }` → `error: variable i is already defined in method main(String[])`.
- Expecting `var` to make Java dynamic — the type is locked at the first assignment.
- `var x = 10;` then `x = 10L;` → error (x is `int`). `var` with a diamond `new ArrayList<>()` infers `ArrayList<Object>`.
- Thinking `final` makes an object immutable — it only freezes the reference.
- Static vs instance confusion: changing a static field through one object changes it for all.
- Referring to an instance field from `static main` without an object → `non-static variable name cannot be referenced from a static context`.

## My doubts / to revisit
- [ ] What does "effectively final" mean and why do lambdas need it?
- [ ] Where exactly do static fields live in memory (metaspace vs heap)?
- [ ] When is `var` considered bad style (e.g. `var x = getThing();`)?
