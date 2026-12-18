# Set Interface — JavaScript vs Java

> Companion to [04-set-interface.md](../../geeksforgeeks-notes/11-collections/04-set-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Types | one `Set` | `Set<E>` interface → `HashSet`, `LinkedHashSet`, `TreeSet`, `EnumSet` |
| Order | always insertion order | `HashSet`: none · `LinkedHashSet`: insertion · `TreeSet`: sorted |
| "Same element" means | `===` (SameValueZero) — objects by **reference** | `equals()` + `hashCode()` — objects by **value** if the class defines them |
| Adding a duplicate | `add` returns the set, nothing happens | `add` returns `false` |
| Union / intersection | spread + `filter` (or `union`/`intersection` methods in Node 22+) | `addAll` / `retainAll` / `removeAll` (in place) |
| Sorted set with range queries | not built in | `TreeSet` (`floor`, `ceiling`, `headSet`…) |

## 1. Creating a set and adding duplicates

**JavaScript**
```js
const tags = new Set(["java", "js"]);
const r = tags.add("js");          // returns the Set itself
console.log(r === tags, tags.size); // true 2
console.log(tags.has("java"));      // true
```

**Java**
```java
Set<String> tags = new HashSet<>(List.of("java", "js"));
boolean added = tags.add("js");     // false — already there
System.out.println(added + " " + tags.size()); // false 2
System.out.println(tags.contains("java"));     // true
```

**What changed:** Java's `add` tells you whether the element was new; `has` is called `contains`.

## 2. What counts as a duplicate

**JavaScript**
```js
const people = new Set();
people.add({ name: "Asha" });
people.add({ name: "Asha" });       // a different object → kept
console.log(people.size);           // 2
```

**Java**
```java
record Person(String name) {}       // records get equals/hashCode for free

Set<Person> people = new HashSet<>();
people.add(new Person("Asha"));
people.add(new Person("Asha"));     // equal by value → rejected
System.out.println(people.size());  // 1
```

**What changed:** a JS `Set` compares objects by identity; Java compares with `equals`/`hashCode`, so value objects (records, `String`, `Integer`) de-duplicate by content.

## 3. Iteration order

**JavaScript**
```js
const s = new Set(["mango", "apple", "kiwi"]);
console.log([...s]);                      // [ 'mango', 'apple', 'kiwi' ] — insertion order
console.log([...s].sort());               // [ 'apple', 'kiwi', 'mango' ]
```

**Java**
```java
List<String> fruits = List.of("mango", "apple", "kiwi");
System.out.println(new LinkedHashSet<>(fruits)); // [mango, apple, kiwi] — insertion order
System.out.println(new TreeSet<>(fruits));       // [apple, kiwi, mango] — always sorted
Set<String> hash = new HashSet<>(fruits);        // order depends on hash codes — don't rely on it
System.out.println(hash.size());                 // 3
```

**What changed:** in JS order is free and fixed; in Java you choose it by picking the class. Use `LinkedHashSet` to get JS-like behaviour.

## 4. Set algebra

**JavaScript**
```js
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
const union = new Set([...a, ...b]);
const inter = new Set([...a].filter(x => b.has(x)));
const diff  = new Set([...a].filter(x => !b.has(x)));
console.log([...union], [...inter], [...diff]); // [ 1, 2, 3, 4 ] [ 2, 3 ] [ 1 ]
```

**Java**
```java
Set<Integer> a = new TreeSet<>(List.of(1, 2, 3)), b = new TreeSet<>(List.of(2, 3, 4));
Set<Integer> union = new TreeSet<>(a); union.addAll(b);     // copy first — these mutate!
Set<Integer> inter = new TreeSet<>(a); inter.retainAll(b);
Set<Integer> diff  = new TreeSet<>(a); diff.removeAll(b);
System.out.println(union + " " + inter + " " + diff);       // [1, 2, 3, 4] [2, 3] [1]
System.out.println(a.containsAll(inter));                   // true — subset check
```

**What changed:** Java's bulk methods change the set **in place**, so you copy first; JS builds new sets (Node 22+ also has `a.union(b)`, `a.intersection(b)` that return new sets).

## 5. Sorted sets and range queries

**JavaScript**
```js
// No sorted set — keep a sorted array and search it yourself.
const scores = [40, 55, 70, 90];
const floor = scores.filter(x => x <= 60).at(-1);   // biggest ≤ 60
const ceiling = scores.find(x => x >= 60);           // smallest ≥ 60
console.log(floor, ceiling);                         // 55 70
```

**Java**
```java
TreeSet<Integer> scores = new TreeSet<>(List.of(70, 40, 90, 55));
System.out.println(scores.floor(60) + " " + scores.ceiling(60)); // 55 70
System.out.println(scores.first() + " " + scores.last());        // 40 90
System.out.println(scores.headSet(70));                          // [40, 55]  (< 70)
System.out.println(scores.descendingSet());                      // [90, 70, 55, 40]
```

**What changed:** `TreeSet` keeps elements sorted at O(log n) per operation and answers "nearest value" questions directly; JS has nothing built in.

## 6. Immutable sets

**JavaScript**
```js
const fixed = Object.freeze(new Set(["a"]));
fixed.add("b");               // freeze does NOT protect Set contents!
console.log(fixed.size);      // 2
```

**Java**
```java
Set<String> fixed = Set.of("a", "b");
try {
    fixed.add("c");
} catch (UnsupportedOperationException e) {
    System.out.println("immutable");
}
try {
    Set.of("a", "a");         // duplicates in Set.of are an error
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // duplicate element: a
}
```

**What changed:** JS has no real read-only `Set` (`Object.freeze` only freezes properties, not the entries); Java's `Set.of` is truly immutable and even rejects duplicate arguments.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Create | `new Set([...])` | `new HashSet<>(...)`, `Set.of(...)` |
| Add / check / remove | `add`, `has`, `delete` | `add`, `contains`, `remove` |
| Size | `set.size` | `set.size()` |
| Duplicate check | `===` (identity for objects) | `equals` + `hashCode` |
| Keep insertion order | default | `LinkedHashSet` |
| Keep sorted | sort a copy each time | `TreeSet` |
| Union / intersect / diff | spread + filter | `addAll` / `retainAll` / `removeAll` on a copy |
| Immutable | not available | `Set.of`, `Set.copyOf` |
