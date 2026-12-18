# Generic Classes — JavaScript vs Java

> Companion to [01-generic-classes.md](../../geeksforgeeks-notes/10-generics/01-generic-classes.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no generics** — every variable can already hold any type, so a "box" class just works for everything. What JS lacks is the *checking*. The JS examples below use plain dynamic code, with JSDoc `@template` comments showing how editors (and TypeScript) would describe the type; they are only comments and change nothing at runtime.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Reusable container | any class — values are untyped | `class Box<T>` |
| Type of contents | unknown until runtime | fixed per use: `Box<String>` |
| Wrong type put in | accepted silently | compile error |
| Reading a value back | no cast, but no guarantee | no cast, guaranteed type |
| Primitive contents | `new Box(5)` fine | `Box<int>` ❌ → `Box<Integer>` |
| Type hints | JSDoc `@template T` (comments) | real type parameters |
| Generic function | any function | `static <T> T first(List<T> l)` |

## 1. A simple box

**JavaScript**
```js
/** @template T */
class Box {
  /** @param {T} value */
  constructor(value) { this.value = value; }
  /** @returns {T} */
  get() { return this.value; }
}
const nameBox = new Box("Asha");
const ageBox = new Box(21);
console.log(nameBox.get().toUpperCase(), ageBox.get() + 1); // ASHA 22
```

**Java**
```java
class Box<T> {
    private T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
}
Box<String> nameBox = new Box<>("Asha");     // diamond <> infers String
Box<Integer> ageBox = new Box<>(21);
System.out.println(nameBox.get().toUpperCase() + " " + (ageBox.get() + 1)); // ASHA 22
```

**What changed:** the shape is identical; Java adds `<T>` so each `Box` remembers (at compile time) what it holds.

## 2. Type safety: compile time vs runtime

**JavaScript**
```js
class Box { constructor(v) { this.value = v; } get() { return this.value; } }
const nameBox = new Box("Asha");
nameBox.value = 42;                   // nothing stops this
try {
  nameBox.get().toUpperCase();
} catch (e) {
  console.log(e.constructor.name);    // TypeError — found only when the line runs
}
```

**Java**
```java
class Box<T> {
    private T value;
    Box(T value) { this.value = value; }
    void set(T value) { this.value = value; }
    T get() { return value; }
}
Box<String> nameBox = new Box<>("Asha");
// nameBox.set(42);                  // ❌ incompatible types: int cannot be converted to String
String s = nameBox.get();            // no cast needed
System.out.println(s.length());      // 4
```

**What changed:** the mistake moves from a runtime `TypeError` to a compile error, and you never write a cast when reading.

## 3. Several type parameters

**JavaScript**
```js
/** @template K, V */
class Pair {
  /** @param {K} key @param {V} value */
  constructor(key, value) { this.key = key; this.value = value; }
  toString() { return `${this.key}=${this.value}`; }
}
console.log(String(new Pair("Ravi", 35))); // Ravi=35
```

**Java**
```java
record Pair<K, V>(K key, V value) {
    public String toString() { return key + "=" + value; }
}
Pair<String, Integer> p = new Pair<>("Ravi", 35);
System.out.println(p);               // Ravi=35
String k = p.key();
int v = p.value();                   // auto-unboxed
System.out.println(k + " " + (v + 1)); // Ravi 36
```

**What changed:** Java lists every type parameter (`K, V`) and checks both; a generic `record` is the short way to write a pair.

## 4. Primitives must be boxed

**JavaScript**
```js
class Box { constructor(v) { this.value = v; } }
const b = new Box(5);                 // numbers are fine — no primitive/object split for generics
console.log(typeof b.value);          // number
```

**Java**
```java
class Box<T> { T value; Box(T v) { value = v; } }
// Box<int> b = new Box<>(5);        // ❌ unexpected type (required: reference, found: int)
Box<Integer> b = new Box<>(5);        // 5 autoboxed to Integer
System.out.println(b.value.getClass().getSimpleName()); // Integer
```

**What changed:** Java type arguments must be reference types, so `int` becomes `Integer` (autoboxing does it for you).

## 5. Generic methods

**JavaScript**
```js
/**
 * @template T
 * @param {T[]} list
 * @returns {T | undefined}
 */
function firstOf(list) { return list[0]; }
console.log(firstOf(["Asha", "Ravi"]), firstOf([3, 4])); // Asha 3
```

**Java**
```java
static <T> T firstOf(List<T> list) {        // <T> declared before the return type
    return list.get(0);
}
String name = firstOf(List.of("Asha", "Ravi")); // T inferred as String
int n = firstOf(List.of(3, 4));                 // T inferred as Integer
System.out.println(name + " " + n);             // Asha 3
```

**What changed:** any JS function is already "generic"; in Java a method declares its own `<T>`, and the compiler infers it from the arguments.

## 6. Invariance and raw types

**JavaScript**
```js
// No such concept: an array of integers is just an array; any function taking an array accepts it.
const sum = nums => nums.reduce((a, b) => a + b, 0);
console.log(sum([1, 2, 3])); // 6
```

**Java**
```java
static double sum(List<Number> nums) {
    double t = 0;
    for (Number x : nums) t += x.doubleValue();
    return t;
}
List<Integer> ints = List.of(1, 2, 3);
// sum(ints);                          // ❌ incompatible types: List<Integer> cannot be converted to List<Number>
System.out.println(sum(new ArrayList<Number>(ints))); // 6.0

List raw = new ArrayList();            // raw type — checking switched off (warning)
raw.add("text"); raw.add(1);
System.out.println(raw);               // [text, 1] — back to "JavaScript mode"
```

**What changed:** Java generics are **invariant** (`List<Integer>` is not a `List<Number>` — wildcards fix that, see next note). A raw type is Java opting out of generics — effectively what JS does all the time.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Generic container | every class already is one | `class Box<T>` |
| Error for wrong type | runtime (if ever) | compile time |
| Multiple params | — | `<K, V>` |
| Primitives | fine | must be wrappers |
| Generic function | any function | `<T>` before return type |
| Documenting types | JSDoc `@template` (comments only) | part of the language |
