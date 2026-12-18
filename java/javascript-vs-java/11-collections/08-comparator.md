# Comparator Interface — JavaScript vs Java

> Companion to [08-comparator.md](../../geeksforgeeks-notes/11-collections/08-comparator.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| What it is | a plain function `(a, b) => number` | functional interface `Comparator<T>` with `int compare(T a, T b)` |
| Contract | negative / 0 / positive | same |
| `a - b` | safe (numbers are doubles) | can **overflow** for `int` — use `Integer.compare` |
| Several keys | `cmp1(a, b) \|\| cmp2(a, b)` | `comparing(...).thenComparing(...)` |
| Reverse | swap `a` and `b` | `.reversed()` / `Comparator.reverseOrder()` |
| Nulls | `undefined` always sorted last by `sort` | `nullsFirst` / `nullsLast` |
| Used by | mostly `Array.prototype.sort` | `sort`, `TreeSet`, `TreeMap`, `PriorityQueue`, `max`, streams |

## 1. A comparator is a function

**JavaScript**
```js
const people = [{ name: "Ravi", age: 31 }, { name: "Asha", age: 25 }, { name: "Meera", age: 28 }];
people.sort((a, b) => a.age - b.age);
console.log(people.map(p => p.name)); // [ 'Asha', 'Meera', 'Ravi' ]
```

**Java**
```java
record Person(String name, int age) {}

List<Person> people = new ArrayList<>(List.of(new Person("Ravi", 31), new Person("Asha", 25), new Person("Meera", 28)));
people.sort((a, b) -> Integer.compare(a.age(), b.age()));       // lambda
people.sort(Comparator.comparingInt(Person::age));               // same, using a factory
System.out.println(people.stream().map(Person::name).toList()); // [Asha, Meera, Ravi]
```

**What changed:** a JS comparator is just a function; in Java it's an object implementing `Comparator<T>` — a lambda becomes one automatically, and factory methods like `comparingInt` build it from a key.

## 2. Why `a - b` is risky in Java

**JavaScript**
```js
const big = [2_000_000_000, -2_000_000_000];
big.sort((a, b) => a - b);   // numbers are 64-bit floats — no overflow here
console.log(big);            // [ -2000000000, 2000000000 ]
```

**Java**
```java
List<Integer> big = new ArrayList<>(List.of(2_000_000_000, -2_000_000_000));
big.sort((a, b) -> a - b);            // 2e9 - (-2e9) overflows int → wrong sign
System.out.println(big);              // [2000000000, -2000000000]  ← wrong!
big.sort(Integer::compare);           // safe
System.out.println(big);              // [-2000000000, 2000000000]
```

**What changed:** Java `int` wraps around at about ±2.1 billion, so subtraction can flip the sign; `Integer.compare` never overflows.

## 3. Several sort keys and reversing

**JavaScript**
```js
const staff = [
  { name: "Ravi", dept: "IT", salary: 50 },
  { name: "Asha", dept: "HR", salary: 60 },
  { name: "Kiran", dept: "IT", salary: 70 },
];
staff.sort((a, b) => a.dept.localeCompare(b.dept) || b.salary - a.salary); // dept ↑, salary ↓
console.log(staff.map(s => s.name)); // [ 'Asha', 'Kiran', 'Ravi' ]
```

**Java**
```java
record Staff(String name, String dept, int salary) {}

List<Staff> staff = new ArrayList<>(List.of(
    new Staff("Ravi", "IT", 50), new Staff("Asha", "HR", 60), new Staff("Kiran", "IT", 70)));
staff.sort(Comparator.comparing(Staff::dept)
                     .thenComparing(Staff::salary, Comparator.reverseOrder()));
System.out.println(staff.stream().map(Staff::name).toList()); // [Asha, Kiran, Ravi]
```

**What changed:** JS chains with `||` (0 is falsy, so it falls through to the next key); Java chains with `thenComparing`, and reversing one key is an argument instead of swapping `a`/`b`.

## 4. Case-insensitive and null-safe

**JavaScript**
```js
const names = ["ravi", "Asha", undefined, "meera"];
names.sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
console.log(names); // [ 'Asha', 'meera', 'ravi', undefined ] — sort puts undefined last by itself
```

**Java**
```java
List<String> names = new ArrayList<>(Arrays.asList("ravi", "Asha", null, "meera"));
names.sort(Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
System.out.println(names);   // [Asha, meera, ravi, null]
try {
    names.sort(String.CASE_INSENSITIVE_ORDER);   // no null handling
} catch (NullPointerException e) {
    System.out.println("NullPointerException");
}
```

**What changed:** JS `sort` skips `undefined` for you; Java's comparator sees the `null` and crashes unless wrapped in `nullsFirst`/`nullsLast`.

## 5. Comparators beyond sorting

**JavaScript**
```js
// Only sort takes a comparator. For "max by" you write a reduce.
const people = [{ name: "Asha", age: 25 }, { name: "Ravi", age: 31 }];
const oldest = people.reduce((a, b) => (b.age > a.age ? b : a));
console.log(oldest.name); // Ravi
```

**Java**
```java
record Person(String name, int age) {}

List<Person> people = List.of(new Person("Asha", 25), new Person("Ravi", 31));
Comparator<Person> byAge = Comparator.comparingInt(Person::age);
System.out.println(Collections.max(people, byAge).name());   // Ravi

TreeSet<Person> sorted = new TreeSet<>(byAge.reversed());    // a set kept in this order
sorted.addAll(people);
System.out.println(sorted.first().name());                   // Ravi
```

**What changed:** a Java `Comparator` is a reusable value accepted by `max`, `min`, `TreeSet`, `TreeMap`, `PriorityQueue` and streams — not just `sort`.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| By number | `(a, b) => a.age - b.age` | `Comparator.comparingInt(P::age)` |
| By string | `a.name.localeCompare(b.name)` | `Comparator.comparing(P::name)` |
| Descending | `(a, b) => b.x - a.x` | `.reversed()` |
| Tie-breaker | `cmp1 \|\| cmp2` | `.thenComparing(...)` |
| Ignore case | `localeCompare(..., { sensitivity: "base" })` | `String.CASE_INSENSITIVE_ORDER` |
| Nulls | handled by `sort` | `nullsFirst` / `nullsLast` |
| Max by key | `reduce` | `Collections.max(list, cmp)` |
