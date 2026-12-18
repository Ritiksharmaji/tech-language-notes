# Iterator — JavaScript vs Java

> Companion to [07-iterator.md](../../geeksforgeeks-notes/11-collections/07-iterator.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Get an iterator | `obj[Symbol.iterator]()` | `collection.iterator()` |
| Step | `it.next()` → `{ value, done }` | `it.hasNext()` + `it.next()` |
| Past the end | `{ value: undefined, done: true }` forever | `NoSuchElementException` |
| Make your own | `[Symbol.iterator]()` or a generator `function*` | `implements Iterable<T>` + an `Iterator<T>` class |
| Remove while looping | no `remove` on iterators | `it.remove()` (safe) |
| Backwards | not built in | `ListIterator` (`hasPrevious`, `previous`) |
| Loop sugar | `for...of` | for-each `for (T x : c)` |

## 1. Walking a collection by hand

**JavaScript**
```js
const it = ["Asha", "Ravi"][Symbol.iterator]();
let step = it.next();
while (!step.done) {
  console.log(step.value);
  step = it.next();
}
// Asha
// Ravi
console.log(it.next()); // { value: undefined, done: true }
```

**Java**
```java
Iterator<String> it = List.of("Asha", "Ravi").iterator();
while (it.hasNext()) {
    System.out.println(it.next());
}
// Asha
// Ravi
try {
    it.next();
} catch (NoSuchElementException e) {
    System.out.println("NoSuchElementException");
}
```

**What changed:** JS packs "is there more?" and "the value" into one result object; Java splits them into `hasNext()` and `next()`, and going past the end throws.

## 2. Making your own iterable

**JavaScript**
```js
class Range {
  constructor(from, to) { this.from = from; this.to = to; }
  *[Symbol.iterator]() {               // a generator does all the work
    for (let i = this.from; i <= this.to; i++) yield i;
  }
}
for (const n of new Range(1, 3)) console.log(n); // 1 2 3 (one per line)
console.log([...new Range(4, 6)]);               // [ 4, 5, 6 ]
```

**Java**
```java
class Range implements Iterable<Integer> {
    private final int from, to;
    Range(int from, int to) { this.from = from; this.to = to; }

    public Iterator<Integer> iterator() {
        return new Iterator<>() {
            int cur = from;
            public boolean hasNext() { return cur <= to; }
            public Integer next() {
                if (!hasNext()) throw new NoSuchElementException();
                return cur++;
            }
        };
    }
}
for (int n : new Range(1, 3)) System.out.println(n); // 1 2 3 (one per line)
```

**What changed:** Java has no generators/`yield`, so you write the cursor state by hand in an `Iterator` class; implementing `Iterable` is what unlocks the for-each loop.

## 3. Removing while iterating

**JavaScript**
```js
// Iterators have no remove(). Arrays: filter or loop backwards.
const nums = [1, 2, 3, 4, 5, 6];
for (let i = nums.length - 1; i >= 0; i--) if (nums[i] % 2 === 0) nums.splice(i, 1);
console.log(nums);        // [ 1, 3, 5 ]
// Sets are forgiving: deleting during for...of is well-defined.
const s = new Set([1, 2, 3, 4]);
for (const x of s) if (x % 2 === 0) s.delete(x);
console.log([...s]);      // [ 1, 3 ]
```

**Java**
```java
List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
Iterator<Integer> it = nums.iterator();
while (it.hasNext()) {
    if (it.next() % 2 == 0) it.remove();   // the ONLY safe removal during iteration
}
System.out.println(nums);                  // [1, 3, 5]
try {
    it.remove();                           // remove twice without next()
} catch (IllegalStateException e) {
    System.out.println("IllegalStateException");
}
```

**What changed:** Java iterators can remove the element they just returned; removing through the collection instead throws `ConcurrentModificationException` (see the Collection note).

## 4. Going backwards and editing in place

**JavaScript**
```js
const xs = ["a", "b", "c"];
for (let i = xs.length - 1; i >= 0; i--) xs[i] = xs[i].toUpperCase();
console.log(xs); // [ 'A', 'B', 'C' ]
```

**Java**
```java
List<String> xs = new ArrayList<>(List.of("a", "b", "c"));
ListIterator<String> li = xs.listIterator(xs.size());   // start after the last element
while (li.hasPrevious()) {
    System.out.print(li.previousIndex() + " ");         // 2 1 0
    li.set(li.previous().toUpperCase());                // replace the element just returned
}
System.out.println();
System.out.println(xs);   // [A, B, C]
```

**What changed:** `ListIterator` walks both ways and can `set` (or `add`) at the cursor and knows its index; JS just uses an index loop.

## 5. Iterating a map

**JavaScript**
```js
const ages = new Map([["Asha", 30], ["Ravi", 17]]);
const it = ages.entries();
for (const [name, age] of it) if (age < 18) ages.delete(name);
console.log(ages);   // Map(1) { 'Asha' => 30 }
```

**Java**
```java
Map<String, Integer> ages = new LinkedHashMap<>(Map.of("Asha", 30));
ages.put("Ravi", 17);
Iterator<Map.Entry<String, Integer>> it = ages.entrySet().iterator();
while (it.hasNext()) {
    if (it.next().getValue() < 18) it.remove();
}
System.out.println(ages);   // {Asha=30}
ages.entrySet().removeIf(e -> e.getValue() > 100);   // Java 8 shortcut
```

**What changed:** same idea; Java removes through the entry-set iterator (or `removeIf`), JS can delete from a `Map` while looping it.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Get iterator | `x[Symbol.iterator]()`, `map.entries()` | `c.iterator()`, `map.entrySet().iterator()` |
| Next value | `it.next().value` | `it.next()` |
| More left? | `!result.done` | `it.hasNext()` |
| End reached | `done: true` | `NoSuchElementException` |
| Custom iterable | generator `*[Symbol.iterator]()` | `implements Iterable<T>` |
| Remove current | not available (filter / backwards loop) | `it.remove()` / `removeIf` |
| Backwards / set / add | index loop | `ListIterator` |
