# Variables — JavaScript vs Java

> Companion to [07-variables.md](../../geeksforgeeks-notes/01-basics/07-variables.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Declare | `let x = 1` / `const` / `var` | `int x = 1;` or `var x = 1;` |
| Type of a variable | whatever it holds now | fixed at compile time |
| Read before assigning | `undefined` (or TDZ error for `let`) | compile error for locals |
| Constant | `const` | `final` |
| Shadow a name in an inner block | ✅ allowed | ❌ for locals |
| Function-scoped `var` | ✅ (`var`) | ❌ — everything is block-scoped |
| Class fields | `name;` / `static count = 0;` | `String name;` / `static int count;` (with defaults) |

## 1. Declare, assign, reassign

**JavaScript**
```js
let age;              // undefined until assigned
console.log(age);     // undefined
age = 21;
age = age + 1;
age = "twenty-two";   // a different type is fine
console.log(age);     // twenty-two
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        int age;
        // System.out.println(age);   // ❌ variable age might not have been initialized
        age = 21;
        age = age + 1;
        // age = "twenty-two";        // ❌ incompatible types: String cannot be converted to int
        System.out.println(age);      // 22
    }
}
```

**What changed:** a Java local has no `undefined` state — the compiler proves it's assigned before use, and its type never changes.

## 2. `const` vs `final`

**JavaScript**
```js
const PASS_MARK = 40;
try {
  PASS_MARK = 35;                     // TypeError at runtime
} catch (e) {
  console.log(e.name);                // TypeError
}
const names = ["Asha"];
names.push("Ravi");                   // the array itself can change
console.log(names);                   // [ 'Asha', 'Ravi' ]
```

**Java**
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static final double PASS_MARK = 40.0;   // class constant

    public static void main(String[] args) {
        // PASS_MARK = 35;                  // ❌ cannot assign a value to final variable PASS_MARK
        final List<String> names = new ArrayList<>(List.of("Asha"));
        names.add("Ravi");                  // the list itself can change
        System.out.println(names);          // [Asha, Ravi]
        // names = new ArrayList<>();       // ❌ cannot assign a value to final variable names
    }
}
```

**What changed:** same rule — only the *binding* is frozen, not the object — but Java reports it at compile time.

## 3. `let` vs Java `var`

**JavaScript**
```js
let total = 10 + 2.5;
total = "done";                 // allowed
console.log(typeof total);      // string
```

**Java**
```java
var total = 10 + 2.5;           // inferred as double, locked forever
// total = "done";              // ❌ incompatible types: String cannot be converted to double
var names = new ArrayList<String>();
names.add("Meera");
System.out.println(names + " " + total); // [Meera] 12.5
// var x;                       // ❌ cannot infer type for local variable x (needs an initializer)
```

**What changed:** Java's `var` only saves typing — the variable is still statically typed. It works only for locals with an initializer.

## 4. Scope and shadowing

**JavaScript**
```js
function demo() {
  let bonus = 1;
  if (true) {
    let bonus = 5;               // a NEW variable that shadows the outer one
    var leaked = "var ignores blocks";
    console.log(bonus);          // 5
  }
  console.log(bonus, leaked);    // 1 var ignores blocks
}
demo();
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        int bonus = 1;
        if (bonus > 0) {
            // int bonus = 5;      // ❌ variable bonus is already defined in method main(String[])
            int extra = 5;         // block-scoped
            System.out.println(bonus + extra);  // 6
        }
        // System.out.println(extra);          // ❌ cannot find symbol
        System.out.println(bonus);             // 1
    }
}
```

**What changed:** Java forbids redeclaring a local name inside a nested block, and has no function-scoped `var` — every local lives until its closing `}`.

## 5. Instance and static fields

**JavaScript**
```js
class Student {
  static count = 0;      // one copy for the class
  name;                  // undefined until set
  score = 0;
  constructor(name, score) {
    if (name !== undefined) this.name = name;
    if (score !== undefined) this.score = score;
    Student.count++;
  }
}
const blank = new Student();
new Student("Asha", 85);
console.log(blank.name, blank.score, Student.count); // undefined 0 2
```

**Java**
```java
class Student {
    static int count = 0;    // one copy for the class
    String name;             // default null
    int score;               // default 0

    Student() { count++; }
    Student(String name, int score) {
        this.name = name;    // parameter shadows the field → use this.
        this.score = score;
        count++;
    }
}
Student blank = new Student();
new Student("Asha", 85);
System.out.println(blank.name + " " + blank.score + " " + Student.count); // null 0 2
```

**What changed:** Java fields always get a default (`0`, `false`, `null`) even without an initializer; locals never do.

## 6. Copying values vs copying references

**JavaScript**
```js
let x = 5;
let y = x;
y++;
console.log(x, y);        // 5 6
const a = [1, 2];
const b = a;              // same array, two names
b[0] = 99;
console.log(a[0]);        // 99
```

**Java**
```java
int x = 5;
int y = x;
y++;
System.out.println(x + " " + y);  // 5 6
int[] a = {1, 2};
int[] b = a;                       // same array, two names
b[0] = 99;
System.out.println(a[0]);          // 99
```

**What changed:** nothing — primitives are copied, objects/arrays are shared through references in both languages.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Declare | `let x = 1` | `int x = 1;` / `var x = 1;` |
| Change type later | ✅ | ❌ |
| Use before assign | `undefined` | compile error |
| Constant | `const` (runtime TypeError) | `final` (compile error) |
| Inferred type | always dynamic | `var` = static, inferred once |
| Inner-block shadowing | ✅ | ❌ for locals |
| Function-scoped variable | `var` | none |
| Field defaults | `undefined` | `0` / `false` / `null` |
| Shared class field | `static count = 0` | `static int count;` |
