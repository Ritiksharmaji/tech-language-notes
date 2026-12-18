# Bounded Types — JavaScript vs Java

> Companion to [03-bounded-types.md](../../geeksforgeeks-notes/10-generics/03-bounded-types.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has no type parameters, so it has nothing to bound. The closest JS habit is **duck typing** — call the method and hope it exists — or a manual runtime check (`typeof`, `instanceof`). JSDoc can describe a bound (`@template {number} T`) but only editors read it. In Java, `<T extends Bound>` is checked by the compiler.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Restrict what a "T" can be | runtime check, or nothing | `<T extends Number>` |
| Calling the bound's methods | duck typing — may crash | allowed, compiler guarantees them |
| Wrong type passed | runtime error (or silent nonsense) | compile error: *not within bounds* |
| Several requirements | several runtime checks | `<T extends A & B>` (class first) |
| Lower bound on a type parameter | — | ❌ only wildcards have `super` |
| JSDoc form | `@template {number} T` (comment) | real syntax |

## 1. Bounding T so you can use its methods

**JavaScript**
```js
/** @template {number} T @param {T[]} xs */
function average(xs) {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}
console.log(average([1, 2, 3, 4]));   // 2.5
console.log(average(["1", "2"]));     // 6 — "0"+"1"+"2" = "012" / 2 — wrong, no error
```

**Java**
```java
<T extends Number> double average(List<T> xs) {
    double t = 0;
    for (T x : xs) t += x.doubleValue();   // allowed: every T is a Number
    return t / xs.size();
}
System.out.println(average(List.of(1, 2, 3, 4)));   // 2.5
System.out.println(average(List.of(1.5, 2.5)));     // 2.0
// average(List.of("1", "2"));   // ❌ method average in class ... cannot be applied to given types (String is not a Number)
```

**What changed:** the bound lets Java call `doubleValue()` on `T` without casting and blocks strings at compile time. JS happily "averages" strings into a wrong answer.

## 2. A bounded generic class

**JavaScript**
```js
class Animal { sound() { return "..."; } }
class Dog extends Animal { sound() { return "Woof"; } }
class Shelter {
  constructor(animal) {
    if (!(animal instanceof Animal)) throw new TypeError("need an Animal"); // manual bound
    this.animal = animal;
  }
  speak() { return this.animal.sound(); }
}
console.log(new Shelter(new Dog()).speak()); // Woof
try { new Shelter("Asha"); } catch (e) { console.log(e.message); } // need an Animal
```

**Java**
```java
class Animal { String sound() { return "..."; } }
class Dog extends Animal { String sound() { return "Woof"; } }
class Shelter<T extends Animal> {
    private final T animal;
    Shelter(T animal) { this.animal = animal; }
    String speak() { return animal.sound(); }
    T get() { return animal; }               // keeps the exact type
}
Shelter<Dog> s = new Shelter<>(new Dog());
System.out.println(s.speak());               // Woof
Dog d = s.get();                             // no cast — still a Dog
// Shelter<String> bad;   // ❌ type argument String is not within bounds of type-variable T
```

**What changed:** the JS check runs every time an object is created and throws at runtime; the Java bound is checked once, by the compiler, and `get()` still returns the precise `Dog` type.

## 3. Recursive bound: comparing with itself

**JavaScript**
```js
// "Things that can be compared" — in JS, < works on numbers and strings, so max just works (or doesn't).
const max = xs => xs.reduce((a, b) => (b > a ? b : a));
console.log(max([3, 9, 4]), max(["Ravi", "Asha", "Meera"])); // 9 Ravi
console.log(max([{ n: 1 }, { n: 2 }]));                       // { n: 1 } — objects compare as strings, meaningless
```

**Java**
```java
<T extends Comparable<T>> T max(List<T> xs) {
    T best = xs.get(0);
    for (T x : xs) if (x.compareTo(best) > 0) best = x;
    return best;
}
System.out.println(max(List.of(3, 9, 4)) + " " + max(List.of("Ravi", "Asha", "Meera"))); // 9 Ravi
// max(List.of(new Object()));   // ❌ method max in class ... cannot be applied to given types (Object is not Comparable)
```

**What changed:** `T extends Comparable<T>` means "T knows how to compare with another T". Java refuses lists of things that can't be ordered; JS compares anything and may give a meaningless result.

## 4. Multiple bounds with `&`

**JavaScript**
```js
// Two requirements = two runtime checks.
function describe(x) {
  if (typeof x.length !== "number" || typeof x.charAt !== "function") throw new TypeError("not text-like");
  return `${x.charAt(0)}... (${x.length})`;
}
console.log(describe("Meera"));    // M... (5)
```

**Java**
```java
<T extends CharSequence & Comparable<T>> String describe(T a, T b) {
    T first = a.compareTo(b) <= 0 ? a : b;        // from Comparable
    return first.charAt(0) + "... (" + first.length() + ")"; // from CharSequence
}
System.out.println(describe("Meera", "Ravi"));    // M... (5)
// <T extends Runnable & Thread>   // ❌ interface expected here — the class must come first
```

**What changed:** Java combines bounds with `&` (at most one class, listed first) and you may call methods from all of them. JS has no way to state "both" except checking each property by hand.

## 5. No lower bound on type parameters

**JavaScript**
```js
// No concept — any array accepts any value.
const fill = arr => { arr.push(1, 2); return arr; };
console.log(fill([]));   // [ 1, 2 ]
```

**Java**
```java
// <T super Integer> void fill(List<T> l) {}   // ❌ > expected — type parameters can't use super
void fill(List<? super Integer> l) { l.add(1); l.add(2); }   // use a lower-bounded wildcard instead
List<Number> nums = new ArrayList<>();
fill(nums);
System.out.println(nums);   // [1, 2]
```

**What changed:** a type parameter can only have `extends` bounds; "this or a supertype" is only expressible with a wildcard `? super`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Bounded type | duck typing / `instanceof` at runtime | `<T extends Bound>` at compile time |
| Use bound's methods | hope they exist | guaranteed |
| Wrong argument | runtime error or wrong result | *not within bounds* compile error |
| Self comparison | `<` on anything | `<T extends Comparable<T>>` |
| Several bounds | several checks | `A & B` (class first) |
| Lower bound | — | only `? super` wildcards |
