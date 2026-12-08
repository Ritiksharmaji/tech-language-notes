# Java Exercises — Practice Questions and Solutions

**Source:** Original questions (written by me, not copied from a GfG exercise page) — topics follow sections 01–17 of these notes
**Date studied:** 2026-12-08

## Key points
- This is a practice set I wrote myself that walks through the **whole Java tutorial**: basics → methods → arrays/strings → OOP/interfaces → exceptions → regex → memory → generics → collections → Java 8 → `java.time` → threads → files → networking → JDBC (conceptual only).
- There is one section per notes folder. Each one mixes topic drills with classic interview questions (spiral matrix, `equals`/`hashCode`, `finally` puzzles, String pool, LRU cache, producer–consumer, echo server…).
- Each section goes **easy → hard**. Labels: 🟢 easy · 🟡 medium · 🔴 hard.
- How to practise:
  1. Read the task and try it in a local `Main.java`. With Java 11+ you can run a single file directly: `java Main.java` (no `javac` step needed).
  2. Only then open **Solution**.
  3. Tick the exercise in [Progress](#progress) at the bottom.
- Every solution is a **complete program** (the first class has `main`). Each one was run with Java 17 (`java Main.java`) and prints what its `//` comments say. File exercises only touch a temp folder, and the networking exercises only use `localhost`.
- JDBC (section 17) needs a real database, so its exercise is **conceptual**: it builds SQL strings to show why `PreparedStatement` matters, without connecting to anything.

---

## 1. Basics → [`../01-basics/`](../01-basics/)

### Exercise 1 — Grade with a switch expression 🟢
Write `grade(int marks)` for marks out of 100:
- 90–100 → `"A"`, 70–89 → `"B"`, 50–69 → `"C"`, below 50 → `"F"`
- anything outside 0–100 → `"invalid"`

Use the Java 14+ **switch expression** (`case ... ->`) instead of a chain of `if`s.

```java
static String grade(int marks) { /* ... */ }
```

<details><summary>Solution</summary>

```java
public class Main {
    static String grade(int marks) {
        if (marks < 0 || marks > 100) return "invalid";  // guard clause first
        return switch (marks / 10) {   // 95 / 10 = 9 (integer division)
            case 10, 9 -> "A";
            case 8, 7 -> "B";
            case 6, 5 -> "C";
            default -> "F";
        };
    }

    public static void main(String[] args) {
        System.out.println(grade(95));  // A
        System.out.println(grade(70));  // B
        System.out.println(grade(59));  // C
        System.out.println(grade(12));  // F
        System.out.println(grade(101)); // invalid
    }
}
```

Key idea: `marks / 10` on two `int`s is **integer division**, so it turns 0–100 into 0–10 buckets. A switch expression returns a value, needs no `break`, and lists several labels in one `case`.

</details>

### Exercise 2 — Predict the output: operators and types 🟡
Without running it, write down what each line prints. Then check.

```java
System.out.println(7 / 2);
System.out.println(7 / 2.0);
System.out.println(-7 % 3);
System.out.println('a' + 1);
System.out.println((char) ('a' + 1));
System.out.println("1" + 2 + 3);
System.out.println(1 + 2 + "3");
System.out.println(Integer.MAX_VALUE + 1);
System.out.println(0.1 + 0.2 == 0.3);
System.out.println((int) 3.99);
System.out.println(Math.round(-2.5));
int x = 5;
System.out.println(x++ + ++x);
```

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);                 // 3           -> int / int drops the decimals
        System.out.println(7 / 2.0);               // 3.5         -> one double makes it double division
        System.out.println(-7 % 3);                // -1          -> % keeps the sign of the left side
        System.out.println('a' + 1);               // 98          -> char is promoted to int ('a' = 97)
        System.out.println((char) ('a' + 1));      // b           -> cast back to char
        System.out.println("1" + 2 + 3);           // 123         -> left to right: "1"+2 = "12", then "123"
        System.out.println(1 + 2 + "3");           // 33          -> 1+2 = 3 first, then "3"+"3"
        System.out.println(Integer.MAX_VALUE + 1); // -2147483648 -> int overflow wraps around silently
        System.out.println(0.1 + 0.2 == 0.3);      // false       -> doubles are not exact
        System.out.println((int) 3.99);            // 3           -> casting truncates, it doesn't round
        System.out.println(Math.round(-2.5));      // -2          -> round = floor(x + 0.5)
        int x = 5;
        System.out.println(x++ + ++x);             // 12          -> 5 (then x=6) + 7 (x=7 first)
    }
}
```

Key idea: watch out for **integer division**, **overflow**, and `+` switching from addition to string joining as soon as a `String` appears. Compare doubles with a tolerance (`Math.abs(a - b) < 1e-9`), or use `BigDecimal` for money.

</details>

---

## 2. Methods → [`../02-methods/`](../02-methods/)

### Exercise 3 — Java is always pass-by-value 🟢
Predict what `main` prints after calling these methods, then check.

```java
static void change(int n, int[] arr, StringBuilder sb, String s) {
    n = 99;
    arr[0] = 99;
    sb.append(" world");
    s = s + "!";
}

static void reassign(int[] arr) {
    arr = new int[] { -1 };
}
```

<details><summary>Solution</summary>

```java
public class Main {
    static void change(int n, int[] arr, StringBuilder sb, String s) {
        n = 99;              // changes the local copy only
        arr[0] = 99;         // changes the object the copied reference points to
        sb.append(" world"); // same: mutates the shared object
        s = s + "!";         // creates a NEW String and points the local copy at it
    }

    static void reassign(int[] arr) {
        arr = new int[] { -1 }; // only the local variable now points somewhere else
    }

    public static void main(String[] args) {
        int n = 1;
        int[] arr = { 1, 2, 3 };
        StringBuilder sb = new StringBuilder("hello");
        String s = "hi";

        change(n, arr, sb, s);
        System.out.println(n);      // 1
        System.out.println(arr[0]); // 99
        System.out.println(sb);     // hello world
        System.out.println(s);      // hi

        reassign(arr);
        System.out.println(arr[0]); // 99
    }
}
```

Key idea: Java copies **the value of the variable**. For an object, that value is a reference, so the method can *mutate* the object but cannot make the caller's variable point to a different object. `String` is immutable, so "changing" it always makes a new object.

</details>

### Exercise 4 — Which overload runs? 🟡
Given these overloads, predict which one each call picks.

```java
static void show(int x)      { System.out.println("int"); }
static void show(long x)     { System.out.println("long"); }
static void show(Integer x)  { System.out.println("Integer"); }
static void show(Object x)   { System.out.println("Object"); }
static void show(int... xs)  { System.out.println("varargs"); }

// calls:
show(5); show(5L); show('a'); byte b = 1; show(b);
show(Integer.valueOf(5)); show("hi"); show(); show(1, 2);
```

<details><summary>Solution</summary>

```java
public class Main {
    static void show(int x)     { System.out.println("int"); }
    static void show(long x)    { System.out.println("long"); }
    static void show(Integer x) { System.out.println("Integer"); }
    static void show(Object x)  { System.out.println("Object"); }
    static void show(int... xs) { System.out.println("varargs (" + xs.length + ")"); }

    public static void main(String[] args) {
        show(5);                  // int          -> exact match
        show(5L);                 // long         -> exact match
        show('a');                // int          -> char widens to int before boxing is tried
        byte b = 1;
        show(b);                  // int          -> byte widens to the closest type (int beats long)
        show(Integer.valueOf(5)); // Integer      -> exact match for the wrapper
        show("hi");               // Object       -> String is-an Object
        show();                   // varargs (0)  -> only varargs accepts zero arguments
        show(1, 2);               // varargs (2)
    }
}
```

Key idea: the compiler picks an overload in three phases: (1) exact match or **widening** of primitives, (2) **boxing/unboxing**, (3) **varargs**. An earlier phase always wins, so `show('a')` widens to `int` instead of boxing to `Character`/`Object`.

</details>

---

## 3. Arrays → [`../03-arrays/`](../03-arrays/)

### Exercise 5 — Second largest in one pass 🟢
Write `secondLargest(int[] arr)` that returns the second largest **distinct** value, or `-1` if there isn't one. Don't sort the array. Loop over it only once.

```java
static int secondLargest(int[] arr) { /* ... */ }
```

<details><summary>Solution</summary>

```java
public class Main {
    static int secondLargest(int[] arr) {
        int first = Integer.MIN_VALUE;
        int second = Integer.MIN_VALUE;
        for (int n : arr) {
            if (n > first) {              // new biggest: old biggest becomes second
                second = first;
                first = n;
            } else if (n < first && n > second) {
                second = n;               // between the two (and not a duplicate of first)
            }
        }
        return second == Integer.MIN_VALUE ? -1 : second;
    }

