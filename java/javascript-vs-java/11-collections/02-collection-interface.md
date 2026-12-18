# Collection Interface — JavaScript vs Java

> Companion to [02-collection-interface.md](../../geeksforgeeks-notes/11-collections/02-collection-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Common parent type | none — `Array`, `Set`, `Map` only share the **iterable protocol** | `Collection<E>` interface (extends `Iterable<E>`) |
| Size | `arr.length` vs `set.size` (different names!) | `size()` on every collection |
| Add / check | `push` + `includes` vs `add` + `has` | `add` + `contains` everywhere |
| Map | iterable (`for (const [k, v] of map)`) | **not** a `Collection`; iterate `entrySet()` |
| Remove while looping | silently skips elements | `ConcurrentModificationException` |
| To array | `[...set]`, `Array.from(x)` | `toArray(String[]::new)` |

## 1. One interface vs "anything iterable"

**JavaScript**
```js
// Any iterable works in for...of — Array, Set, Map, String, generators.
function printAll(items) {
  for (const x of items) process.stdout.write(x + " ");
  console.log();
}
printAll(["Asha", "Ravi"]);           // Asha Ravi
printAll(new Set(["Asha", "Ravi"]));  // Asha Ravi
```

**Java**
```java
// Program to the interface: this accepts any List, Set or Queue.
void printAll(Collection<String> items) {
    for (String x : items) System.out.print(x + " ");
    System.out.println();
}
printAll(new ArrayList<>(List.of("Asha", "Ravi")));   // Asha Ravi
printAll(new LinkedHashSet<>(List.of("Asha", "Ravi"))); // Asha Ravi
```

**What changed:** Java has a real shared type with a fixed set of methods; JS only promises "you can loop over it".

## 2. Same methods on every collection

**JavaScript**
```js
const arr = ["a"];
const set = new Set(["a"]);
arr.push("b");  set.add("b");               // different names
console.log(arr.includes("b"), set.has("b")); // true true
console.log(arr.length, set.size);            // 2 2
```

**Java**
```java
Collection<String> list = new ArrayList<>(List.of("a"));
Collection<String> set  = new HashSet<>(Set.of("a"));
list.add("b");  set.add("b");                       // same name
System.out.println(list.contains("b") + " " + set.contains("b")); // true true
System.out.println(list.size() + " " + set.size()); // 2 2
System.out.println(list.isEmpty());                 // false
```

**What changed:** Java gives `add`, `remove`, `contains`, `size`, `isEmpty`, `clear` the same names on every collection.

## 3. Map is not a Collection

**JavaScript**
```js
const ages = new Map([["Asha", 30], ["Ravi", 25]]);
for (const [name, age] of ages) console.log(name, age);
// Asha 30
// Ravi 25
console.log([...ages.keys()]); // [ 'Asha', 'Ravi' ]
```

**Java**
```java
Map<String, Integer> ages = new LinkedHashMap<>();
ages.put("Asha", 30);
ages.put("Ravi", 25);
// for (var e : ages) {}   // ❌ for-each not applicable to expression type
for (Map.Entry<String, Integer> e : ages.entrySet())
    System.out.println(e.getKey() + " " + e.getValue());
// Asha 30
// Ravi 25
System.out.println(ages.keySet()); // [Asha, Ravi]
```

**What changed:** a JS `Map` is directly iterable; a Java `Map` must hand out a collection view (`keySet`, `values`, `entrySet`) first.

## 4. The `remove(1)` trap

**JavaScript**
```js
const nums = [5, 1, 7];
nums.splice(1, 1);                 // remove by INDEX
console.log(nums);                 // [ 5, 7 ]
const nums2 = [5, 1, 7];
nums2.splice(nums2.indexOf(1), 1); // remove by VALUE
console.log(nums2);                // [ 5, 7 ]
```

**Java**
```java
List<Integer> nums = new ArrayList<>(List.of(5, 1, 7));
nums.remove(1);                    // int argument → removes INDEX 1
System.out.println(nums);          // [5, 7]

List<Integer> nums2 = new ArrayList<>(List.of(5, 1, 7));
nums2.remove(Integer.valueOf(1));  // object argument → removes VALUE 1
System.out.println(nums2);         // [5, 7]
```

**What changed:** JS uses two different calls; Java uses one overloaded `remove`, and `int` vs `Integer` decides which one runs.

## 5. Removing while looping

**JavaScript**
```js
const xs = [2, 4, 5, 6];
for (const x of xs) {
  if (x % 2 === 0) xs.splice(xs.indexOf(x), 1); // no error, but skips elements
}
console.log(xs);                                 // [ 4, 5 ] — 4 was skipped!
const ys = [2, 4, 5, 6].filter(x => x % 2 !== 0); // safe: build a new array
console.log(ys);                                 // [ 5 ]
```

**Java**
```java
List<Integer> xs = new ArrayList<>(List.of(2, 4, 5, 6));
try {
    for (Integer x : xs) if (x % 2 == 0) xs.remove(x);
} catch (ConcurrentModificationException e) {
    System.out.println("ConcurrentModificationException");
}
List<Integer> ys = new ArrayList<>(List.of(2, 4, 5, 6));
ys.removeIf(x -> x % 2 == 0);   // safe, in place
System.out.println(ys);         // [5]
```

**What changed:** JS quietly gives a wrong answer; Java's iterators are **fail-fast** and throw. Use `removeIf` (Java) or `filter` (JS).

## 6. Converting to an array

**JavaScript**
```js
const set = new Set(["x", "y"]);
const arr = [...set];         // or Array.from(set)
console.log(arr, Array.isArray(arr)); // [ 'x', 'y' ] true
```

**Java**
```java
Collection<String> set = new LinkedHashSet<>(List.of("x", "y"));
Object[] raw = set.toArray();                 // Object[] — loses the type
String[] typed = set.toArray(String[]::new);  // String[]
System.out.println(Arrays.toString(typed));   // [x, y]
System.out.println(raw.getClass().getSimpleName()); // Object[]
```

**What changed:** JS arrays hold anything; Java needs a typed array, so pass `String[]::new` to get `String[]` instead of `Object[]`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Shared parent | iterable protocol only | `Collection<E>` extends `Iterable<E>` |
| Method names | differ per type (`push`/`add`, `length`/`size`) | uniform `add`, `contains`, `size` |
| Map iteration | `for (const [k, v] of map)` | `for (var e : map.entrySet())` |
| Remove by index / value | `splice(i, 1)` / `splice(indexOf(v), 1)` | `remove(int)` / `remove(Object)` |
| Remove while looping | silent bug | `ConcurrentModificationException` |
| Filter in place | `arr = arr.filter(...)` | `c.removeIf(...)` |
| To array | `[...c]` | `c.toArray(T[]::new)` |
