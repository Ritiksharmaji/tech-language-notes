# Lambda Expressions in Java

**Source:** https://www.geeksforgeeks.org/java/lambda-expressions-java-8/
**Date studied:** 2026-12-08

## Key points
- A **lambda** (Java 8) is an anonymous function: a parameter list, the arrow `->`, and a body. It lets you pass *behaviour* as a value without writing a class or an anonymous inner class.
- A lambda has no type of its own — it always becomes an instance of a **functional interface** (an interface with exactly **one abstract method**, a.k.a. SAM). The compiler infers which one from the *target type* (variable type, method parameter, return type, cast).
- `@FunctionalInterface` is optional. It only asks the compiler to check "exactly one abstract method". `default` and `static` methods, and methods that override `Object` ones (`equals`, `toString`), don't count.
- Syntax forms:

| Form | Example | Notes |
|---|---|---|
| No params | `() -> 42` | empty `()` required |
| One param, inferred type | `x -> x * 2` | parentheses optional |
| One/many params, explicit types | `(int a, int b) -> a + b` | all typed or none typed |
| `var` params (my addition, Java 11) | `(var a, var b) -> a + b` | lets you add annotations like `@NonNull var a` |
| Expression body | `(a, b) -> a + b` | value is returned implicitly, no `return`, no `;` |
| Block body | `(a, b) -> { int s = a + b; return s; }` | needs `return` if non-void, and `;` after statements |

- **Captured variables:** a lambda can read local variables from the enclosing method only if they are **final or effectively final** (never reassigned). Fields and array elements can be changed, which is why people sometimes use a one-element array or `AtomicInteger` as a workaround (usually a design smell).
- Built-in functional interfaces in `java.util.function` (more in the next notes):

| Interface | Method | Shape |
|---|---|---|
| `Predicate<T>` | `test` | `T -> boolean` |
| `Function<T,R>` | `apply` | `T -> R` |
| `Consumer<T>` | `accept` | `T -> void` |
| `Supplier<T>` | `get` | `() -> T` |
| `UnaryOperator<T>` / `BinaryOperator<T>` | `apply` | `T -> T` / `(T,T) -> T` |
| `BiFunction<T,U,R>` | `apply` | `(T,U) -> R` |
| `Comparator<T>` (in `java.util`) | `compare` | `(T,T) -> int` |

- Primitive variants (`IntPredicate`, `IntFunction`, `ToIntFunction`, `IntBinaryOperator`, ...) avoid boxing (my addition).
- Typical uses: `list.forEach(...)`, `list.removeIf(...)`, `list.sort(...)`, `map.computeIfAbsent(...)`, stream pipelines, `Runnable`/`Callable` for threads, event handlers.
- Calling `run()` on a `Runnable` lambda just runs it on the *current* thread — a lambda is not a thread.
- **Valid vs invalid** examples:
  - ✅ `() -> {}` (empty body), `(String s) -> s.length()`, `(a, b) -> { return a; }` (unused param is fine)
  - ❌ `(int a, b) -> a + b` — mixing typed and untyped params
  - ❌ `x -> { return x }` — missing `;` inside block
  - ❌ `x -> return x;` — `return` only allowed inside a block
- A syntactically fine lambda can still fail if it doesn't match the target's method shape (wrong param count, returns a value where `void`/`boolean` expected, etc.).
- **Lambda vs anonymous class** (my addition):

| | Lambda | Anonymous class |
|---|---|---|
| Works with | functional interfaces only | any interface or abstract/concrete class |
| `this` means | the enclosing instance | the anonymous object itself |
| Can have state (fields) | ❌ | ✅ |
| Shadow enclosing local names | ❌ compile error | ✅ allowed |
| Compiled to | `invokedynamic` (no extra `.class` file) | `Outer$1.class` |

- Lambdas can be stored, passed and returned, so methods can return functions (higher-order functions), e.g. `Function<Integer,Integer> adder(int n) { return x -> x + n; }` (my addition).
- Lambdas can't throw checked exceptions unless the interface method declares them — `Function.apply` doesn't, so `IOException` inside a `map` lambda must be caught or wrapped (my addition).