    public static void main(String[] args) {
        System.out.println(secondLargest(new int[] { 12, 35, 1, 10, 35, 34 })); // 34
        System.out.println(secondLargest(new int[] { 5, 5, 5 }));              // -1
        System.out.println(secondLargest(new int[] { -3, -1, -2 }));           // -2
    }
}
```

Key idea: keep **two running values** instead of sorting (O(n) instead of O(n log n)). The `n < first` check skips duplicates of the maximum.

</details>

### Exercise 6 — Spiral order of a matrix 🔴
Write `spiral(int[][] m)` that returns the elements of a 2D array in clockwise spiral order (top row → right column → bottom row backwards → left column upwards → repeat inwards). It must work for non-square matrices.

```java
static List<Integer> spiral(int[][] m) { /* ... */ }
```

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<Integer> spiral(int[][] m) {
        List<Integer> out = new ArrayList<>();
        if (m.length == 0) return out;
        int top = 0, bottom = m.length - 1;
        int left = 0, right = m[0].length - 1;

        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.add(m[top][c]);    // top row, left -> right
            top++;
            for (int r = top; r <= bottom; r++) out.add(m[r][right]);  // right column, down
            right--;
            if (top <= bottom) {                                       // a row is still left
                for (int c = right; c >= left; c--) out.add(m[bottom][c]);
                bottom--;
            }
            if (left <= right) {                                       // a column is still left
                for (int r = bottom; r >= top; r--) out.add(m[r][left]);
                left++;
            }
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] square = { { 1, 2, 3 }, { 4, 5, 6 }, { 7, 8, 9 } };
        int[][] wide = { { 1, 2, 3, 4 }, { 5, 6, 7, 8 }, { 9, 10, 11, 12 } };
        int[][] column = { { 1 }, { 2 }, { 3 } };

        System.out.println(spiral(square)); // [1, 2, 3, 6, 9, 8, 7, 4, 5]
        System.out.println(spiral(wide));   // [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]
        System.out.println(spiral(column)); // [1, 2, 3]
    }
}
```

Key idea: keep four **boundaries** and shrink one after each side is walked. The two `if` checks stop a single leftover row or column from being added twice.

</details>

---

## 4. Strings → [`../04-strings/`](../04-strings/)

### Exercise 7 — Palindrome sentence with two pointers 🟢
Write `isPalindrome(String s)` that ignores case and everything that is not a letter or digit. `"A man, a plan, a canal: Panama"` → `true`. Don't build a new reversed string: use two indexes moving towards each other.

```java
static boolean isPalindrome(String s) { /* ... */ }
```

<details><summary>Solution</summary>

```java
public class Main {
    static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            char a = s.charAt(i), b = s.charAt(j);
            if (!Character.isLetterOrDigit(a)) { i++; continue; }  // skip punctuation/spaces
            if (!Character.isLetterOrDigit(b)) { j--; continue; }
            if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            i++;
            j--;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome("A man, a plan, a canal: Panama")); // true
        System.out.println(isPalindrome("race a car"));                     // false
        System.out.println(isPalindrome("No 'x' in Nixon"));                // true
        System.out.println(isPalindrome("!!"));                             // true
    }
}
```

Key idea: `charAt` + two pointers uses O(1) extra memory. `Character.isLetterOrDigit` / `toLowerCase` work on single `char`s without creating new strings.

</details>

### Exercise 8 — Compress a string with `StringBuilder` 🟡
Write `compress(String s)` that turns runs of the same character into `char + count`: `"aaabccdddd"` → `"a3b1c2d4"`. If the result is **not shorter** than the input, return the input unchanged.

```java
static String compress(String s) { /* ... */ }
```

<details><summary>Solution</summary>

```java
public class Main {
    static String compress(String s) {
        if (s.isEmpty()) return s;
        StringBuilder sb = new StringBuilder();
        int count = 1;
        for (int i = 1; i <= s.length(); i++) {
            if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
                count++;                                   // same run continues
            } else {
                sb.append(s.charAt(i - 1)).append(count);  // run ended: write it
                count = 1;
            }
        }
        return sb.length() < s.length() ? sb.toString() : s;
    }

    public static void main(String[] args) {
        System.out.println(compress("aaabccdddd")); // a3b1c2d4
        System.out.println(compress("zzzzzz"));     // z6
        System.out.println(compress("abc"));        // abc   (a1b1c1 is longer)
        System.out.println(compress("aabb"));       // aabb  (a2b2 is not shorter)
    }
}
```

Key idea: `String` is immutable, so `result += ...` in a loop creates a new string every time. `StringBuilder` appends in place. Looping to `i <= s.length()` lets the last run be written inside the loop.

</details>

---

## 5. OOP Concepts → [`../05-oop-concepts/`](../05-oop-concepts/)

### Exercise 9 — Bank account with encapsulation 🟢
Create a `BankAccount` class:
- `private` fields: account number, owner, balance. Account numbers are auto-generated from a `static` counter starting at `1001`.
- `deposit(amount)` throws `IllegalArgumentException` if the amount is not positive.
- `withdraw(amount)` throws `IllegalStateException("Insufficient balance")` if there isn't enough money.
- Only getters, no setter for the balance.

```java
class BankAccount {
    BankAccount(String owner, double openingBalance) { /* ... */ }
    void deposit(double amount) { /* ... */ }
    void withdraw(double amount) { /* ... */ }
    double getBalance() { /* ... */ }
}
```

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        BankAccount asha = new BankAccount("Asha", 500);
        asha.deposit(250);
        asha.withdraw(100);
        System.out.println(asha);              // Asha #1001 balance=650.0

        BankAccount ravi = new BankAccount("Ravi", 0);
        System.out.println(ravi.getNumber());  // 1002

        try {
            ravi.withdraw(1000);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage()); // Insufficient balance
        }
        try {
            asha.deposit(-5);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage()); // Deposit must be positive
        }
        System.out.println(asha.getBalance()); // 650.0
    }
}

class BankAccount {
    private static int nextNumber = 1001;   // shared by all accounts

    private final int number;
    private final String owner;
    private double balance;                 // only changed through deposit/withdraw

    BankAccount(String owner, double openingBalance) {
        if (openingBalance < 0) throw new IllegalArgumentException("Opening balance cannot be negative");
        this.number = nextNumber++;
        this.owner = owner;
        this.balance = openingBalance;
    }

    void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Deposit must be positive");
        balance += amount;
    }

    void withdraw(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Withdrawal must be positive");
        if (amount > balance) throw new IllegalStateException("Insufficient balance");
        balance -= amount;
    }

    int getNumber() { return number; }
    String getOwner() { return owner; }
    double getBalance() { return balance; }

    @Override
    public String toString() {
        return owner + " #" + number + " balance=" + balance;
    }
}
```

Key idea: **encapsulation** means the object protects its own rules. Nobody outside can set `balance` to a negative number because the field is `private` and the only way in is through validated methods.

</details>

### Exercise 10 — Abstract class + polymorphism 🟡
Create an `abstract class Shape` with `abstract double area()` and a `toString()` that prints `ClassName area=X.XX`. Add `Circle`, `Rectangle`, and `Square extends Rectangle`. Put them all in a `List<Shape>`, print each one, and print the total area.

```java
abstract class Shape {
    abstract double area();
}
```

<details><summary>Solution</summary>

```java
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1), new Rectangle(2, 3), new Square(4));

        double total = 0;
        for (Shape s : shapes) {
            System.out.println(s);   // calls the overridden area() of the real object
            total += s.area();
        }
        // Circle area=3.14
        // Rectangle area=6.00
        // Square area=16.00
        System.out.printf("Total area=%.2f%n", total);             // Total area=25.14
        System.out.println(shapes.get(2) instanceof Rectangle);    // true
    }
}

abstract class Shape {
    abstract double area();

    String name() {
        return getClass().getSimpleName();
    }

    @Override
    public String toString() {
        return String.format("%s area=%.2f", name(), area());
    }
}

class Circle extends Shape {
    private final double radius;
    Circle(double radius) { this.radius = radius; }
    @Override double area() { return Math.PI * radius * radius; }
}

class Rectangle extends Shape {
    private final double width, height;
    Rectangle(double width, double height) { this.width = width; this.height = height; }
    @Override double area() { return width * height; }
}

class Square extends Rectangle {
    Square(double side) { super(side, side); }   // reuse Rectangle's constructor
}
```

Key idea: the variable type is `Shape`, but **the object's real class decides which `area()` runs** (dynamic dispatch). `toString()` is written once in the parent and still prints the right name, because `getClass()` returns the runtime class.

</details>

### Exercise 11 — `equals` without `hashCode` breaks `HashSet` 🔴
Write three versions of a 2D point:
1. `BadPoint` overrides only `equals`.
2. `GoodPoint` overrides both `equals` and `hashCode`.
3. `record PointRecord(int x, int y)`.

Add two *equal* points of each type to a `HashSet` and print the size and whether `contains(new ...(1, 2))` works.

<details><summary>Solution</summary>

```java
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Set<BadPoint> bad = new HashSet<>();
        bad.add(new BadPoint(1, 2));
        bad.add(new BadPoint(1, 2));
        System.out.println(bad.size());                          // 2
        System.out.println(bad.contains(new BadPoint(1, 2)));    // false

        Set<GoodPoint> good = new HashSet<>();
        good.add(new GoodPoint(1, 2));
        good.add(new GoodPoint(1, 2));
        System.out.println(good.size());                         // 1
        System.out.println(good.contains(new GoodPoint(1, 2)));  // true

        Set<PointRecord> records = new HashSet<>();
        records.add(new PointRecord(1, 2));
        records.add(new PointRecord(1, 2));
        System.out.println(records.size());                      // 1
        System.out.println(new PointRecord(1, 2));               // PointRecord[x=1, y=2]
    }
}

