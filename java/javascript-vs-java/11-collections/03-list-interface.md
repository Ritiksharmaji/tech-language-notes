# List Interface — JavaScript vs Java

> Companion to [03-list-interface.md](../../geeksforgeeks-notes/11-collections/03-list-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Type | one built-in `Array` | `List<E>` interface → `ArrayList`, `LinkedList`, … |
| Element types | anything mixed | one type `E` (objects only — `Integer`, not `int`) |
| Read / write by index | `arr[i]`, `arr[i] = v` | `get(i)`, `set(i, v)` |
| Out of range | `undefined` (read) / grows the array (write) | `IndexOutOfBoundsException` |
| Insert / remove in middle | `splice` | `add(i, e)`, `remove(i)` |
| Slice | `slice(a, b)` — a **copy** | `subList(a, b)` — a **view** |
| Fixed / immutable list | `Object.freeze([...])` | `List.of(...)` |

## 1. Creating a list

**JavaScript**
```js
const empty = [];
const names = ["Asha", "Ravi"];
const sized = new Array(3);        // length 3, three empty slots
console.log(empty.length, names.length, sized.length); // 0 2 3
```

**Java**
```java
List<String> empty = new ArrayList<>();
List<String> names = new ArrayList<>(List.of("Asha", "Ravi")); // mutable copy
List<String> fixed = List.of("Asha", "Ravi");                  // immutable
List<String> withCapacity = new ArrayList<>(3);                // capacity 3, size 0!
System.out.println(empty.size() + " " + names.size() + " " + withCapacity.size()); // 0 2 0
try {
    fixed.add("Meera");
} catch (UnsupportedOperationException e) {
    System.out.println("List.of is immutable");
}
```

**What changed:** Java separates "size" from "capacity", and `List.of` lists can't be changed at all.

## 2. Reading and writing by index

**JavaScript**
```js
const xs = ["a", "b", "c"];
console.log(xs[1]);        // b
xs[1] = "B";
console.log(xs[10]);       // undefined — no error
xs[5] = "f";               // grows the array, leaves holes
console.log(xs.length);    // 6
```

**Java**
```java
List<String> xs = new ArrayList<>(List.of("a", "b", "c"));
System.out.println(xs.get(1));      // b
String old = xs.set(1, "B");        // set returns the OLD value
System.out.println(old + " " + xs); // b [a, B, c]
try {
    xs.get(10);
} catch (IndexOutOfBoundsException e) {
    System.out.println(e.getMessage()); // Index 10 out of bounds for length 3
}
```

**What changed:** no `[]` syntax on Java lists, and every bad index throws instead of returning `undefined` or creating holes.

## 3. Inserting and removing in the middle

**JavaScript**
```js
const xs = ["a", "c"];
xs.splice(1, 0, "b");      // insert at 1
console.log(xs);           // [ 'a', 'b', 'c' ]
const removed = xs.splice(0, 1);
console.log(removed, xs);  // [ 'a' ] [ 'b', 'c' ]
```

**Java**
```java
List<String> xs = new ArrayList<>(List.of("a", "c"));
xs.add(1, "b");                 // insert at 1
System.out.println(xs);         // [a, b, c]
String removed = xs.remove(0);  // remove at 0, returns the element
System.out.println(removed + " " + xs); // a [b, c]
```

**What changed:** one Swiss-army `splice` in JS becomes separate `add(i, e)` and `remove(i)` calls in Java.

## 4. Searching

**JavaScript**
```js
const xs = ["a", "b", "a"];
console.log(xs.indexOf("a"), xs.lastIndexOf("a"), xs.includes("z")); // 0 2 false
```

**Java**
```java
List<String> xs = List.of("a", "b", "a");
System.out.println(xs.indexOf("a") + " " + xs.lastIndexOf("a") + " " + xs.contains("z")); // 0 2 false
```

**What changed:** almost nothing — `includes` is called `contains`. Java uses `equals()` to compare, JS uses `===` (so two different objects with the same fields are "equal" in Java only if the class defines `equals`).

## 5. `slice` copies, `subList` is a view

**JavaScript**
```js
const xs = [1, 2, 3, 4];
const part = xs.slice(1, 3);  // a new array
part[0] = 99;
console.log(xs, part);        // [ 1, 2, 3, 4 ] [ 99, 3 ]
```

**Java**
```java
List<Integer> xs = new ArrayList<>(List.of(1, 2, 3, 4));
List<Integer> part = xs.subList(1, 3);   // a VIEW of [1, 3)
part.set(0, 99);
System.out.println(xs + " " + part);     // [1, 99, 3, 4] [99, 3]
part.clear();                            // handy: removes a range from xs
System.out.println(xs);                  // [1, 4]
List<Integer> copy = new ArrayList<>(xs.subList(0, 1)); // real copy
System.out.println(copy);                // [1]
```

**What changed:** writing through a Java `subList` changes the original list; wrap it in `new ArrayList<>(...)` when you want a copy.

## 6. One Array vs several List classes

JS has only one array type (V8 decides the internal layout for you). Java makes you pick: `ArrayList` (array-backed, the default) or `LinkedList` (doubly linked, also a queue). There is no built-in linked list in JS — you would write one with objects.

**JavaScript**
```js
// Hand-rolled linked list node — nothing like this is built in.
const node3 = { value: 3, next: null };
const head = { value: 1, next: { value: 2, next: node3 } };
let out = [];
for (let n = head; n; n = n.next) out.push(n.value);
console.log(out); // [ 1, 2, 3 ]
```

**Java**
```java
List<Integer> array = new ArrayList<>(List.of(1, 2, 3));
LinkedList<Integer> linked = new LinkedList<>(List.of(1, 2, 3));
linked.addFirst(0);                       // cheap at both ends
System.out.println(array.get(2));         // 3 — O(1)
System.out.println(linked.get(2));        // 2 — O(n) walk
System.out.println(linked.getFirst() + " " + linked.getLast()); // 0 3
```

**What changed:** Java exposes the data structure as a choice; in practice `ArrayList` wins for almost everything, just like JS's `Array`.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Create | `[]`, `["a"]` | `new ArrayList<>()`, `List.of("a")` |
| Read / write | `arr[i]`, `arr[i] = v` | `get(i)`, `set(i, v)` |
| Length | `arr.length` | `list.size()` |
| Append | `push(v)` | `add(v)` |
| Insert / remove at i | `splice(i, 0, v)` / `splice(i, 1)` | `add(i, v)` / `remove(i)` |
| Contains | `includes(v)` | `contains(v)` |
| Part of the list | `slice` (copy) | `subList` (view) |
| Bad index | `undefined` | `IndexOutOfBoundsException` |
