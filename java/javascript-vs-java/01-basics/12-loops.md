# Loops — JavaScript vs Java

> Companion to [12-loops.md](../../geeksforgeeks-notes/01-basics/12-loops.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Counting `for` | `for (let i = 0; ...)` | `for (int i = 0; ...)` |
| `while` / `do-while` | ✅ | ✅ same syntax |
| Loop over values | `for...of` | enhanced `for (T x : coll)` |
| Loop over keys | `for...in` / `Object.keys` | `map.keySet()` / `map.entrySet()` |
| Callback style | `arr.forEach(fn)` | `list.forEach(fn)` / streams |
| Loop condition | truthy/falsy | must be `boolean` |
| Change a list while looping | allowed (often buggy) | `ConcurrentModificationException` |

## 1. Counting `for` loop

**JavaScript**
```js
let total = 0;
for (let i = 1; i <= 5; i++) {
  total += i;
}
console.log(total); // 15
```

**Java**
```java
int total = 0;
for (int i = 1; i <= 5; i++) {
    total += i;
}
System.out.println(total); // 15
```

**What changed:** only `let` → `int`; the loop variable is typed and scoped to the loop in both.

## 2. `while` and `do-while`

**JavaScript**
```js
let n = 1234, digits = 0;
while (n > 0) {
  n = Math.floor(n / 10);
  digits++;
}
console.log(digits);     // 4

let tries = 0;
do {
  tries++;
} while (tries < 0);     // condition false, body still ran once
console.log(tries);      // 1
```

**Java**
```java
int n = 1234, digits = 0;
while (n > 0) {
    n = n / 10;            // int division already drops the fraction
    digits++;
}
System.out.println(digits); // 4

int tries = 0;
do {
    tries++;
} while (tries < 0);
System.out.println(tries);  // 1
```

**What changed:** same loops; Java's `int / int` is integer division, so no `Math.floor` is needed.

## 3. Looping over values — `for...of` vs enhanced `for`

**JavaScript**
```js
const names = ["Asha", "Ravi", "Meera"];
for (const name of names) console.log(name.toUpperCase()); // ASHA RAVI MEERA (one per line)

for (const ch of "hey") console.log(ch); // h e y (one per line)
```

**Java**
```java
String[] names = {"Asha", "Ravi", "Meera"};
for (String name : names) System.out.println(name.toUpperCase()); // ASHA RAVI MEERA (one per line)

for (char ch : "hey".toCharArray()) System.out.println(ch);       // h e y (one per line)
```

**What changed:** `for (const x of arr)` becomes `for (Type x : arr)`. It works on arrays and any `Iterable` (lists, sets) — a `String` must be turned into a `char[]` first.

## 4. Looping over keys and entries

**JavaScript**
```js
const marks = { Asha: 90, Ravi: 75 };
for (const key in marks) console.log(key);                   // Asha, Ravi
for (const [k, v] of Object.entries(marks)) console.log(k + "=" + v); // Asha=90, Ravi=75

const m = new Map([["Asha", 90], ["Ravi", 75]]);
for (const [k, v] of m) console.log(k, v);                    // Asha 90, Ravi 75
```

**Java**
```java
Map<String, Integer> marks = new LinkedHashMap<>();   // keeps insertion order
marks.put("Asha", 90);
marks.put("Ravi", 75);
for (String key : marks.keySet()) System.out.println(key);  // Asha, Ravi
for (Map.Entry<String, Integer> e : marks.entrySet())
    System.out.println(e.getKey() + "=" + e.getValue());    // Asha=90, Ravi=75
```

**What changed:** Java has no `for...in` over object properties; you loop over a `Map`'s `keySet()` or `entrySet()`.

## 5. Callback style — `forEach` and streams

**JavaScript**
```js
const nums = [1, 2, 3, 4];
nums.forEach((n) => console.log(n * 10));             // 10 20 30 40
const evens = nums.filter((n) => n % 2 === 0).map((n) => n * n);
console.log(evens);                                   // [ 4, 16 ]
```

**Java**
```java
List<Integer> nums = List.of(1, 2, 3, 4);
nums.forEach(n -> System.out.println(n * 10));        // 10 20 30 40
List<Integer> evens = nums.stream().filter(n -> n % 2 == 0).map(n -> n * n).toList();
System.out.println(evens);                            // [4, 16]
```

**What changed:** `forEach` is the same idea; JS's array `filter/map` chain goes through `.stream()` in Java and ends with `.toList()`.

## 6. Pitfalls — infinite loops and changing a list while looping

**JavaScript**
```js
// JS lets you edit the array mid-loop — it silently skips elements
const list = [1, 2, 2, 3];
for (let i = 0; i < list.length; i++) {
  if (list[i] === 2) list.splice(i, 1);
}
console.log(list); // [ 1, 2, 3 ]  — one 2 survived
```

**Java**
```java
List<Integer> list = new ArrayList<>(List.of(1, 2, 2, 3));
try {
    for (Integer x : list) {
        if (x == 2) list.remove(x);
    }
} catch (ConcurrentModificationException e) {
    System.out.println("ConcurrentModificationException");  // ConcurrentModificationException
}
List<Integer> safe = new ArrayList<>(List.of(1, 2, 2, 3));
safe.removeIf(x -> x == 2);
System.out.println(safe);  // [1, 3]
```

**What changed:** Java's for-each fails fast if the list is changed under it; use `removeIf` or an `Iterator`'s `remove()`. Infinite loops (`while (true)`, `for (;;)`) look the same in both.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Counting loop | `for (let i...)` | `for (int i...)` |
| `while` / `do-while` | same | same |
| Over values | `for...of` | `for (T x : coll)` |
| Over keys | `for...in`, `Object.entries` | `keySet()`, `entrySet()` |
| Callback | `forEach`, `filter/map` | `forEach`, `stream()` |
| Edit while looping | silently skips | `ConcurrentModificationException` → `removeIf` |