class BadPoint {
    final int x, y;
    BadPoint(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof BadPoint)) return false;
        BadPoint p = (BadPoint) o;
        return x == p.x && y == p.y;
    }
    // no hashCode(): each object keeps Object's identity-based hash
}

class GoodPoint {
    final int x, y;
    GoodPoint(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof GoodPoint p)) return false;   // pattern matching (Java 16+)
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() {
        return Objects.hash(x, y);   // equal objects -> equal hash codes
    }
}

record PointRecord(int x, int y) {}  // equals, hashCode and toString are generated
```

Key idea: `HashSet`/`HashMap` first use `hashCode()` to pick a bucket, and only then call `equals()`. If equal objects have different hash codes, they land in different buckets and `equals` is never even called. The rule: **override both or neither**. A `record` does it for you.

</details>

---

## 6. Interfaces → [`../06-interfaces/`](../06-interfaces/)

### Exercise 12 — `Comparable` vs `Comparator` 🟢
Create `record Student(String name, int marks)` that implements `Comparable<Student>` (natural order = by name). Then sort the same list:
1. by natural order,
2. by marks **descending**, and by name for equal marks, using `Comparator` methods (no hand-written `compare`).

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Student> students = new ArrayList<>(List.of(
                new Student("Ravi", 82),
                new Student("Asha", 91),
                new Student("Kiran", 82),
                new Student("Meera", 75)));

        Collections.sort(students);   // uses compareTo
        System.out.println(students); // [Asha(91), Kiran(82), Meera(75), Ravi(82)]

        students.sort(Comparator.comparingInt(Student::marks).reversed()
                .thenComparing(Student::name));
        System.out.println(students); // [Asha(91), Kiran(82), Ravi(82), Meera(75)]
    }
}

record Student(String name, int marks) implements Comparable<Student> {
    @Override
    public int compareTo(Student other) {
        return this.name.compareTo(other.name);
    }

    @Override
    public String toString() {
        return name + "(" + marks + ")";
    }
}
```

Key idea: `Comparable` is the class's **one natural order** (inside the class). `Comparator` is any number of **extra orders** defined outside. `comparingInt(...).reversed().thenComparing(...)` chains them without writing `a - b` by hand (which can overflow).

</details>

### Exercise 13 — Default methods, static methods and the diamond problem 🟡
1. Create a functional interface `Greeter` with one abstract method `name()`, a `default` method `greet()` that returns `"Hello, <name>!"`, and a `static` factory `Greeter.of(String)`.
2. Create interfaces `Flyer` and `Swimmer` that both have `default String move()`. Make `class Duck implements Flyer, Swimmer` compile and return `"fly and swim"`.

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        Greeter asha = Greeter.of("Asha");
        System.out.println(asha.greet());     // Hello, Asha!

        Greeter ravi = new Greeter() {        // anonymous class can override the default
            public String name() { return "Ravi"; }
            public String greet() { return "Hi " + name() + ", welcome back"; }
        };
        System.out.println(ravi.greet());     // Hi Ravi, welcome back

        Greeter lambda = () -> "Meera";       // one abstract method -> lambda works
        System.out.println(lambda.greet());   // Hello, Meera!

        System.out.println(new Duck().move()); // fly and swim
    }
}

@FunctionalInterface
interface Greeter {
    String name();

    default String greet() {
        return "Hello, " + name() + "!";
    }

    static Greeter of(String name) {
        return () -> name;
    }
}

interface Flyer {
    default String move() { return "fly"; }
}

interface Swimmer {
    default String move() { return "swim"; }
}

class Duck implements Flyer, Swimmer {
    @Override
    public String move() {   // must override: two defaults with the same signature clash
        return Flyer.super.move() + " and " + Swimmer.super.move();
    }
}
```

Key idea: `default` methods let interfaces add behaviour without breaking old implementations. When two interfaces give the same default, the class **must override** it, and can call a specific one with `InterfaceName.super.method()`.

</details>

---

## 7. Exception Handling → [`../07-exception-handling/`](../07-exception-handling/)

### Exercise 14 — Custom checked exception and chaining 🟡
1. Create a **checked** `InsufficientFundsException` that stores how much money was missing.
2. `withdraw(amount)` throws it.
3. `payBill(bill, amount)` catches it and throws an **unchecked** `PaymentFailedException` that keeps the original exception as its **cause**.

Print the message, the cause's message and the cause's type.

<details><summary>Solution</summary>

```java
public class Main {
    static double balance = 300;

    static void withdraw(double amount) throws InsufficientFundsException {
        if (amount > balance) throw new InsufficientFundsException(amount - balance);
        balance -= amount;
    }

    static void payBill(String bill, double amount) {
        try {
            withdraw(amount);
            System.out.println("Paid " + bill);
        } catch (InsufficientFundsException e) {
            throw new PaymentFailedException("Could not pay " + bill, e); // keep the cause!
        }
    }

    public static void main(String[] args) {
        payBill("electricity", 200);                       // Paid electricity
        try {
            payBill("rent", 500);
        } catch (PaymentFailedException e) {
            System.out.println(e.getMessage());            // Could not pay rent
            System.out.println("Cause: " + e.getCause().getMessage());   // Cause: Short by 400.0
            System.out.println("Cause type: " + e.getCause().getClass().getSimpleName());
            // Cause type: InsufficientFundsException
            InsufficientFundsException cause = (InsufficientFundsException) e.getCause();
            System.out.println("Missing: " + cause.getShortBy());       // Missing: 400.0
        }
        System.out.println("Balance: " + balance);         // Balance: 100.0
    }
}

class InsufficientFundsException extends Exception {          // checked: extends Exception
    private final double shortBy;

    InsufficientFundsException(double shortBy) {
        super("Short by " + shortBy);
        this.shortBy = shortBy;
    }

    double getShortBy() { return shortBy; }
}

class PaymentFailedException extends RuntimeException {       // unchecked
    PaymentFailedException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

Key idea: extending `Exception` makes it **checked** (callers must catch or declare it). Extending `RuntimeException` makes it **unchecked**. When you wrap an exception, always pass the original as the `cause`, so the real reason shows up in the stack trace.

</details>

### Exercise 15 — `finally` puzzles 🟡
Predict what `main` prints.

```java
static int a() { try { return 1; } finally { System.out.println("a: finally runs"); } }
static int b() { try { throw new RuntimeException("lost"); } finally { return 2; } }
static int c() { int x = 1; try { return x; } finally { x = 99; } }
static StringBuilder d() { StringBuilder sb = new StringBuilder("x"); try { return sb; } finally { sb.append("y"); } }

// main: println(a()); println(b()); println(c()); println(d());
```

<details><summary>Solution</summary>

```java
public class Main {
    static int a() {
        try {
            return 1;
        } finally {
            System.out.println("a: finally runs");
        }
    }

    @SuppressWarnings("finally")
    static int b() {
        try {
            throw new RuntimeException("lost");
        } finally {
            return 2;   // swallows the exception!
        }
    }

    static int c() {
        int x = 1;
        try {
            return x;   // the value 1 is saved here
        } finally {
            x = 99;     // too late: changes the variable, not the saved return value
        }
    }

    static StringBuilder d() {
        StringBuilder sb = new StringBuilder("x");
        try {
            return sb;        // the saved value is a reference...
        } finally {
            sb.append("y");   // ...so mutating the object IS visible
        }
    }

    public static void main(String[] args) {
        System.out.println(a());
        // a: finally runs
        // 1
        System.out.println(b()); // 2
        System.out.println(c()); // 1
        System.out.println(d()); // xy
    }
}
```

Key idea: `finally` runs **after** the return value is computed but **before** the method actually returns. Never `return` from `finally`: it silently throws away exceptions (case `b`).

</details>

### Exercise 16 — try-with-resources and suppressed exceptions 🔴
Create a class `Res implements AutoCloseable` that prints `open X` in the constructor and `close X` in `close()`. Make resource `B` throw an exception when closing. Open `A` and `B` in one try-with-resources, throw from the body, and print: the closing order, the caught exception, and its **suppressed** exceptions.

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        try (Res a = new Res("A", false); Res b = new Res("B", true)) {
            System.out.println("body");
            throw new RuntimeException("body failed");
        } catch (RuntimeException e) {
            System.out.println("caught: " + e.getMessage());
            for (Throwable s : e.getSuppressed()) {
                System.out.println("suppressed: " + s.getMessage());
            }
        } finally {
            System.out.println("finally");
        }
        // open A
        // open B
        // body
        // close B
        // close A
        // caught: body failed
        // suppressed: close failed: B
        // finally
    }
}

