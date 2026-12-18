# Type Erasure — JavaScript vs Java

> Companion to [04-type-erasure.md](../../geeksforgeeks-notes/10-generics/04-type-erasure.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Type erasure means Java's generic types exist only at compile time; at runtime a `List<String>` is just a `List`. Plain JavaScript never had element types to erase — but **TypeScript** does exactly the same thing: it type-checks, then deletes all the types, leaving plain JS. So the closest JS picture of erasure is "JSDoc/TS types that vanish when the code runs".

## At a glance

| | JavaScript (+ JSDoc/TS hints) | Java |
|---|---|---|
| Element types at runtime | never existed | erased — `List<String>` → `List` |
| Who checks types | nobody (or the TS compiler, then erased) | `javac`, then erased |
| `ArrayList<String>` vs `ArrayList<Integer>` class | n/a — one `Array` | same class object |
| `instanceof List<String>` | n/a | ❌ only `List<?>` / `List` |
| `new T()` | any constructor can be passed in | ❌ — pass a `Supplier<T>` / `Class<T>` |
| Wrong element sneaks in | always possible | possible via raw types → `ClassCastException` later |
| Generic array `new T[n]` | arrays are untyped | ❌ |

## 1. One runtime class for all type arguments

**JavaScript**
```js
/** @type {Array<string>} */ const names = ["Asha"];
/** @type {Array<number>} */ const ages = [21];
console.log(names.constructor === ages.constructor);   // true — both just Array
```

**Java**
```java
List<String> names = new ArrayList<>(List.of("Asha"));
List<Integer> ages = new ArrayList<>(List.of(21));
System.out.println(names.getClass() == ages.getClass());   // true
System.out.println(names.getClass().getName());            // java.util.ArrayList
```

**What changed:** nothing visible at runtime — in both languages the element type isn't part of the object. The difference is that Java *did* check it at compile time.

## 2. You can't ask about T at runtime

**JavaScript**
```js
const names = ["Asha"];
console.log(Array.isArray(names));                     // true — the only check available
console.log(names.every(x => typeof x === "string"));  // true — must inspect each element yourself
```

**Java**
```java
Object o = new ArrayList<>(List.of("Asha"));
// o instanceof List<String>     // ❌ Object cannot be safely cast to List<String>
System.out.println(o instanceof List<?>);              // true — only the raw shape is known
List<?> l = (List<?>) o;
System.out.println(l.stream().allMatch(x -> x instanceof String)); // true — inspect elements, like JS
```

**What changed:** Java can check "is it a List" but not "a List of what" — exactly the situation JS is always in.

## 3. No `new T()` — pass a factory

**JavaScript**
```js
// JS has no T, so you always pass the class (or a factory) in.
class Student { constructor() { this.name = "new"; } }
const makeMany = (Factory, n) => Array.from({ length: n }, () => new Factory());
console.log(makeMany(Student, 2).length, makeMany(Student, 1)[0].name); // 2 new
```

**Java**
```java
class Student { String name = "new"; }
// <T> T make() { return new T(); }     // ❌ unexpected type (required: class, found: type parameter T)
<T> List<T> makeMany(Supplier<T> factory, int n) {
    List<T> out = new ArrayList<>();
    for (int i = 0; i < n; i++) out.add(factory.get());
    return out;
}
System.out.println(makeMany(Student::new, 2).size() + " " + makeMany(Student::new, 1).get(0).name); // 2 new
```

**What changed:** because `T` is erased, Java can't construct one; you pass a `Supplier<T>` (or `Class<T>`). That ends up being the same pattern JS uses naturally: hand the constructor in.

## 4. Heap pollution — the error shows up later

**JavaScript**
```js
/** @type {string[]} */
const names = ["Asha"];
names.push(42);                        // allowed — the "string[]" was only a comment
try {
  console.log(names.map(n => n.toUpperCase()));
} catch (e) {
  console.log(e.constructor.name);     // TypeError — far from the bad push
}
```

**Java**
```java
List<String> names = new ArrayList<>(List.of("Asha"));
List raw = names;                      // raw type: checking switched off (unchecked warning)
raw.add(42);                           // compiles — erasure means the list can't refuse it
System.out.println(names.size());      // 2 — no error yet
try {
    String s = names.get(1);           // compiler-inserted cast to String fails here
} catch (ClassCastException e) {
    System.out.println("ClassCastException");   // ClassCastException
}
```

**What changed:** with raw types and unchecked casts, Java can end up in the JS situation — the wrong value is stored silently and the crash appears later. Unchecked warnings mark exactly where this can happen.

## 5. Overloads that clash after erasure

**JavaScript**
```js
// JS has no overloading at all — one function inspects its argument.
function total(list) {
  return typeof list[0] === "string" ? list.join("") : list.reduce((a, b) => a + b, 0);
}
console.log(total(["a", "b"]), total([1, 2])); // ab 3
```

**Java**
```java
// void total(List<String> l) {}
// void total(List<Integer> l) {}   // ❌ name clash: both methods have the same erasure
String joinAll(List<String> l) { return String.join("", l); }
int sumAll(List<Integer> l) { return l.stream().mapToInt(Integer::intValue).sum(); }
System.out.println(joinAll(List.of("a", "b")) + " " + sumAll(List.of(1, 2)));   // ab 3
```

**What changed:** after erasure both overloads would be `total(List)`, so Java forbids them — use different names. JS never had overloads, so it branches inside one function.

## 6. Generic arrays

**JavaScript**
```js
const make = n => new Array(n).fill(null);   // arrays don't know their element type
console.log(make(3));                        // [ null, null, null ]
```

**Java**
```java
// <T> T[] make(int n) { return new T[n]; }   // ❌ generic array creation
<T> List<T> makeList(int n) { return new ArrayList<>(Collections.nCopies(n, null)); }
System.out.println(makeList(3));             // [null, null, null]
String[] real = (String[]) java.lang.reflect.Array.newInstance(String.class, 2); // needs a Class at runtime
System.out.println(real.length + " " + real.getClass().getSimpleName());         // 2 String[]
```

**What changed:** Java arrays *do* remember their element type at runtime, which conflicts with an erased `T`; use a `List<T>` or create the array from a `Class` object. JS arrays are untyped, so there's no conflict.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Types at runtime | never had them (TS types are erased too) | generic arguments erased |
| Same class for all `T` | one `Array` | one `ArrayList` |
| `instanceof` with type args | n/a | only `List<?>` |
| `new T()` | pass a constructor | pass `Supplier<T>` / `Class<T>` |
| Wrong element stored | always possible | only via raw/unchecked code |
| Overload by type argument | no overloading | name clash |
| Generic array | untyped arrays | ❌ — use `List<T>` |
