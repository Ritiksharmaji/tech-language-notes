# Identifiers in Java

**Source:** https://www.geeksforgeeks.org/java/java-identifiers/
**Date studied:** 2026-12-08

## Key points
- An **identifier** is any name *you* choose: class, interface, enum, record, method, variable, parameter, package, label.
  - In `public class Main { public static void main(String[] args) { int x = 9; } }` the identifiers are `Main`, `main`, `String`, `args`, `x`. (`String` is an identifier too — it's a class name, not a keyword.)
- **Rules** (enforced by the compiler):

| Rule | OK | Not OK |
|---|---|---|
| Allowed chars: letters, digits, `_`, `$` (Unicode letters count) | `total_1`, `$price`, `naïve`, `नाम` | `first-name`, `a+b`, `user@id`, `#tag` |
| Cannot start with a digit | `x1`, `_1st` | `1st`, `2ndPlace` |
| No spaces | `myScore` | `my score` |
| Not a reserved keyword | `klass`, `clazz` | `class`, `int`, `for` |
| Not a literal `true` / `false` / `null` | `isTrue` | `true`, `null` |
| Not a lone `_` (error since Java 9) | `_x`, `__` | `_` |
| Case-sensitive | `count`, `Count`, `COUNT` are 3 different names | — |
| No length limit | `numberOfStudentsInTheClass` | — |

- Reserved words: the article says 53 total (50 keywords + 3 literals). Counts vary by version and by whether `_` and `const`/`goto` are counted — see the Keywords note. `const` and `goto` are reserved even though they do nothing.
- **Contextual keywords** (my addition) like `var`, `record`, `yield`, `sealed`, `permits`, `module` **can** still be identifiers in most places (`int record = 5;` compiles) — but `var` can't be a **type** name (`class var {}` is an error since Java 10).
- `$` is legal but reserved by convention for **compiler-generated** names (e.g. `Outer$Inner.class`) — avoid it (my addition).
- **Naming conventions** (not enforced, but everyone follows them — my addition):

| Element | Convention | Example |
|---|---|---|
| Class / interface / enum / record | PascalCase noun | `StudentRecord`, `Comparable` |
| Method | camelCase verb | `calculateTotal()`, `isEmpty()` |
| Variable / parameter | camelCase | `totalMarks`, `ashaAge` |
| Constant (`static final`) | UPPER_SNAKE_CASE | `MAX_SIZE`, `PI` |
| Package | all lowercase, reverse domain | `com.example.billing` |
| Type parameter | single capital | `T`, `E`, `K`, `V` |
| Boolean | `is`/`has`/`can` prefix | `isValid`, `hasNext` |

- Good identifiers describe intent: `daysUntilDue` beats `d`. Single letters are fine only for loop counters / lambdas.

## Example
```java
public class Main {
    static final int MAX_STUDENTS = 30;   // constant: UPPER_SNAKE_CASE

    public static void main(String[] args) {
        int count = 1;
        int Count = 2;        // different variable: identifiers are case-sensitive
        int COUNT = 3;
        System.out.println(count + Count + COUNT);   // 6

        // legal (but some are bad style)
        int _score = 70;
        int $bonus = 5;       // legal, but $ is meant for generated code
        int score2 = 80;
        String नाम = "Asha"; // Unicode letters are allowed
        System.out.println(_score + $bonus + score2); // 155
        System.out.println(नाम);                       // Asha

        // contextual keywords can still be variable names
        int record = 10;
        String yield = "ok";
        var var = "var as a variable name compiles"; // type inference + name 'var'
        System.out.println(record + " " + yield);      // 10 ok
        System.out.println(var);                       // var as a variable name compiles

        System.out.println(isAdult(21));               // true
        System.out.println("max = " + MAX_STUDENTS);   // max = 30

        // ❌ int 2nd = 2;          error: not a statement  (starts with a digit)
        // ❌ int first-name = 1;   error: ';' expected     ('-' not allowed)
        // ❌ int class = 1;        error: not a statement  (keyword)
        // ❌ int _ = 1;            error: as of release 9, '_' is a keyword, and may not be used as an identifier
        // ❌ boolean true = false; error: not a statement  (literal)
    }

    static boolean isAdult(int ageInYears) {           // camelCase method + parameter
        return ageInYears >= 18;
    }
}
```

## Common mistakes / gotchas
- Using `-` in names (habit from CSS/URLs): `first-name` is parsed as `first - name`.
- Two variables differing only by case (`count` / `Count`) compile but are a readability bug waiting to happen.
- Naming a class after a JDK class (`String`, `List`, `Object`) shadows it → confusing errors like `incompatible types: String cannot be converted to String`.
- Using `_` alone as a name: fine in Java 8 (warning), error in 9+. Java 22+ uses `_` for *unnamed* variables instead.
- Compiler messages for bad identifiers are often vague (`not a statement`, `';' expected`) — when you see them on a declaration line, check the name.
- Non-ASCII identifiers work but make the code hard to type and share; stick to ASCII in real projects.

## My doubts / to revisit
- [ ] What exact characters does `Character.isJavaIdentifierStart` / `isJavaIdentifierPart` accept?
- [ ] Java 22 unnamed variables `_` — try `catch (Exception _)` once on a newer JDK.