class Res implements AutoCloseable {
    private final String name;
    private final boolean failOnClose;

    Res(String name, boolean failOnClose) {
        this.name = name;
        this.failOnClose = failOnClose;
        System.out.println("open " + name);
    }

    @Override
    public void close() {
        System.out.println("close " + name);
        if (failOnClose) throw new IllegalStateException("close failed: " + name);
    }
}
```

Key idea: resources are closed in **reverse order**, automatically, **before** `catch` and `finally` run. If the body throws and `close()` also throws, the body's exception wins, and the close exception is attached to it as **suppressed** instead of being lost.

</details>

---

## 8. Regex → [`../08-regex/`](../08-regex/)

### Exercise 17 — Input validators 🟢
Write three validators using precompiled `Pattern`s:
- **username**: starts with a lowercase letter, then 2–14 lowercase letters, digits or `_`
- **email**: simple `name@domain.tld` check
- **Indian mobile number**: 10 digits, starting with 6, 7, 8 or 9

```java
static boolean isValidUsername(String s) { /* ... */ }
static boolean isValidEmail(String s) { /* ... */ }
static boolean isValidMobile(String s) { /* ... */ }
```

<details><summary>Solution</summary>

```java
import java.util.regex.Pattern;

public class Main {
    // compile once, reuse many times
    static final Pattern USERNAME = Pattern.compile("[a-z][a-z0-9_]{2,14}");
    static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+(\\.[\\w-]+)*\\.[a-z]{2,}");
    static final Pattern MOBILE = Pattern.compile("[6-9]\\d{9}");

    static boolean isValidUsername(String s) { return USERNAME.matcher(s).matches(); }
    static boolean isValidEmail(String s)    { return EMAIL.matcher(s).matches(); }
    static boolean isValidMobile(String s)   { return MOBILE.matcher(s).matches(); }

    public static void main(String[] args) {
        System.out.println(isValidUsername("asha_99"));                  // true
        System.out.println(isValidUsername("9ravi"));                    // false
        System.out.println(isValidUsername("ab"));                       // false

        System.out.println(isValidEmail("ravi.k@mail.example.com"));     // true
        System.out.println(isValidEmail("ravi@com"));                    // false
        System.out.println(isValidEmail("asha@@example.in"));            // false

        System.out.println(isValidMobile("9876543210"));                 // true
        System.out.println(isValidMobile("5876543210"));                 // false
        System.out.println(isValidMobile("98765"));                      // false
    }
}
```

Key idea: `matcher(s).matches()` must match the **whole** string (no `^`/`$` needed), while `find()` searches for a part. Remember the double backslash in Java strings: the regex `\d` is written `"\\d"`.

</details>

### Exercise 18 — Parse log lines with named groups 🟡
Given these lines:

```java
List<String> lines = List.of(
        "2026-12-01 INFO Server started",
        "2026-12-01 ERROR Disk full on /var",
        "2026-12-02 WARN Slow response 1200ms",
        "2026-12-03 ERROR Timeout calling payment-service",
        "bad line");
```

1. Use **named groups** `date`, `level`, `msg` to parse each line.
2. Print every ERROR as `dd/MM/yyyy message` (convert the date with `replaceAll` and `$n` back-references).
3. Count lines per level (sorted by level) and count the lines that don't match.

<details><summary>Solution</summary>

```java
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class Main {
    static final Pattern LOG = Pattern.compile(
            "^(?<date>\\d{4}-\\d{2}-\\d{2}) (?<level>INFO|WARN|ERROR) (?<msg>.+)$");

    public static void main(String[] args) {
        List<String> lines = List.of(
                "2026-12-01 INFO Server started",
                "2026-12-01 ERROR Disk full on /var",
                "2026-12-02 WARN Slow response 1200ms",
                "2026-12-03 ERROR Timeout calling payment-service",
                "bad line");

        Map<String, Integer> perLevel = new TreeMap<>();
        int skipped = 0;

        for (String line : lines) {
            Matcher m = LOG.matcher(line);
            if (!m.matches()) {
                skipped++;
                continue;
            }
            String level = m.group("level");
            perLevel.merge(level, 1, Integer::sum);
            if (level.equals("ERROR")) {
                String date = m.group("date").replaceAll("(\\d{4})-(\\d{2})-(\\d{2})", "$3/$2/$1");
                System.out.println(date + " " + m.group("msg"));
            }
        }
        // 01/12/2026 Disk full on /var
        // 03/12/2026 Timeout calling payment-service
        System.out.println(perLevel);                 // {ERROR=2, INFO=1, WARN=1}
        System.out.println("Skipped lines: " + skipped); // Skipped lines: 1
    }
}
```

Key idea: `(?<name>...)` + `m.group("name")` is far more readable than `group(3)`. In a replacement string, `$1`, `$2`… insert what the groups captured, which makes reordering parts of a string a one-liner.

</details>

---

## 9. Memory Allocation → [`../09-memory-allocation/`](../09-memory-allocation/)

### Exercise 19 — String pool and Integer cache: predict `==` 🟡
Predict each line, then check. Explain *why* using stack/heap/String pool.

```java
String a = "java";
String b = "java";
String c = new String("java");
String d = c.intern();
String e = "ja" + "va";
String part = "ja";
String f = part + "va";
Integer i1 = 127, i2 = 127;
Integer i3 = 128, i4 = 128;
int i5 = 128;
// compare: a==b, a==c, a.equals(c), a==d, a==e, a==f, i1==i2, i3==i4, i3.equals(i4), i3==i5
```

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        String a = "java";              // literal -> String pool
        String b = "java";              // same literal -> same pooled object
        String c = new String("java");  // new -> a separate object on the heap
        String d = c.intern();          // returns the pooled "java"
        String e = "ja" + "va";         // compile-time constant -> joined by the compiler -> pooled
        String part = "ja";
        String f = part + "va";         // variable involved -> built at runtime -> new object

        System.out.println(a == b);      // true
        System.out.println(a == c);      // false
        System.out.println(a.equals(c)); // true
        System.out.println(a == d);      // true
        System.out.println(a == e);      // true
        System.out.println(a == f);      // false

        Integer i1 = 127, i2 = 127;     // autoboxing uses Integer.valueOf -> cache for -128..127
        Integer i3 = 128, i4 = 128;     // outside the cache -> two different objects
        int i5 = 128;

        System.out.println(i1 == i2);      // true
        System.out.println(i3 == i4);      // false
        System.out.println(i3.equals(i4)); // true
        System.out.println(i3 == i5);      // true  -> i3 is unboxed, so two ints are compared
    }
}
```

Key idea: `==` on objects compares **references** (same object on the heap?), `equals` compares **content**. String literals and small `Integer`s are shared, which makes `==` *sometimes* work by accident. Always use `equals` for objects.

</details>

---

## 10. Generics → [`../10-generics/`](../10-generics/)

### Exercise 20 — Generic `Pair` and a bounded `max` 🟡
1. Write an immutable generic class `Pair<K, V>` with `getKey()`, `getValue()`, `swap()` (returns `Pair<V, K>`) and `toString()` → `(key, value)`.
2. Write a generic method `max(List<T>)` that works for any comparable type, including `LocalDate` (hint: `LocalDate` implements `Comparable<ChronoLocalDate>`, not `Comparable<LocalDate>`).

```java
class Pair<K, V> { /* ... */ }
static <T extends Comparable<? super T>> T max(List<T> list) { /* ... */ }
```

<details><summary>Solution</summary>

```java
import java.time.LocalDate;
import java.util.List;

public class Main {
    static <T extends Comparable<? super T>> T max(List<T> list) {
        if (list.isEmpty()) throw new IllegalArgumentException("empty list");
        T best = list.get(0);
        for (T item : list) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("Asha", 91);
        System.out.println(p);          // (Asha, 91)
        Pair<Integer, String> swapped = p.swap();
        System.out.println(swapped);    // (91, Asha)
        int marks = p.getValue();       // no cast needed
        System.out.println(marks + 9);  // 100

        System.out.println(max(List.of(3, 9, 4)));                   // 9
        System.out.println(max(List.of("pear", "apple", "mango")));  // pear
        System.out.println(max(List.of(LocalDate.of(2026, 1, 5), LocalDate.of(2025, 12, 31)))); // 2026-01-05
    }
}

class Pair<K, V> {
    private final K key;
    private final V value;

    Pair(K key, V value) {
        this.key = key;
        this.value = value;
    }

    K getKey() { return key; }
    V getValue() { return value; }

    Pair<V, K> swap() {
        return new Pair<>(value, key);
    }

    @Override
    public String toString() {
        return "(" + key + ", " + value + ")";
    }
}
```

Key idea: `<T extends Comparable<? super T>>` reads "T can be compared with T **or one of its parents**". With the simpler `Comparable<T>`, the `LocalDate` call would not compile.

