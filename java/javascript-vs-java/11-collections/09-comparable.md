# Comparable Interface — JavaScript vs Java

> Companion to [09-comparable.md](../../geeksforgeeks-notes/11-collections/09-comparable.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "Natural order" of a type | none — `sort()` with no comparator compares **strings** | `Comparable<T>` with `int compareTo(T other)` |
| Numbers without comparator | `[10, 9, 1].sort()` → `[1, 10, 9]` | `Collections.sort` → `[1, 9, 10]` |
| Your own class | pass a comparator every time (or `valueOf` for `<`/`>`) | `implements Comparable<T>` once |
| Unsortable objects | silently "sorted" as `"[object Object]"` | compile error or `ClassCastException` |
| Sorted collections | none | `TreeSet` / `TreeMap` / `PriorityQueue` use `compareTo` |

## 1. Default ordering

**JavaScript**
```js
console.log([10, 9, 1].sort());            // [ 1, 10, 9 ] — compared as strings!
console.log(["banana", "Apple", "cherry"].sort()); // [ 'Apple', 'banana', 'cherry' ]
```

**Java**
```java
List<Integer> nums = new ArrayList<>(List.of(10, 9, 1));
Collections.sort(nums);                    // Integer implements Comparable<Integer>
System.out.println(nums);                  // [1, 9, 10]
List<String> words = new ArrayList<>(List.of("banana", "Apple", "cherry"));
Collections.sort(words);                   // String's natural order (uppercase first)
System.out.println(words);                 // [Apple, banana, cherry]
```

**What changed:** every Java wrapper type (`Integer`, `Double`, `String`, `LocalDate`, enums…) already knows how to compare itself; JS falls back to string comparison.

## 2. Giving your own class a natural order

**JavaScript**
```js
class Employee {
  constructor(name, id) { this.name = name; this.id = id; }
  static compare(a, b) { return a.id - b.id; }   // a convention, not a language feature
}
const list = [new Employee("Ravi", 3), new Employee("Asha", 1)];
list.sort(Employee.compare);                     // still have to pass it
console.log(list.map(e => e.name));              // [ 'Asha', 'Ravi' ]
```

**Java**
```java
class Employee implements Comparable<Employee> {
    final String name; final int id;
    Employee(String name, int id) { this.name = name; this.id = id; }
    @Override public int compareTo(Employee other) { return Integer.compare(this.id, other.id); }
    @Override public String toString() { return name; }
}
List<Employee> list = new ArrayList<>(List.of(new Employee("Ravi", 3), new Employee("Asha", 1)));
Collections.sort(list);                          // no comparator needed
System.out.println(list);                        // [Asha, Ravi]
System.out.println(new TreeSet<>(list).first()); // Asha — TreeSet uses compareTo too
```

**What changed:** Java has a standard interface for "my natural order", and every sorting API picks it up automatically.

## 3. Comparison operators vs `compareTo`

**JavaScript**
```js
class Money {
  constructor(paise) { this.paise = paise; }
  valueOf() { return this.paise; }       // lets <, > work
}
console.log(new Money(500) > new Money(200)); // true
console.log("apple" < "banana");              // true — strings compare with <
```

**Java**
```java
// Java has no operator overloading: < and > only work on primitives.
// System.out.println("apple" < "banana");  // ❌ bad operand types for binary operator '<'
System.out.println("apple".compareTo("banana") < 0);   // true
System.out.println(Integer.valueOf(500).compareTo(200) > 0); // true
System.out.println("1.10".compareTo("1.2") < 0);       // true — lexicographic, not numeric!
```

**What changed:** Java objects never work with `<`/`>`; you always call `compareTo` and check the sign.

## 4. Sorting objects that have no order

**JavaScript**
```js
const pts = [{ x: 2 }, { x: 1 }];
pts.sort();                    // both become "[object Object]" — nothing moves, no error
console.log(pts);              // [ { x: 2 }, { x: 1 } ]
```

**Java**
```java
class Point { int x; Point(int x) { this.x = x; } }

// Collections.sort(new ArrayList<Point>());
// ❌ no suitable method found for sort(ArrayList<Point>) ... inference variable T has incompatible bounds
Set<Point> set = new TreeSet<>();
try {
    set.add(new Point(1));
} catch (ClassCastException e) {
    System.out.println("ClassCastException: Point is not Comparable");
}
```

**What changed:** Java refuses at compile time (`Collections.sort`) or at runtime (`TreeSet`) instead of quietly doing nothing.

## 5. `compareTo` vs `equals`

**JavaScript**
```js
// JS has one equality for Sets: identity / SameValueZero. 1.0 and 1.00 are the same number.
const s = new Set([1.0, 1.00]);
console.log(s.size);   // 1
```

**Java**
```java
import java.math.BigDecimal;

BigDecimal a = new BigDecimal("1.0"), b = new BigDecimal("1.00");
System.out.println(a.compareTo(b) + " " + a.equals(b));   // 0 false
System.out.println(new HashSet<>(List.of(a, b)).size());  // 2 — uses equals
System.out.println(new TreeSet<>(List.of(a, b)).size());  // 1 — uses compareTo
```

**What changed:** Java has two notions of "same" (`equals` and `compareTo == 0`). Keep them consistent in your classes, or hash sets and tree sets will disagree.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Built-in natural order | strings only (default `sort`) | `Comparable` on wrappers, `String`, dates, enums |
| Own class order | pass a comparator / `valueOf` | `implements Comparable<T>` |
| Compare two values | `<`, `>` | `a.compareTo(b)` sign |
| Unsortable objects | silently unchanged | compile error / `ClassCastException` |
| Several orders | several comparator functions | one `Comparable` + any number of `Comparator`s |