## Example
```java
import java.util.*;
import java.util.function.*;

public class Main {
    @FunctionalInterface
    interface Calculator {
        int compute(int a, int b);          // the single abstract method

        default String describe() {         // default methods don't break "functional"
            return "calculator";
        }
    }

    static Function<Integer, Integer> adder(int n) {   // returns a function
        return x -> x + n;                              // captures n
    }

    public static void main(String[] args) {
        // 1. lambdas implementing our own functional interface
        Calculator add = (a, b) -> a + b;               // expression body
        Calculator max = (int a, int b) -> {            // block body with explicit types
            if (a > b) return a;
            return b;
        };
        System.out.println(add.compute(4, 5));          // 9
        System.out.println(max.compute(4, 5));          // 5
        System.out.println(add.describe());             // calculator

        // 2. zero, one and two parameters with built-in interfaces
        Supplier<String> hello = () -> "hello";
        UnaryOperator<String> shout = s -> s.toUpperCase() + "!";
        BiFunction<String, Integer, String> repeat = (s, n) -> s.repeat(n);
        System.out.println(hello.get());                // hello
        System.out.println(shout.apply("asha"));        // ASHA!
        System.out.println(repeat.apply("ab", 3));      // ababab

        // 3. capturing an effectively-final local variable
        int bonus = 10;
        IntUnaryOperator withBonus = marks -> marks + bonus;
        System.out.println(withBonus.applyAsInt(75));   // 85
        // bonus = 20;   // ❌ error: local variables referenced from a lambda expression must be final or effectively final

        // 4. a function that returns a function
        Function<Integer, Integer> add5 = adder(5);
        System.out.println(add5.apply(3));              // 8

        // 5. lambdas with collections
        List<String> names = new ArrayList<>(List.of("Ravi", "Asha", "Meera", "Dev"));
        names.removeIf(n -> n.length() < 4);
        names.sort((x, y) -> x.compareTo(y));
        System.out.println(names);                      // [Asha, Meera, Ravi]
        names.forEach(n -> System.out.print(n.charAt(0)));  // AMR
        System.out.println();

        // 6. Runnable is also functional; run() executes on the CURRENT thread
        Runnable task = () -> System.out.println("running on " + Thread.currentThread().getName());
        task.run();                                     // running on main

        // 7. 'this' in a lambda vs an anonymous class
        new Main().thisDemo();
    }

    void thisDemo() {
        Runnable lambda = () -> System.out.println(this.getClass().getSimpleName());
        Runnable anon = new Runnable() {
            public void run() {
                System.out.println(this.getClass().getSimpleName().isEmpty() ? "(anonymous)" : "named");
            }
        };
        lambda.run();                                   // Main
        anon.run();                                     // (anonymous)
    }
}
```

## Common mistakes / gotchas
- Trying to modify a captured local (`count++` inside `forEach`) → compile error. Use a stream `count()`/`sum()` instead of mutating.
- Forgetting that `(int a, b)` (mixed typed/untyped) is illegal.
- Writing `return` in an expression body, or forgetting `return` in a non-void block body.
- Declaring a lambda parameter with the same name as an existing local → `variable x is already defined`.
- Assuming `this` inside a lambda refers to the lambda — it refers to the enclosing object.
- Very long lambdas hurt readability; extract a method and use a method reference.
- Overloaded methods taking different functional interfaces (e.g. `submit(Runnable)` vs `submit(Callable)`) can make a lambda ambiguous; add a cast or explicit types.

## My doubts / to revisit
- [ ] How exactly does `invokedynamic` + `LambdaMetafactory` create lambda objects at runtime?
- [ ] Is a non-capturing lambda really a singleton (same instance every time)?
- [ ] Best pattern for checked exceptions inside lambdas (wrapper functional interfaces vs. try/catch).