</details>

### Exercise 21 — Wildcards and PECS 🔴
Write:
1. `sum(List<? extends Number>)` that works for `List<Integer>`, `List<Double>`, `List<Number>`.
2. `addNumbers(List<? super Integer> target, int count)` that adds `1..count` to a `List<Integer>`, `List<Number>` or `List<Object>`.
3. `copy(List<? extends T> src, List<? super T> dest)`.

Then explain why `List<Integer>` cannot be passed where `List<Number>` is expected.

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    // Producer Extends: we only READ Numbers out of it
    static double sum(List<? extends Number> nums) {
        double total = 0;
        for (Number n : nums) total += n.doubleValue();
        return total;
    }

    // Consumer Super: we only WRITE Integers into it
    static void addNumbers(List<? super Integer> target, int count) {
        for (int i = 1; i <= count; i++) target.add(i);
    }

    static <T> void copy(List<? extends T> src, List<? super T> dest) {
        for (T item : src) dest.add(item);
    }

    public static void main(String[] args) {
        System.out.println(sum(List.of(1, 2, 3)));     // 6.0
        System.out.println(sum(List.of(1.5, 2.5)));    // 4.0

        List<Number> numbers = new ArrayList<>();
        addNumbers(numbers, 3);
        System.out.println(numbers);                   // [1, 2, 3]
        System.out.println(sum(numbers));              // 6.0

        List<Object> objects = new ArrayList<>(List.of("start"));
        copy(List.of(10, 20), objects);                // T is inferred as Integer
        System.out.println(objects);                   // [start, 10, 20]

        // List<Number> bad = new ArrayList<Integer>(); // does not compile:
        // if it did, bad.add(2.5) would put a Double into a list of Integers.
    }
}
```

Key idea: **PECS** = *Producer Extends, Consumer Super*. Generics are **invariant**: `List<Integer>` is not a `List<Number>`, even though `Integer` is a `Number`. Wildcards give the flexibility back in a type-safe way.

</details>

---

## 11. Collections → [`../11-collections/`](../11-collections/)

### Exercise 22 — Word frequency with `Map.merge` 🟢
Count the words in `"The cat and the hat, and THE bat!"` (ignore case and punctuation). Print the counts **sorted by word**, then the **top 2** words by count.

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String text = "The cat and the hat, and THE bat!";

        Map<String, Integer> counts = new TreeMap<>();   // TreeMap keeps keys sorted
        for (String word : text.toLowerCase().split("[^a-z]+")) {
            if (word.isEmpty()) continue;
            counts.merge(word, 1, Integer::sum);          // put 1, or add 1 to the old value
        }
        System.out.println(counts); // {and=2, bat=1, cat=1, hat=1, the=3}

        List<Map.Entry<String, Integer>> entries = new ArrayList<>(counts.entrySet());
        entries.sort(Map.Entry.<String, Integer>comparingByValue().reversed());
        System.out.println(entries.subList(0, 2)); // [the=3, and=2]
    }
}
```

Key idea: `merge(key, 1, Integer::sum)` replaces the `if (map.containsKey) ... else ...` pattern. Pick the map by the order you need: `HashMap` (none), `LinkedHashMap` (insertion), `TreeMap` (sorted keys).

</details>

### Exercise 23 — Removing while iterating 🟡
Start with `[1, 2, 3, 4, 5, 6]` and remove the even numbers:
1. with a for-each loop + `list.remove(...)` (see what happens),
2. with an explicit `Iterator`,
3. with `removeIf`.

Bonus: what is the difference between `list.remove(1)` and `list.remove(Integer.valueOf(1))` on a `List<Integer>`?

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        try {
            for (Integer n : nums) {
                if (n % 2 == 0) nums.remove(n);  // changes the list behind the iterator's back
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("for-each + remove -> ConcurrentModificationException");
        }
        System.out.println(nums); // [1, 3, 4, 5, 6]   (half done!)

        List<Integer> withIterator = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        Iterator<Integer> it = withIterator.iterator();
        while (it.hasNext()) {
            if (it.next() % 2 == 0) it.remove();   // safe: the iterator does the removing
        }
        System.out.println(withIterator); // [1, 3, 5]

        List<Integer> withRemoveIf = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        withRemoveIf.removeIf(n -> n % 2 == 0);
        System.out.println(withRemoveIf); // [1, 3, 5]

        List<Integer> list = new ArrayList<>(List.of(10, 20, 30));
        list.remove(1);                    // remove(int index) -> removes 20
        System.out.println(list);          // [10, 30]
        list.remove(Integer.valueOf(10));  // remove(Object) -> removes the value 10
        System.out.println(list);          // [30]
    }
}
```

Key idea: `ArrayList`'s iterator is **fail-fast**: it notices that the list was changed by someone else (`modCount`) and throws. Remove through the iterator, or use `removeIf`.

</details>

### Exercise 24 — LRU cache with `LinkedHashMap` 🔴
Build an `LRUCache<K, V>` with a fixed capacity: when it is full, adding a new key removes the **least recently used** one. Both `get` and `put` count as a "use". Do it in a few lines by extending `LinkedHashMap`.

```java
class LRUCache<K, V> extends LinkedHashMap<K, V> { /* ... */ }
```

<details><summary>Solution</summary>

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        LRUCache<String, Integer> cache = new LRUCache<>(3);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.put("c", 3);
        cache.get("a");                     // "a" becomes most recently used
        cache.put("d", 4);                  // full -> evicts "b" (least recently used)
        System.out.println(cache);          // {c=3, a=1, d=4}
        System.out.println(cache.get("b")); // null

        cache.put("c", 30);                 // updating also counts as a use
        System.out.println(cache);          // {a=1, d=4, c=30}
        cache.put("e", 5);                  // evicts "a"
        System.out.println(cache);          // {d=4, c=30, e=5}
    }
}

class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LRUCache(int capacity) {
        super(16, 0.75f, true);  // true = access order (get moves the entry to the end)
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;  // called after every put
    }
}
```

Key idea: `LinkedHashMap` keeps a linked list of its entries. With `accessOrder = true`, every access moves an entry to the end, so the **head is always the least recently used** entry, and `removeEldestEntry` decides when to drop it. Both operations are O(1).

</details>

---

## 12. Java 8 Features → [`../12-java-8-features/`](../12-java-8-features/)

### Exercise 25 — Lambdas, method references and built-in functional interfaces 🟢
With `List.of("Ravi", "Asha", "Meera", "Kiran", "Anu")`:
1. Sort by length, then alphabetically.
2. Use a `Function` with `andThen` to turn `"asha"` into `"ASHA!"`.
3. Use a `Predicate` to keep names starting with `A`.
4. Use `BiFunction` and `Supplier` with method references (`Integer::sum`, `ArrayList::new`).

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Ravi", "Asha", "Meera", "Kiran", "Anu"));

        names.sort(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));
        System.out.println(names); // [Anu, Asha, Ravi, Kiran, Meera]

        Function<String, String> upper = String::toUpperCase;       // method reference
        Function<String, String> shout = upper.andThen(s -> s + "!");
        System.out.println(shout.apply("asha"));                    // ASHA!

        Predicate<String> startsWithA = s -> s.startsWith("A");
        System.out.println(names.stream().filter(startsWithA).toList());          // [Anu, Asha]
        System.out.println(names.stream().filter(startsWithA.negate()).count());  // 3

        BiFunction<Integer, Integer, Integer> add = Integer::sum;
        System.out.println(add.apply(2, 3));                        // 5

        Supplier<List<String>> newList = ArrayList::new;            // constructor reference
        System.out.println(newList.get().isEmpty());                // true

        names.forEach(n -> System.out.print(n.charAt(0)));
        System.out.println();                                       // AARKM
    }
}
```

Key idea: a lambda is a short implementation of a **functional interface** (one abstract method). Know the big four: `Function<T,R>` (transform), `Predicate<T>` (test), `Consumer<T>` (use), `Supplier<T>` (create). A method reference like `String::length` is a shorter lambda.

</details>

### Exercise 26 — `Optional` instead of `null` checks 🟡
Given a map of users (some have a `null` or invalid email), write `emailDomain(int id)` that returns the part after `@`, or `"unknown"` if the user, the email, or the `@` is missing. Use one `Optional` chain, with no `if (x != null)`.

Bonus: show the difference between `orElse(fallback())` and `orElseGet(Main::fallback)`.

```java
record User(String name, String email) {}
static Optional<User> findUser(int id) { /* ... */ }
static String emailDomain(int id) { /* ... */ }
```

<details><summary>Solution</summary>

```java
import java.util.Map;
import java.util.Optional;

public class Main {
    record User(String name, String email) {}

    static final Map<Integer, User> USERS = Map.of(
            1, new User("Asha", "asha@example.com"),
            2, new User("Ravi", null),
            3, new User("Kiran", "kiran-at-example"));

    static Optional<User> findUser(int id) {
        return Optional.ofNullable(USERS.get(id));   // empty instead of null
    }

