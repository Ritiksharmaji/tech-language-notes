# Functional Interface — JavaScript vs Java

> Companion to [03-functional-interface.md](../../geeksforgeeks-notes/06-interfaces/03-functional-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Functions are values | ✅ always | ❌ — a lambda is an object implementing a one-method interface |
| Lambda syntax | `x => x * x` | `x -> x * x` |
| Type of a function | just `function` | a **functional interface** (`Function<Integer,Integer>`, your own…) |
| Calling it | `f(5)` | `f.apply(5)` / `f.test(5)` / `f.get()` — the interface's method name |
| Ready-made shapes | not needed | `Supplier`, `Consumer`, `Predicate`, `Function`, … in `java.util.function` |
| Passing a named function | `arr.map(String)` | method reference `String::valueOf` |
| Changing captured variables | ✅ allowed | ❌ must be effectively final |

## 1. A function as a value

**JavaScript**
```js
const square = (x) => x * x;
const twice = (f, x) => f(f(x));

console.log(square(5));         // 25
console.log(twice(square, 3));  // 81
console.log(typeof square);     // function
```

**Java**
```java
@FunctionalInterface interface Square { int calc(int x); }          // exactly one abstract method

Square square = x -> x * x;                     // the lambda becomes a Square object
int twice(Square f, int x) { return f.calc(f.calc(x)); }

System.out.println(square.calc(5));             // 25 — call through the method name
System.out.println(twice(square, 3));           // 81
System.out.println(square instanceof Square);   // true
// var f = x -> x * x;   ❌ cannot infer type for local variable f (lambda expression needs an explicit target-type)
```

**What changed:** a Java lambda needs a **target type** — an interface with a single abstract method — and you call it by that method's name.

## 2. `@FunctionalInterface` — exactly one abstract method

**JavaScript**
```js
// no equivalent: any function can be passed anywhere
const discount = { apply(price) { return price * 0.9; } };
const fn = discount.apply;     // pull the method out as a plain function
console.log(fn(100));          // 90
```

**Java**
```java
@FunctionalInterface interface Discount {
    double apply(double price);                    // the one abstract method
    default Discount then(Discount next) {         // defaults don't count
        return p -> next.apply(apply(p));
    }
    static Discount flat(double off) { return p -> p - off; }   // statics don't count
    String toString();                             // Object's methods don't count either
}
// adding  double rate();  →  ❌ Unexpected @FunctionalInterface annotation
//                              Discount is not a functional interface
//                              multiple non-overriding abstract methods found in interface Discount

Discount tenPercent = p -> p * 0.9;
System.out.println(tenPercent.apply(100));                          // 90.0
System.out.println(tenPercent.then(Discount.flat(5)).apply(100));   // 85.0
```

**What changed:** the annotation is a compile-time guard: if someone adds a second abstract method, every lambda that targets the interface would break — the compiler says so at the interface itself.

## 3. The standard shapes in `java.util.function`

**JavaScript**
```js
const nextId  = () => 42;                         // takes nothing, returns
const log     = (s) => console.log("log:", s);    // takes, returns nothing
const isAdult = (age) => age >= 18;               // returns a boolean
const length  = (s) => s.length;                  // T → R
const add     = (a, b) => a + b;                  // (T, T) → T

console.log(nextId());                 // 42
log("hi");                             // log: hi
console.log(isAdult(20), length("Asha"), add(2, 3)); // true 4 5
```

**Java**
```java
Supplier<Integer>        nextId  = () -> 42;
Consumer<String>         log     = s -> System.out.println("log: " + s);
Predicate<Integer>       isAdult = age -> age >= 18;
Function<String,Integer> length  = s -> s.length();
BinaryOperator<Integer>  add     = (a, b) -> a + b;
IntUnaryOperator         dbl     = n -> n * 2;          // primitive version — no boxing

System.out.println(nextId.get());                 // 42
log.accept("hi");                                 // log: hi
System.out.println(isAdult.test(20) + " " + length.apply("Asha") + " " + add.apply(2, 3)); // true 4 5
System.out.println(dbl.applyAsInt(21));           // 42
```

**What changed:** in JS all of these are just "functions". Java names each shape so the compiler can check argument and return types — and each shape has its own method name (`get`, `accept`, `test`, `apply`).

## 4. Composing functions

**JavaScript**
```js
const trim = (s) => s.trim();
const upper = (s) => s.toUpperCase();
const pipe = (...fs) => (x) => fs.reduce((v, f) => f(v), x);   // hand-written helper

console.log(pipe(trim, upper)("  asha ")); // ASHA

const isEven = (n) => n % 2 === 0;
const isOdd = (n) => !isEven(n);
console.log([1, 2, 3, 4].filter(isOdd)); // [ 1, 3 ]
```

**Java**
```java
Function<String,String> trim = String::trim;
Function<String,String> upper = String::toUpperCase;
System.out.println(trim.andThen(upper).apply("  asha "));   // ASHA — trim first, then upper
System.out.println(upper.compose(trim).apply("  asha "));   // ASHA — compose runs trim first too

Predicate<Integer> isEven = n -> n % 2 == 0;
System.out.println(Stream.of(1, 2, 3, 4).filter(isEven.negate()).toList()); // [1, 3]
System.out.println(isEven.and(n -> n > 2).test(4));                         // true
```

**What changed:** Java's functional interfaces ship composition as `default` methods (`andThen`, `compose`, `negate`, `and`, `or`); in JS you write the helpers yourself.

## 5. Method references vs passing a function by name

**JavaScript**
```js
console.log(["1", "2", "3"].map(Number));                // [ 1, 2, 3 ]
["Asha", "Ravi"].forEach((n) => console.log(n));          // Asha  Ravi (on two lines)

class Box { constructor(v) { this.v = v; } }
console.log(["a", "b"].map((v) => new Box(v)).length);    // 2
```

**Java**
```java
System.out.println(Stream.of("1", "2", "3").map(Integer::parseInt).toList()); // [1, 2, 3]
List.of("Asha", "Ravi").forEach(System.out::println);                         // Asha  Ravi (on two lines)

record Box(String v) { }
System.out.println(Stream.of("a", "b").map(Box::new).toList().size());        // 2
```

**What changed:** Java can't pass `Integer.parseInt` as a bare value — `Integer::parseInt` is shorthand for a lambda that calls it, converted to whatever functional interface the context needs.

## 6. Captured variables — JS can change them, Java can't

**JavaScript**
```js
let total = 0;
[10, 20, 30].forEach((n) => { total += n; });   // closure updates outer variable
console.log(total); // 60
```

**Java**
```java
int total = 0;
// List.of(10, 20, 30).forEach(n -> total += n);
// ❌ local variables referenced from a lambda expression must be final or effectively final

int[] box = {0};                                     // workaround: mutate an object, not the variable
List.of(10, 20, 30).forEach(n -> box[0] += n);
System.out.println(box[0]);                          // 60
System.out.println(IntStream.of(10, 20, 30).sum());  // 60 — the idiomatic way
```

**What changed:** Java lambdas capture **values**, so the local must never change. Use a stream reduction (or an object/array holder) instead of mutating an outer variable.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Function value | any function | object of a functional interface |
| Requirement | none | exactly one abstract method (defaults, statics, Object methods don't count) |
| Guard | — | `@FunctionalInterface` |
| Call | `f(x)` | `f.apply(x)`, `p.test(x)`, `s.get()`, `c.accept(x)` |
| Built-in shapes | — | `Supplier`, `Consumer`, `Predicate`, `Function`, `BiFunction`, `UnaryOperator`, `BinaryOperator` |
| Avoid boxing | — | `IntPredicate`, `IntUnaryOperator`, … |
| Compose | write `pipe` | `andThen`, `compose`, `negate`, `and`, `or` |
| Named function | pass it directly | method reference `Type::method` |
| Captured locals | mutable | effectively final |
| Before lambdas | — | anonymous inner classes |
