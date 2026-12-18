# Map Interface — JavaScript vs Java

> Companion to [06-map-interface.md](../../geeksforgeeks-notes/11-collections/06-map-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Types | plain object `{}` (string keys) and `Map` (any key) | `Map<K, V>` interface → `HashMap`, `LinkedHashMap`, `TreeMap`, … |
| Put / get | `m.set(k, v)` / `m.get(k)` | `put(k, v)` / `get(k)` |
| Missing key | `undefined` | `null` |
| Key equality | `===` (objects by reference) | `equals` + `hashCode` |
| Order | `Map`: insertion order | `HashMap`: none · `LinkedHashMap`: insertion · `TreeMap`: sorted |
| Count / group helpers | `?? 0`, `Map.groupBy` (Node 21+) | `getOrDefault`, `merge`, `computeIfAbsent` |
| Weak keys | `WeakMap` | `WeakHashMap` |

## 1. Basic put / get / remove

**JavaScript**
```js
const marks = new Map();
marks.set("Asha", 82).set("Ravi", 74);
console.log(marks.get("Asha"));    // 82
console.log(marks.get("Zoya"));    // undefined
marks.set("Asha", 90);             // replaces
marks.delete("Ravi");
console.log(marks.size, marks.has("Ravi")); // 1 false
```

**Java**
```java
Map<String, Integer> marks = new HashMap<>();
marks.put("Asha", 82);
marks.put("Ravi", 74);
System.out.println(marks.get("Asha"));   // 82
System.out.println(marks.get("Zoya"));   // null
Integer old = marks.put("Asha", 90);     // put returns the previous value
marks.remove("Ravi");
System.out.println(old + " " + marks.size() + " " + marks.containsKey("Ravi")); // 82 1 false
try {
    int m = marks.get("Zoya");           // null can't unbox to int
} catch (NullPointerException e) {
    System.out.println("NullPointerException");
}
```

**What changed:** missing keys give `null` instead of `undefined` — and unboxing that `null` into an `int` crashes.

## 2. What makes two keys equal

**JavaScript**
```js
const m = new Map();
m.set([1, 2], "first");
console.log(m.get([1, 2]));      // undefined — a different array object
const obj = {};
obj[{ id: 1 }] = "x";            // plain-object keys become strings
console.log(Object.keys(obj));   // [ '[object Object]' ]
```

**Java**
```java
record Point(int x, int y) {}

Map<Point, String> m = new HashMap<>();
m.put(new Point(1, 2), "first");
System.out.println(m.get(new Point(1, 2)));   // first — equal by value
Map<List<Integer>, String> m2 = new HashMap<>();
m2.put(List.of(1, 2), "list key");
System.out.println(m2.get(List.of(1, 2)));    // list key
```

**What changed:** Java looks keys up with `equals`/`hashCode`, so value-like keys (records, lists, strings) work; JS `Map` uses identity and plain objects turn keys into strings.

## 3. Iteration and order

**JavaScript**
```js
const m = new Map([["mango", 3], ["apple", 5]]);
for (const [k, v] of m) console.log(k, v);
// mango 3
// apple 5
const sorted = new Map([...m].sort(([a], [b]) => a.localeCompare(b)));
console.log([...sorted.keys()]); // [ 'apple', 'mango' ]
```

**Java**
```java
Map<String, Integer> linked = new LinkedHashMap<>();
linked.put("mango", 3);
linked.put("apple", 5);
for (Map.Entry<String, Integer> e : linked.entrySet())
    System.out.println(e.getKey() + " " + e.getValue());
// mango 3
// apple 5
Map<String, Integer> sorted = new TreeMap<>(linked);
System.out.println(sorted.keySet());   // [apple, mango]
linked.forEach((k, v) -> System.out.println(k + "=" + v)); // mango=3, apple=5
```

**What changed:** JS `Map` always keeps insertion order; in Java that's `LinkedHashMap`, while `TreeMap` keeps keys sorted and plain `HashMap` promises no order.

## 4. Counting with defaults

**JavaScript**
```js
const words = ["a", "b", "a", "c", "a"];
const count = new Map();
for (const w of words) count.set(w, (count.get(w) ?? 0) + 1);
console.log(count);          // Map(3) { 'a' => 3, 'b' => 1, 'c' => 1 }
console.log(count.get("z") ?? 0); // 0
```

**Java**
```java
List<String> words = List.of("a", "b", "a", "c", "a");
Map<String, Integer> count = new TreeMap<>();
for (String w : words) count.merge(w, 1, Integer::sum);   // insert 1 or add 1
System.out.println(count);                     // {a=3, b=1, c=1}
System.out.println(count.getOrDefault("z", 0)); // 0
```

**What changed:** `?? 0` becomes `getOrDefault(k, 0)`, and the whole "get, add, set" dance is one `merge` call.

## 5. Grouping into lists

**JavaScript**
```js
const people = [{ name: "Asha", city: "Pune" }, { name: "Ravi", city: "Delhi" }, { name: "Meera", city: "Pune" }];
const byCity = new Map();
for (const p of people) {
  if (!byCity.has(p.city)) byCity.set(p.city, []);
  byCity.get(p.city).push(p.name);
}
console.log(byCity); // Map(2) { 'Pune' => [ 'Asha', 'Meera' ], 'Delhi' => [ 'Ravi' ] }
```

**Java**
```java
record Person(String name, String city) {}

List<Person> people = List.of(new Person("Asha", "Pune"), new Person("Ravi", "Delhi"), new Person("Meera", "Pune"));
Map<String, List<String>> byCity = new LinkedHashMap<>();
for (Person p : people)
    byCity.computeIfAbsent(p.city(), k -> new ArrayList<>()).add(p.name());
System.out.println(byCity);   // {Pune=[Asha, Meera], Delhi=[Ravi]}
```

**What changed:** `computeIfAbsent` creates the list only when the key is new and returns it, replacing the `has`/`set`/`get` steps.

## 6. Weak keys: `WeakMap` vs `WeakHashMap`

**JavaScript**
```js
const cache = new WeakMap();      // keys must be objects; not iterable, no size
let user = { name: "Asha" };
cache.set(user, "profile data");
console.log(cache.get(user));     // profile data
user = null;                      // entry can now be garbage-collected
console.log(typeof cache.size);   // undefined — you can't count a WeakMap
```

**Java**
```java
Map<Object, String> cache = new WeakHashMap<>();   // a normal Map with weak keys
Object user = new Object();
cache.put(user, "profile data");
System.out.println(cache.get(user));   // profile data
System.out.println(cache.size());      // 1 — WeakHashMap can be counted and iterated
user = null;                           // entry may disappear after a GC
```

**What changed:** both let entries vanish when the key is no longer used, but `WeakHashMap` is a full `Map` (iterable, has `size`) and compares keys with `equals`, while `WeakMap` hides its contents and uses identity.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Create | `new Map()` | `new HashMap<>()` / `Map.of(...)` |
| Put / get / delete | `set` / `get` / `delete` | `put` / `get` / `remove` |
| Missing key | `undefined` | `null` |
| Default | `m.get(k) ?? 0` | `getOrDefault(k, 0)` |
| Count | `set(k, (get(k) ?? 0) + 1)` | `merge(k, 1, Integer::sum)` |
| Group | `has` / `set` / `get().push` | `computeIfAbsent(k, x -> new ArrayList<>()).add(v)` |
| Iterate | `for (const [k, v] of m)` | `for (var e : m.entrySet())` / `m.forEach((k, v) -> …)` |
| Ordered | always insertion | `LinkedHashMap` / `TreeMap` |
| Weak keys | `WeakMap` | `WeakHashMap` |