    static String emailDomain(int id) {
        return findUser(id)
                .map(User::email)                     // null email -> empty Optional
                .filter(e -> e.contains("@"))
                .map(e -> e.substring(e.indexOf('@') + 1))
                .orElse("unknown");
    }

    static String fallback() {
        System.out.println("  fallback() called");
        return "guest";
    }

    public static void main(String[] args) {
        System.out.println(emailDomain(1));   // example.com
        System.out.println(emailDomain(2));   // unknown
        System.out.println(emailDomain(3));   // unknown
        System.out.println(emailDomain(99));  // unknown

        System.out.println(findUser(2).map(User::name).orElseThrow()); // Ravi
        findUser(99).ifPresentOrElse(
                u -> System.out.println("found " + u.name()),
                () -> System.out.println("no user 99"));               // no user 99

        System.out.println(findUser(1).map(User::name).orElse(fallback()));
        //   fallback() called      <- orElse always evaluates its argument
        // Asha
        System.out.println(findUser(1).map(User::name).orElseGet(Main::fallback));
        // Asha                     <- orElseGet only calls it when empty
    }
}
```

Key idea: `map` on an `Optional` turns a `null` result into an empty `Optional`, so the chain never throws a `NullPointerException`. Use `orElseGet` when the fallback is expensive. Use `Optional` as a **return type**, not for fields or parameters.

</details>

### Exercise 27 — Stream collectors: group, average, partition 🔴
Given this list:

```java
record Employee(String name, String dept, double salary) {}
List<Employee> emps = List.of(
        new Employee("Asha", "Engineering", 120000),
        new Employee("Ravi", "Engineering", 95000),
        new Employee("Meera", "Sales", 70000),
        new Employee("Kiran", "Sales", 82000),
        new Employee("Anu", "HR", 60000));
```

Using one stream per answer (departments sorted by name):
1. names per department
2. average salary per department
3. top earner's name per department
4. how many earn more than 80,000 vs not
5. total payroll
6. all names by salary, highest first, joined with `", "`

<details><summary>Solution</summary>

```java
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class Main {
    record Employee(String name, String dept, double salary) {}

    public static void main(String[] args) {
        List<Employee> emps = List.of(
                new Employee("Asha", "Engineering", 120000),
                new Employee("Ravi", "Engineering", 95000),
                new Employee("Meera", "Sales", 70000),
                new Employee("Kiran", "Sales", 82000),
                new Employee("Anu", "HR", 60000));

        Map<String, List<String>> namesByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.mapping(Employee::name, Collectors.toList())));
        System.out.println(namesByDept);
        // {Engineering=[Asha, Ravi], HR=[Anu], Sales=[Meera, Kiran]}

        Map<String, Double> avgByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.averagingDouble(Employee::salary)));
        System.out.println(avgByDept);
        // {Engineering=107500.0, HR=60000.0, Sales=76000.0}

        Map<String, String> topByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.collectingAndThen(
                                Collectors.maxBy(Comparator.comparingDouble(Employee::salary)),
                                best -> best.get().name())));
        System.out.println(topByDept);
        // {Engineering=Asha, HR=Anu, Sales=Kiran}

        Map<Boolean, Long> above80k = emps.stream()
                .collect(Collectors.partitioningBy(e -> e.salary() > 80000, Collectors.counting()));
        System.out.println(above80k);
        // {false=2, true=3}

        double payroll = emps.stream().mapToDouble(Employee::salary).sum();
        System.out.println(payroll);
        // 427000.0

        String bySalary = emps.stream()
                .sorted(Comparator.comparingDouble(Employee::salary).reversed())
                .map(Employee::name)
                .collect(Collectors.joining(", "));
        System.out.println(bySalary);
        // Asha, Ravi, Kiran, Meera, Anu
    }
}
```

Key idea: `groupingBy(classifier, mapFactory, downstream)` is the stream version of SQL `GROUP BY`. The **downstream collector** (`mapping`, `averagingDouble`, `maxBy`, `counting`…) decides what each group turns into. Passing `TreeMap::new` gives a stable, sorted output.

</details>

---

## 13. Date and Time API → [`../13-date-and-time-api/`](../13-date-and-time-api/)

### Exercise 28 — Age, next birthday and working days 🟢
Use a fixed "today" of `2026-12-08` (so the output never changes) and a birth date of `2000-03-15`:
1. Print the exact age with `Period`.
2. Print the date of the next birthday as `dd MMM yyyy`, its day of the week, and how many days are left.
3. Count the working days (Mon–Fri) in December 2026.

<details><summary>Solution</summary>

```java
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        LocalDate today = LocalDate.of(2026, 12, 8);   // fixed instead of LocalDate.now()
        LocalDate birth = LocalDate.of(2000, 3, 15);

        Period age = Period.between(birth, today);
        System.out.println(age.getYears() + " years, " + age.getMonths() + " months, "
                + age.getDays() + " days");             // 26 years, 8 months, 23 days

        LocalDate next = birth.withYear(today.getYear());
        if (next.isBefore(today)) next = next.plusYears(1);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);
        System.out.println(next.format(fmt));             // 15 Mar 2027
        System.out.println(next.getDayOfWeek());          // MONDAY
        System.out.println(ChronoUnit.DAYS.between(today, next) + " days to go"); // 97 days to go

        LocalDate start = LocalDate.of(2026, 12, 1);
        long workingDays = start.datesUntil(start.plusMonths(1))   // end is exclusive
                .filter(d -> d.getDayOfWeek() != DayOfWeek.SATURDAY
                        && d.getDayOfWeek() != DayOfWeek.SUNDAY)
                .count();
        System.out.println(workingDays + " working days"); // 23 working days

        // leap-day birthday in a normal year
        System.out.println(LocalDate.of(2004, 2, 29).withYear(2027)); // 2027-02-28
    }
}
```

Key idea: `LocalDate` is **immutable**: `plusYears`, `withYear`… return a new object. `Period` is a human amount (years/months/days), while `ChronoUnit.DAYS.between` gives an exact count. Pass a fixed date (or a `Clock`) instead of calling `now()` so code is testable.

</details>

### Exercise 29 — Time zones, flight duration and a DST gap 🟡
1. A meeting is at **10:00 on 2026-12-08 in India**. Print the same instant in London, New York and Tokyo.
2. A flight leaves Delhi at 01:30 IST and lands in London at 06:45 local time on the same date. How long is the flight?
3. What happens if you create `2026-03-08 02:30` in `America/New_York` (the night clocks jump forward)?

<details><summary>Solution</summary>

```java
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("EEE dd MMM HH:mm (xxx)", Locale.ENGLISH);

        ZonedDateTime india = ZonedDateTime.of(
                LocalDateTime.of(2026, 12, 8, 10, 0), ZoneId.of("Asia/Kolkata"));
        System.out.println("India:  " + india.format(fmt));
        for (String zone : List.of("Europe/London", "America/New_York", "Asia/Tokyo")) {
            ZonedDateTime there = india.withZoneSameInstant(ZoneId.of(zone));  // same moment
            System.out.println(zone + ": " + there.format(fmt));
        }
        // India:  Tue 08 Dec 10:00 (+05:30)
        // Europe/London: Tue 08 Dec 04:30 (+00:00)
        // America/New_York: Mon 07 Dec 23:30 (-05:00)
        // Asia/Tokyo: Tue 08 Dec 13:30 (+09:00)

        ZonedDateTime departs = ZonedDateTime.of(
                LocalDateTime.of(2026, 12, 8, 1, 30), ZoneId.of("Asia/Kolkata"));
        ZonedDateTime lands = ZonedDateTime.of(
                LocalDateTime.of(2026, 12, 8, 6, 45), ZoneId.of("Europe/London"));
        Duration flight = Duration.between(departs, lands);
        System.out.println("Flight time: " + flight.toHours() + "h " + flight.toMinutesPart() + "m");
        // Flight time: 10h 45m

        ZonedDateTime gap = ZonedDateTime.of(
                LocalDateTime.of(2026, 3, 8, 2, 30), ZoneId.of("America/New_York"));
        System.out.println(gap); // 2026-03-08T03:30-04:00[America/New_York]
    }
}
```

Key idea: `withZoneSameInstant` keeps the **moment** and changes the wall-clock time. `Duration.between` two `ZonedDateTime`s handles different offsets for you. During a DST gap, a local time that doesn't exist is moved **forward** by the gap length.

</details>

---

## 14. Multithreading → [`../14-multithreading/`](../14-multithreading/)

### Exercise 30 — Race condition: `int` vs `synchronized` vs `AtomicInteger` 🟡
Run 4 tasks on an `ExecutorService`. Each one increments three counters 100,000 times:
- a plain `static int` (unsafe),
- an `int` incremented in a `synchronized` method,
- an `AtomicInteger`.

Print the safe totals (they must be exactly 400,000), and show that the unsafe one is *at most* 400,000. Then use `Callable` + `Future` to sum `1..1000` in two halves.

<details><summary>Solution</summary>

```java
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static int unsafeCount = 0;
    static int syncCount = 0;
    static final AtomicInteger atomicCount = new AtomicInteger();

    static synchronized void incrementSync() {
        syncCount++;
    }

    static long sumRange(int from, int to) {
        long total = 0;
        for (int i = from; i <= to; i++) total += i;
        return total;
    }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        try {
            List<Callable<Void>> tasks = new ArrayList<>();
            for (int t = 0; t < 4; t++) {
                tasks.add(() -> {
                    for (int i = 0; i < 100_000; i++) {
                        unsafeCount++;            // read-modify-write: not atomic!
                        incrementSync();
                        atomicCount.incrementAndGet();
                    }
                    return null;
                });
            }
            pool.invokeAll(tasks);                // waits until all tasks are done

            System.out.println("synchronized: " + syncCount);           // synchronized: 400000
            System.out.println("atomic: " + atomicCount.get());         // atomic: 400000
            System.out.println("unsafe <= 400000: " + (unsafeCount <= 400_000)); // unsafe <= 400000: true
            // (the unsafe value itself changes from run to run, which is the bug)

            Future<Long> firstHalf = pool.submit(() -> sumRange(1, 500));
            Future<Long> secondHalf = pool.submit(() -> sumRange(501, 1000));
            System.out.println(firstHalf.get() + secondHalf.get());    // 500500
        } finally {
            pool.shutdown();                      // otherwise the JVM never exits
        }
    }
}
```

Key idea: `count++` is really three steps (read, add, write), so two threads can overwrite each other's updates. `synchronized` makes the steps happen one thread at a time. `AtomicInteger` does the same with a lock-free CPU instruction. Always `shutdown()` an executor.

</details>

### Exercise 31 — Producer–consumer with `BlockingQueue` 🔴
One producer puts the numbers `1..20` into an `ArrayBlockingQueue` of capacity 5. **Two** consumers take numbers and add them to a shared total. Stop the consumers cleanly with a **poison pill** (one per consumer). Print how many items were consumed and their sum.

<details><summary>Solution</summary>

```java
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static final int POISON = -1;
    static final int CONSUMERS = 2;

    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(5);  // put() blocks when full
        AtomicInteger sum = new AtomicInteger();
        AtomicInteger count = new AtomicInteger();

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 20; i++) queue.put(i);
                for (int i = 0; i < CONSUMERS; i++) queue.put(POISON);  // one pill each
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "producer");

        Runnable consumerJob = () -> {
            try {
                while (true) {
                    int item = queue.take();          // blocks when empty
                    if (item == POISON) break;
                    sum.addAndGet(item);
                    count.incrementAndGet();
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        };
        Thread c1 = new Thread(consumerJob, "consumer-1");
        Thread c2 = new Thread(consumerJob, "consumer-2");

        producer.start();
        c1.start();
        c2.start();
        producer.join();
        c1.join();
        c2.join();

        System.out.println("Consumed " + count.get() + " items, sum = " + sum.get());
        // Consumed 20 items, sum = 210
    }
}
```

Key idea: `BlockingQueue` does the waiting for you: `put` waits while the queue is full, and `take` waits while it is empty, so you need no `wait()`/`notify()`. A **poison pill** is a special value that tells a consumer to stop. Restore the interrupt flag when you catch `InterruptedException`.

</details>

---

## 15. File Handling → [`../15-file-handling/`](../15-file-handling/)

### Exercise 32 — Write, read and count (like `wc`) 🟢
In a **temp directory**:
1. Write 4 lines to `poem.txt` with `Files.write`.
2. Read it back with a `BufferedReader` and count lines, words and characters (without line breaks).
3. Append one more line, check the new line count, then delete the file and the folder.

<details><summary>Solution</summary>

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("notes");
        Path file = dir.resolve("poem.txt");
        Files.write(file, List.of("Java is fun", "", "Streams make code short", "Files live in java.nio"));

        int lines = 0, words = 0, chars = 0;
        try (BufferedReader br = Files.newBufferedReader(file)) {   // closed automatically
            String line;
            while ((line = br.readLine()) != null) {
                lines++;
                chars += line.length();
                if (!line.isBlank()) words += line.trim().split("\\s+").length;
            }
        }
        System.out.println("Lines: " + lines + ", Words: " + words + ", Chars: " + chars);
        // Lines: 4, Words: 11, Chars: 56

        Files.writeString(file, "The end" + System.lineSeparator(), StandardOpenOption.APPEND);
        System.out.println(Files.readAllLines(file).size());   // 5
        System.out.println(Files.readAllLines(file).get(4));   // The end

        Files.delete(file);
        Files.delete(dir);                                     // a folder must be empty to delete
        System.out.println(Files.exists(dir));                 // false
    }
}
```

