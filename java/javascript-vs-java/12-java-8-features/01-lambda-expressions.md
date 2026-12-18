# Lambda Expressions — JavaScript vs Java

> Companion to [01-lambda-expressions.md](../../geeksforgeeks-notes/12-java-8-features/01-lambda-expressions.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Syntax | `(a, b) => a + b` | `(a, b) -> a + b` |
| Type of a lambda | it's a normal `Function` object | no type of its own — becomes a **functional interface** instance |
| Calling it | `fn(2, 3)` | `fn.apply(2, 3)` / `test` / `accept` / `get` (the interface's method name) |
| Captured locals | can be read **and** reassigned | must be **effectively final** |
| `this` inside | arrow: outer `this`; `function`: its own | always the enclosing object |
| Throwing | anything, any time | checked exceptions only if the interface method declares them |

## 1. Basic syntax

**JavaScript**
```js
const twice = (x) => x * 2;          // expression body
const add = (a, b) => a + b;
const hello = () => "hi";            // no params
const sumAll = (a, b) => {           // block body needs return
  const s = a + b;
  return s;
};
console.log(twice(4), add(2, 3), hello(), sumAll(1, 1)); // 8 5 hi 2
```

**Java**
```java
import java.util.function.*;

Function<Integer, Integer> twice = x -> x * 2;
BinaryOperator<Integer> add = (a, b) -> a + b;
Supplier<String> hello = () -> "hi";
BinaryOperator<Integer> sumAll = (a, b) -> {
    int s = a + b;
    return s;
};
System.out.println(twice.apply(4) + " " + add.apply(2, 3) + " " + hello.get() + " " + sumAll.apply(1, 1)); // 8 5 hi 2
// (int a, b) -> a + b   // ❌ mixing typed and untyped params is a compile error
```

**What changed:** `=>` becomes `->`, and you call the lambda through its interface's method (`apply`, `get`) instead of `()`.

## 2. A lambda needs a target type (functional interface)

**JavaScript**
```js
// Any function can go anywhere — the shape is only checked when it runs.
const check = (n) => n > 0;
console.log(typeof check);         // function
console.log([3, -1, 5].filter(check)); // [ 3, 5 ]
```

**Java**
```java
@FunctionalInterface interface Checker {
    boolean check(int n);   // exactly one abstract method
}

Checker positive = n -> n > 0;
System.out.println(positive.check(3));  // true
System.out.println(positive.check(-1)); // false

// var bad = n -> n > 0;  // ❌ cannot infer type: lambda expression needs an explicit target-type
```

**What changed:** Java has no "function type". The compiler turns the lambda into an object of whatever single-method interface the context expects.

## 3. Capturing variables

**JavaScript**
```js
let count = 0;
[1, 2, 3].forEach((n) => { count += n; }); // closures can reassign outer variables
console.log(count); // 6
```

**Java**
```java
List<Integer> nums = List.of(1, 2, 3);
int base = 10;                        // effectively final — never reassigned
nums.forEach(n -> System.out.print((base + n) + " ")); // 11 12 13
System.out.println();

// int count = 0;
// nums.forEach(n -> count += n);     // ❌ local variables referenced from a lambda expression must be final or effectively final

int total = nums.stream().mapToInt(Integer::intValue).sum(); // the Java way
System.out.println(total); // 6
```

**What changed:** Java lambdas can read outer locals but not reassign them — you compute the result (`sum`, `reduce`) instead of mutating a counter.

## 4. `this` inside a lambda

**JavaScript**
```js
class Timer {
  constructor() { this.name = "Asha's timer"; }
  arrow() { return (() => this.name)(); }               // arrow: outer this
  regular() { return (function () { return this; })(); } // function: own this (undefined in modules)
}
const t = new Timer();
console.log(t.arrow());   // Asha's timer
console.log(t.regular()); // undefined
```

**Java**
```java
class Timer {
    String name = "Ravi's timer";
    String viaLambda() {
        Supplier<String> s = () -> this.name;   // this = the Timer
        return s.get();
    }
    String viaAnonymous() {
        Supplier<String> s = new Supplier<>() {
            public String get() { return this.getClass().isAnonymousClass() ? "the anonymous Supplier" : "?"; } // own this
        };
        return s.get();
    }
}
Timer t = new Timer();
System.out.println(t.viaLambda());            // Ravi's timer
System.out.println(t.viaAnonymous());         // the anonymous Supplier
```

**What changed:** a Java lambda behaves like a JS **arrow** function for `this`; an anonymous class behaves like a JS `function` (its own `this`).

## 5. Returning functions (higher-order)

**JavaScript**
```js
const adder = (n) => (x) => x + n;
const add5 = adder(5);
console.log(add5(10)); // 15
```

**Java**
```java
Function<Integer, Integer> adder(int n) {
    return x -> x + n;
}
Function<Integer, Integer> add5 = adder(5);
System.out.println(add5.apply(10)); // 15

Function<Integer, Function<Integer, Integer>> curried = n -> x -> x + n;
System.out.println(curried.apply(5).apply(10)); // 15
```

**What changed:** same idea, but the types spell out every level (`Function<Integer, Function<Integer, Integer>>`).

## 6. Lambdas and checked exceptions

**JavaScript**
```js
const parse = (s) => {
  const n = Number(s);
  if (Number.isNaN(n)) throw new Error("bad number: " + s);
  return n;
};
try {
  ["1", "x"].map(parse);
} catch (e) {
  console.log(e.message); // bad number: x
}
```

**Java**
```java
import java.io.IOException;

String load(String name) throws IOException {
    if (name.isEmpty()) throw new IOException("empty name");
    return "data:" + name;
}

// List.of("a").forEach(n -> load(n));   // ❌ unreported exception java.io.IOException; must be caught or declared to be thrown
List.of("a", "").forEach(n -> {
    try {
        System.out.println(load(n));
    } catch (IOException e) {
        System.out.println("caught " + e.getMessage());
    }
});
// data:a
// caught empty name
```

**What changed:** JS lambdas can throw anything; Java's built-in interfaces (`Function`, `Consumer`, ...) don't declare checked exceptions, so you catch or wrap them inside the lambda.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Arrow | `=>` | `->` |
| What it is | a `Function` value | an instance of a functional interface |
| Invoke | `f(x)` | `f.apply(x)` / `test` / `accept` / `get` |
| Outer locals | read + write | read only (effectively final) |
| `this` | arrow = outer | always outer |
| Errors | throw anything | checked exceptions must be handled inside |
