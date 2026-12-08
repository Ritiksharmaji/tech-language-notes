# Methods in Java

**Source:** https://www.geeksforgeeks.org/java/methods-in-java/
**Date studied:** 2026-12-08

## Key points
- A **method** is a named block of code that does one job. You write it once and call it many times. Java has no free-standing functions: every method lives inside a **class**, interface, enum or record.
- **Parts of a declaration:**

| Part | Example | Required? |
|---|---|---|
| Modifiers | `public static` | no (default = package-private, instance) |
| Return type | `int`, `String`, `void` | **yes** (`void` = returns nothing) |
| Name | `calculateTotal` | yes |
| Parameter list | `(int qty, double price)` | parentheses yes, parameters no |
| `throws` clause | `throws IOException` | no |
| Body | `{ ... }` | yes (except `abstract` / interface methods) |

- A non-`void` method must `return` a value of a compatible type on **every** path that ends normally; otherwise it doesn't compile (`missing return statement`).
- **Why use methods:** less copy-paste, smaller pieces that are easier to read, test and debug, and one place to fix a bug.
- **Kinds by origin:**
  - **Predefined** — come with the JDK: `Math.max`, `Math.sqrt`, `String.length()`, `System.out.println`.
  - **User-defined** — the ones you write.
- **Kinds by association:**
  - **Instance method** — needs an object (`account.deposit(500)`), can use the object's fields and `this`.
  - **Static method** — belongs to the class (`Math.abs(-3)`), no object needed. Details → [Static vs Instance](02-static-vs-instance-methods.md).
- **Method signature** = name + parameter types in order, e.g. `area(double, double)`. Return type, parameter names, modifiers and `throws` are **not** part of it. Two methods in one class can't have the same signature.
- **Overloading** = same name, different parameter lists (count, types or order). Changing only the return type is not overloading — it's a compile error.
- **Call stack:** each call pushes a **stack frame** (parameters, locals, return address). When the method returns, its frame is popped and control goes back to the caller → last called, first finished (LIFO). Too-deep recursion overflows it → `StackOverflowError`.
- **Naming:** camelCase, start lowercase, usually a verb: `printReport`, `isValid`, `getName`. Convention only — the compiler doesn't enforce it.
- **Java is always pass-by-value** (my addition): primitives are copied; for objects the *reference* is copied. So a method can change an object's contents, but reassigning the parameter doesn't affect the caller's variable.
- **Parameters vs arguments** (my addition): parameters are the variables in the declaration; arguments are the actual values at the call.
- **Recursion** (my addition): a method may call itself; it needs a base case.
- **Varargs** (my addition): `int sum(int... nums)` takes any number of ints → [Varargs](05-varargs.md).
- **Modern bits** (my addition): `var` works for local variables inside methods but **not** for parameters or return types; records generate accessor methods (`point.x()`) for you.

## Example
```java
import java.util.Arrays;

public class Main {

    // static, user-defined, returns a value
    static double area(double length, double width) {
        return length * width;
    }

    // overload: same name, different parameter list
    static double area(double radius) {
        return Math.PI * radius * radius;
    }

    // void method: does something, returns nothing
    static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }

    // recursion + call stack
    static int factorial(int n) {
        if (n <= 1) return 1;            // base case
        return n * factorial(n - 1);
    }

    // pass-by-value demo
    static void tryToChange(int number, int[] values) {
        number = 99;          // changes only the local copy
        values[0] = 99;       // changes the array the caller also sees
        values = new int[]{-1}; // reassigning the copy of the reference: caller unaffected
    }

    public static void main(String[] args) {
        greet("Asha");                                   // Hello, Asha!
        System.out.println(area(4, 2.5));                // 10.0
        System.out.printf("%.2f%n", area(1));            // 3.14
        System.out.println(factorial(5));                // 120

        // predefined methods
        System.out.println(Math.max(7, 12));             // 12
        System.out.println(Math.sqrt(81));               // 9.0

        // instance method needs an object
        Counter c = new Counter();
        c.increment();
        c.increment();
        System.out.println(c.getCount());                // 2

        int n = 5;
        int[] arr = {1, 2, 3};
        tryToChange(n, arr);
        System.out.println(n + " " + Arrays.toString(arr)); // 5 [99, 2, 3]
    }
    // ❌ static int area(double l, double w) { ... }
    //    error: method area(double,double) is already defined in class Main
    // ❌ static int broken(int x) { if (x > 0) return 1; }
    //    error: missing return statement
}

class Counter {
    private int count;

    void increment() {      // instance method: uses this object's field
        count++;
    }

    int getCount() {
        return count;
    }
}
```

## Common mistakes / gotchas
- Calling an instance method from `static main` without an object → `non-static method ... cannot be referenced from a static context`.
- Thinking a method can "swap" two caller variables — pass-by-value means it can't.
- Forgetting a `return` on one branch of an `if` in a non-void method.
- Overloads that differ only by return type don't compile.
- Unreachable code after `return` is a compile error (`unreachable statement`), not a warning.
- Recursion without a reachable base case → `StackOverflowError` at runtime.

## My doubts / to revisit
- [ ] How does overload resolution pick between `area(int)` and `area(double)` when I pass a `long`? (widening vs boxing vs varargs order)
- [ ] When is a method small enough? Rules of thumb for splitting long methods.
- [ ] Does the JIT inline small methods so there's no call-stack cost?