Key idea: `java.nio.file.Files` has one-liners for small files (`write`, `readAllLines`, `readString`). Use a `BufferedReader` (or `Files.lines`) to stream big files line by line. Always close readers, which try-with-resources does for you.

</details>

### Exercise 33 — CSV to report 🟡
In a temp directory, write this `marks.csv`:

```text
name,marks
Asha,91
Ravi,78
Meera,abc
Kiran,85
```

Read it with `Files.lines` (skip the header and print a warning for bad rows), then write `report.txt` with the student count, the average (2 decimals) and the top student. Print the report, then delete the whole folder.

<details><summary>Solution</summary>

```java
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("marks");
        Path csv = dir.resolve("marks.csv");
        Files.writeString(csv, "name,marks\nAsha,91\nRavi,78\nMeera,abc\nKiran,85\n");

        Map<String, Integer> marks = new LinkedHashMap<>();
        try (Stream<String> lines = Files.lines(csv)) {   // Files.lines must be closed too
            lines.skip(1).forEach(line -> {
                String[] parts = line.split(",");
                try {
                    marks.put(parts[0], Integer.parseInt(parts[1].trim()));
                } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                    System.out.println("Skipping bad row: " + line);
                }
            });
        }
        // Skipping bad row: Meera,abc

        double average = marks.values().stream().mapToInt(Integer::intValue).average().orElse(0);
        Map.Entry<String, Integer> top = marks.entrySet().stream()
                .max(Map.Entry.comparingByValue()).orElseThrow();

        Path report = dir.resolve("report.txt");
        try (BufferedWriter w = Files.newBufferedWriter(report)) {
            w.write("Students: " + marks.size());
            w.newLine();
            w.write(String.format("Average: %.2f", average));
            w.newLine();
            w.write("Top: " + top.getKey() + " (" + top.getValue() + ")");
            w.newLine();
        }
        System.out.print(Files.readString(report));
        // Students: 3
        // Average: 84.67
        // Top: Asha (91)

        try (Stream<Path> paths = Files.walk(dir)) {   // delete children first, folder last
            paths.sorted(Comparator.reverseOrder()).forEach(p -> p.toFile().delete());
        }
        System.out.println(Files.exists(dir));         // false
    }
}
```

Key idea: `Files.lines` is **lazy** and keeps the file open, so it belongs in try-with-resources. Catch the parsing exception **per row** so one bad line doesn't stop the whole import.

</details>

---

## 16. Networking → [`../16-networking/`](../16-networking/)

### Exercise 34 — Take a URL apart with `URI` 🟢
For `https://shop.example.com:8443/products/books?category=java&page=2#reviews`:
1. Print the scheme, host, port, path, query and fragment.
2. Turn the query into a `Map`.
3. Resolve the relative link `../cart` against it.
4. URL-encode and decode `"java & spring boot"`.

No real network call is needed.

<details><summary>Solution</summary>

```java
import java.net.InetAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        URI uri = URI.create("https://shop.example.com:8443/products/books?category=java&page=2#reviews");
        System.out.println(uri.getScheme());   // https
        System.out.println(uri.getHost());     // shop.example.com
        System.out.println(uri.getPort());     // 8443
        System.out.println(uri.getPath());     // /products/books
        System.out.println(uri.getQuery());    // category=java&page=2
        System.out.println(uri.getFragment()); // reviews

        Map<String, String> params = new LinkedHashMap<>();
        for (String pair : uri.getQuery().split("&")) {
            String[] kv = pair.split("=", 2);
            params.put(kv[0], kv.length > 1 ? kv[1] : "");
        }
        System.out.println(params);            // {category=java, page=2}

        System.out.println(uri.resolve("../cart")); // https://shop.example.com:8443/cart

        String encoded = URLEncoder.encode("java & spring boot", StandardCharsets.UTF_8);
        System.out.println(encoded);                                          // java+%26+spring+boot
        System.out.println(URLDecoder.decode(encoded, StandardCharsets.UTF_8)); // java & spring boot

        System.out.println(InetAddress.getLoopbackAddress().getHostAddress()); // 127.0.0.1
    }
}
```

Key idea: use `URI` to parse and build addresses (it is pure parsing, with no network access), and convert to a `URL`/`HttpClient` request only when you actually connect. Encode user input before putting it into a query string.

</details>

