# Method References — JavaScript vs Java

> Companion to [05-method-references.md](../../geeksforgeeks-notes/12-java-8-features/05-method-references.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Pass a function without calling it | just its name: `arr.map(Number)` | `Integer::parseInt` (`::` operator) |
| Static helper | `Math.abs` | `Math::abs` |
| Method of one object | `obj.fn.bind(obj)` (or an arrow) | `obj::fn` (bound automatically) |
| Method of "each element" | `s => s.toUpperCase()` (no shorthand) | `String::toUpperCase` |
| Constructor | `(x) => new Thing(x)` | `Thing::new`, `String[]::new` |
| Extra fixed args | arrow or `bind(null, arg)` | not possible — use a lambda |

## 1. Static methods

**JavaScript**
```js
console.log(["1", "22", "333"].map(Number));     // [ 1, 22, 333 ]
console.log([-3, 4, -5].map(Math.abs));          // [ 3, 4, 5 ]
// Careful: map passes (value, index, array) — parseInt uses the index as radix!
console.log(["10", "10", "10"].map(parseInt));   // [ 10, NaN, 2 ]
```

**Java**
```java
List<Integer> nums = Stream.of("1", "22", "333").map(Integer::parseInt).toList();
System.out.println(nums);                                              // [1, 22, 333]
System.out.println(Stream.of(-3, 4, -5).map(Math::abs).toList());      // [3, 4, 5]
System.out.println(Stream.of("10", "10", "10").map(Integer::parseInt).toList()); // [10, 10, 10]
```

**What changed:** Java's `map` hands over exactly one argument (the `Function` shape), so the famous JS `parseInt` index bug can't happen.

## 2. Bound references (a particular object)

**JavaScript**
```js
class Greeter {
  constructor(prefix) { this.prefix = prefix; }
  greet(name) { return `${this.prefix}, ${name}`; }
}
const g = new Greeter("Hi");
try {
  ["Asha"].map(g.greet);                 // `this` is lost
} catch (e) {
  console.log(e.constructor.name);       // TypeError
}
console.log(["Asha", "Ravi"].map(g.greet.bind(g))); // [ 'Hi, Asha', 'Hi, Ravi' ]
```

**Java**
```java
class Greeter {
    final String prefix;
    Greeter(String prefix) { this.prefix = prefix; }
    String greet(String name) { return prefix + ", " + name; }
}
Greeter g = new Greeter("Hi");
System.out.println(Stream.of("Asha", "Ravi").map(g::greet).toList()); // [Hi, Asha, Hi, Ravi]
List.of("done").forEach(System.out::println);                         // done  (System.out is the bound object)
```

**What changed:** `obj::method` remembers its object automatically — there's no "lost `this`" problem, so nothing like `bind` is needed.

## 3. Unbound references (any object of a type)

**JavaScript**
```js
// No shorthand: you write the arrow every time.
console.log(["asha", "ravi"].map((s) => s.toUpperCase())); // [ 'ASHA', 'RAVI' ]
const names = ["meena", "Asha", "ravi"];
console.log(names.sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }))); // [ 'Asha', 'meena', 'ravi' ]
```

**Java**
```java
System.out.println(Stream.of("asha", "ravi").map(String::toUpperCase).toList()); // [ASHA, RAVI]

List<String> names = new ArrayList<>(List.of("meena", "Asha", "ravi"));
names.sort(String::compareToIgnoreCase);   // (a, b) -> a.compareToIgnoreCase(b)
System.out.println(names);                 // [Asha, meena, ravi]
```

**What changed:** `Type::instanceMethod` means "call it on the **first** argument" — a shorthand JS doesn't have.

## 4. Constructor references

**JavaScript**
```js
class Box {
  constructor(label = "empty") { this.label = label; }
}
const boxes = ["pen", "book"].map((l) => new Box(l));
console.log(boxes.map((b) => b.label)); // [ 'pen', 'book' ]
console.log(Array.from(["x", "y"]));    // [ 'x', 'y' ]
```

**Java**
```java
import java.util.function.*;

class Box {
    final String label;
    Box() { this("empty"); }
    Box(String label) { this.label = label; }
}
Function<String, Box> withLabel = Box::new;   // picks Box(String)
Supplier<Box> blank = Box::new;               // picks Box()
System.out.println(withLabel.apply("pen").label + " " + blank.get().label); // pen empty

String[] arr = Stream.of("x", "y").toArray(String[]::new);  // array constructor
System.out.println(arr.length + " " + arr[0]);              // 2 x
```

**What changed:** `Box::new` chooses the constructor by the target interface's shape; JS needs an arrow because `new` can't be passed around.

## 5. When a reference doesn't fit

**JavaScript**
```js
// Extra fixed argument: arrow or bind.
const drop1 = (s) => s.slice(1);
console.log(["#a", "#b"].map(drop1)); // [ 'a', 'b' ]
```

**Java**
```java
System.out.println(Stream.of("#a", "#b").map(s -> s.substring(1)).toList()); // [a, b]
// .map(String::substring(1))           // ❌ no arguments allowed in a method reference — use a lambda
// Function<Integer, String> f = Integer::toString;  // ❌ incompatible types: invalid method reference (ambiguous: static toString(int) vs instance toString())
Function<Integer, String> ok = i -> Integer.toString(i);
System.out.println(ok.apply(42)); // 42
```

**What changed:** method references only forward arguments as-is. Anything extra (constants, reordering, ambiguous overloads) → write a lambda.

## Summary

| Kind | JavaScript | Java |
|---|---|---|
| Static | `arr.map(Math.abs)` | `Math::abs` |
| Bound | `obj.fn.bind(obj)` | `obj::fn` |
| Unbound | `x => x.fn()` | `Type::fn` |
| Constructor | `x => new T(x)` | `T::new`, `T[]::new` |
| Extra args | arrow / `bind` | lambda only |
