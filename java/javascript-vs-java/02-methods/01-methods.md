# Methods — JavaScript vs Java

> Companion to [01-methods.md](../../geeksforgeeks-notes/02-methods/01-methods.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Where functions live | anywhere — top level, inside objects, inside other functions | only inside a class / interface / enum / record |
| Return type | not declared | **must** be declared (`void` = nothing) |
| Parameter types | not declared | **must** be declared |
| Missing return | returns `undefined` | compile error `missing return statement` |
| Same name, different params | last definition wins | **overloading** — both exist |
| Passing values | primitives by value, objects by sharing | always by value (the reference is copied for objects) |
| Too-deep recursion | `RangeError: Maximum call stack size exceeded` | `StackOverflowError` |

## 1. Declaring and calling

**JavaScript**
```js
function area(width, height) {
  return width * height;
}

const perimeter = (w, h) => 2 * (w + h); // arrow function, can live anywhere

console.log(area(4, 5));      // 20
console.log(perimeter(4, 5)); // 18
```

**Java**
```java
public class Main {
    static double area(double width, double height) {   // modifiers, return type, name, params
        return width * height;
    }

    static double perimeter(double w, double h) {
        return 2 * (w + h);
    }

    public static void main(String[] args) {
        System.out.println(area(4, 5));      // 20.0
        System.out.println(perimeter(4, 5)); // 18.0
    }
}
```

**What changed:** every method sits in a class and spells out its return type and parameter types.

## 2. Return values — optional in JS, enforced in Java

**JavaScript**
```js
function grade(marks) {
  if (marks >= 40) {
    return "pass";
  }
  // forgot the other branch — JS quietly returns undefined
}

console.log(grade(75)); // pass
console.log(grade(20)); // undefined
```

**Java**
```java
String grade(int marks) {
    if (marks >= 40) {
        return "pass";
    }
    return "fail";   // remove this line → ❌ missing return statement
}

void greet(String name) {          // void = returns nothing
    System.out.println("Hi " + name);
    // return 5;                   // ❌ incompatible types: unexpected return value
}

System.out.println(grade(75)); // pass
System.out.println(grade(20)); // fail
greet("Asha");                 // Hi Asha
```

**What changed:** Java checks at compile time that every path returns a value of the declared type.

## 3. Overloading — JS overwrites, Java keeps both

**JavaScript**
```js
// (two `function describe` declarations work in a classic script — the later wins;
//  in an ES module they're a SyntaxError, so this demo uses var to show the overwrite)
var describe = function (x) {
  return "one value: " + x;
};
var describe = function (x, y) {   // replaces the first one entirely
  return "two values: " + x + ", " + y;
};

console.log(describe(1));    // two values: 1, undefined
console.log(describe(1, 2)); // two values: 1, 2

// the JS way: one function that checks its arguments
function show(x, y) {
  return y === undefined ? `one: ${x}` : `two: ${x}, ${y}`;
}
console.log(show(1), "|", show(1, 2)); // one: 1 | two: 1, 2
```

**Java**
```java
String describe(int x)          { return "one int: " + x; }
String describe(int x, int y)   { return "two ints: " + x + ", " + y; }
String describe(String s)       { return "a string: " + s; }
// int describe(int x) { ... }  // ❌ method describe(int) is already defined — return type isn't part of the signature

System.out.println(describe(1));      // one int: 1
System.out.println(describe(1, 2));   // two ints: 1, 2
System.out.println(describe("Ravi")); // a string: Ravi
```

**What changed:** Java picks the method by its **signature** (name + parameter types) at compile time, so same-named methods can coexist.

## 4. Pass-by-value — the same idea in both

**JavaScript**
```js
function tryChange(n, user) {
  n = 99;               // local copy only
  user.name = "Ravi";   // changes the shared object
  user = { name: "X" }; // rebinds the local variable only
}

let count = 1;
const person = { name: "Asha" };
tryChange(count, person);
console.log(count, person.name); // 1 Ravi
```

**Java**
```java
class User { String name; User(String n) { name = n; } }

void tryChange(int n, User user) {
    n = 99;                  // local copy only
    user.name = "Ravi";      // changes the object the caller also sees
    user = new User("X");    // rebinds the local parameter only
}

int count = 1;
User person = new User("Asha");
tryChange(count, person);
System.out.println(count + " " + person.name); // 1 Ravi
```

**What changed:** nothing — both copy the value (or the reference). Neither can write a `swap(a, b)` that changes the caller's variables.

## 5. Recursion and the call stack

**JavaScript**
```js
function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
console.log(factorial(5)); // 120

function forever(n) { return forever(n + 1); } // no base case
try {
  forever(0);
} catch (e) {
  console.log(e.constructor.name, "-", e.message); // RangeError - Maximum call stack size exceeded
}
```

**Java**
```java
long factorial(int n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}
System.out.println(factorial(5)); // 120

int forever(int n) { return forever(n + 1); }   // no base case
try {
    forever(0);
} catch (StackOverflowError e) {
    System.out.println("caught " + e.getClass().getSimpleName()); // caught StackOverflowError
}
```

**What changed:** same LIFO stack of frames; Java reports overflow as an `Error` (not an `Exception`), which normal code shouldn't catch — done here only to show it.

## 6. Instance vs static (object methods vs plain functions)

**JavaScript**
```js
class Account {
  constructor(balance) { this.balance = balance; }
  deposit(amount) { this.balance += amount; return this.balance; } // uses this
}
const acc = new Account(100);
console.log(acc.deposit(50)); // 150
console.log(Math.max(3, 9));  // 9 — plain function on a namespace object
```

**Java**
```java
public class Main {
    static class Account {
        double balance;
        Account(double balance) { this.balance = balance; }
        double deposit(double amount) { balance += amount; return balance; } // instance method
    }

    public static void main(String[] args) {
        Account acc = new Account(100);
        System.out.println(acc.deposit(50)); // 150.0
        System.out.println(Math.max(3, 9));  // 9 — static method, no object needed
    }
}
```

**What changed:** JS "utility functions" become Java `static` methods; methods that read object state stay instance methods. More in [02-static-vs-instance-methods.md](02-static-vs-instance-methods.md).

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Declare | `function f(a) {}` / `const f = (a) => {}` | `static int f(int a) {}` inside a class |
| Types | none | return type + every parameter type |
| Missing return | `undefined` | compile error |
| Same name twice | later one replaces earlier | overloading by signature |
| Return-type-only difference | n/a | compile error |
| Argument passing | value / shared reference | value / copied reference — same behaviour |
| Stack overflow | `RangeError` | `StackOverflowError` |
| Free functions | yes | no — use `static` methods |