### Exercise 35 — Echo server and client over a socket 🔴
In **one program**:
1. Start a `ServerSocket` on `localhost` with port `0` (let the OS pick a free port) in a background thread. For each line it receives, it replies `ECHO: <LINE IN UPPERCASE>`. On `BYE` it replies `Goodbye!` and stops.
2. Connect a client `Socket`, send `hello`, `java sockets`, `BYE`, and print each reply.

Use timeouts so the program can never hang.

<details><summary>Solution</summary>

```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.List;

public class Main {
    public static void main(String[] args) throws Exception {
        InetAddress localhost = InetAddress.getLoopbackAddress();

        try (ServerSocket server = new ServerSocket(0, 50, localhost)) {  // port 0 = any free port
            server.setSoTimeout(5000);                                    // accept() waits max 5 s
            int port = server.getLocalPort();

            Thread serverThread = new Thread(() -> {
                try (Socket client = server.accept();
                     BufferedReader in = new BufferedReader(
                             new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
                     PrintWriter out = new PrintWriter(
                             new OutputStreamWriter(client.getOutputStream(), StandardCharsets.UTF_8), true)) {
                    String line;
                    while ((line = in.readLine()) != null) {
                        if (line.equals("BYE")) {
                            out.println("Goodbye!");
                            break;
                        }
                        out.println("ECHO: " + line.toUpperCase());
                    }
                } catch (IOException e) {
                    System.out.println("Server error: " + e.getMessage());
                }
            });
            serverThread.start();

            try (Socket socket = new Socket(localhost, port);
                 BufferedReader in = new BufferedReader(
                         new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
                 PrintWriter out = new PrintWriter(
                         new OutputStreamWriter(socket.getOutputStream(), StandardCharsets.UTF_8), true)) {
                socket.setSoTimeout(5000);                 // readLine() waits max 5 s
                for (String msg : List.of("hello", "java sockets", "BYE")) {
                    out.println(msg);                      // autoFlush=true sends it now
                    System.out.println(in.readLine());
                }
            }
            serverThread.join();
            System.out.println("Server stopped");
        }
        // ECHO: HELLO
        // ECHO: JAVA SOCKETS
        // Goodbye!
        // Server stopped
    }
}
```

Key idea: a TCP server is `ServerSocket.accept()` → a `Socket` with an input and output stream. Wrap the streams in a reader/writer with an explicit charset, turn on **autoFlush** (or call `flush()`) or the other side waits forever, and set **timeouts** on both `accept` and `read`.

</details>

---

## 17. JDBC → [`../17-jdbc/`](../17-jdbc/) (conceptual)

### Exercise 36 — Why `PreparedStatement`? (SQL injection, no database needed) 🟢
A login check builds SQL by joining strings:

```java
String sql = "SELECT * FROM users WHERE name = '" + name + "' AND password = '" + password + "'";
```

1. Print the SQL that gets built for a normal user, and for the input `name = "x' OR '1'='1' --"`.
2. Write the `PreparedStatement` version of the query and explain (in comments) why it is safe. You don't need a real database: just print the SQL template and the parameters.

<details><summary>Solution</summary>

```java
import java.util.List;

public class Main {
    static String unsafeSql(String name, String password) {
        return "SELECT * FROM users WHERE name = '" + name + "' AND password = '" + password + "'";
    }

    // With a real connection this would be:
    // try (PreparedStatement ps = conn.prepareStatement(SAFE_SQL)) {
    //     ps.setString(1, name);
    //     ps.setString(2, passwordHash);
    //     try (ResultSet rs = ps.executeQuery()) { return rs.next(); }
    // }
    static final String SAFE_SQL = "SELECT * FROM users WHERE name = ? AND password_hash = ?";

    public static void main(String[] args) {
        System.out.println(unsafeSql("asha", "secret"));
        // SELECT * FROM users WHERE name = 'asha' AND password = 'secret'

        System.out.println(unsafeSql("x' OR '1'='1' --", "anything"));
        // SELECT * FROM users WHERE name = 'x' OR '1'='1' --' AND password = 'anything'
        // -> the WHERE is always true and the password check is commented out!

        System.out.println(SAFE_SQL);
        // SELECT * FROM users WHERE name = ? AND password_hash = ?
        System.out.println("params: " + List.of("x' OR '1'='1' --", "<hash>"));
        // params: [x' OR '1'='1' --, <hash>]
        // -> the whole input is just a value to compare with, never part of the SQL
    }
}
```

Key idea: with `PreparedStatement`, the SQL is sent to the database **once, with `?` placeholders**, and the values are sent separately. Input can never change the query's structure. It is also faster when the same query runs many times. (And store password **hashes**, never plain passwords.)

</details>

---

## Common mistakes / gotchas
- Integer division and overflow (Ex 2): `7 / 2` is `3`, and `Integer.MAX_VALUE + 1` wraps around without an error. Use `long` or `Math.addExact` when it matters.
- Thinking Java passes objects "by reference" (Ex 3). It passes **a copy of the reference**: you can mutate the object but not replace the caller's variable.
- Comparing objects with `==` (Ex 19). It works for small `Integer`s and string literals by accident and fails for everything else. Use `equals`.
- Overriding `equals` without `hashCode` (Ex 11): objects get "lost" in `HashSet`/`HashMap`.
- `return` (or `throw`) inside `finally` hides the original exception (Ex 15).
- Wrapping an exception without passing the cause loses the real stack trace (Ex 14).
- Removing from a list inside a for-each loop throws `ConcurrentModificationException` (Ex 23). On a `List<Integer>`, `remove(1)` removes **index** 1, not the value 1.
- `List<Integer>` is not a `List<Number>`: use `? extends` / `? super` (Ex 21).
- `orElse(expensiveCall())` always runs the call, even when the value is present. Use `orElseGet` (Ex 26).
- `LocalDate.now()` inside logic makes code untestable. Pass the date or a `Clock` in (Ex 28).
- Forgetting `shutdown()` on an `ExecutorService` keeps the JVM alive (Ex 30). Swallowing `InterruptedException` without `interrupt()` hides the stop request (Ex 31).
- Not closing `Files.lines`/readers/sockets leaks file handles (Ex 32, 33, 35). Forgetting `flush()` on a socket writer makes both sides wait forever.
- Building SQL with `+` and user input opens the door to SQL injection (Ex 36).

## My doubts / to revisit
- [ ] Redo the output puzzles (Ex 2, 4, 15, 19) from memory in a week
- [ ] Rewrite Ex 30 with `ReentrantLock` and `LongAdder` and compare them
- [ ] Rewrite Ex 31 with `CompletableFuture` / virtual threads (Java 21)
- [ ] Turn Ex 35 into a multi-client server (one thread per client, then a thread pool)
- [ ] Run Ex 36 for real against an in-memory H2 database once I reach the JDBC notes

## Progress

**Basics**
- [ ] 1. Grade with a switch expression
- [ ] 2. Predict the output: operators and types

**Methods**
- [ ] 3. Java is always pass-by-value
- [ ] 4. Which overload runs?

**Arrays**
- [ ] 5. Second largest in one pass
- [ ] 6. Spiral order of a matrix

**Strings**
- [ ] 7. Palindrome sentence with two pointers
- [ ] 8. Compress a string with `StringBuilder`

**OOP Concepts**
- [ ] 9. Bank account with encapsulation
- [ ] 10. Abstract class + polymorphism
- [ ] 11. `equals` without `hashCode` breaks `HashSet`

**Interfaces**
- [ ] 12. `Comparable` vs `Comparator`
- [ ] 13. Default methods, static methods and the diamond problem

**Exception Handling**
- [ ] 14. Custom checked exception and chaining
- [ ] 15. `finally` puzzles
- [ ] 16. try-with-resources and suppressed exceptions

**Regex**
- [ ] 17. Input validators
- [ ] 18. Parse log lines with named groups

**Memory Allocation**
- [ ] 19. String pool and Integer cache: predict `==`

**Generics**
- [ ] 20. Generic `Pair` and a bounded `max`
- [ ] 21. Wildcards and PECS

**Collections**
- [ ] 22. Word frequency with `Map.merge`
- [ ] 23. Removing while iterating
- [ ] 24. LRU cache with `LinkedHashMap`

**Java 8 Features**
- [ ] 25. Lambdas, method references and built-in functional interfaces
- [ ] 26. `Optional` instead of `null` checks
- [ ] 27. Stream collectors: group, average, partition

**Date and Time API**
- [ ] 28. Age, next birthday and working days
- [ ] 29. Time zones, flight duration and a DST gap

**Multithreading**
- [ ] 30. Race condition: `int` vs `synchronized` vs `AtomicInteger`
- [ ] 31. Producer–consumer with `BlockingQueue`

**File Handling**
- [ ] 32. Write, read and count (like `wc`)
- [ ] 33. CSV to report

**Networking**
- [ ] 34. Take a URL apart with `URI`
- [ ] 35. Echo server and client over a socket

**JDBC (conceptual)**
- [ ] 36. Why `PreparedStatement`? (SQL injection, no database needed)
