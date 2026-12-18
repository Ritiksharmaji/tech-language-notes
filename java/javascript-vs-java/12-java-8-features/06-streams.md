# Streams — JavaScript vs Java

> Companion to [06-streams.md](../../geeksforgeeks-notes/12-java-8-features/06-streams.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript array methods | Java Streams |
|---|---|---|
| Start | call methods on the array directly | `list.stream()`, `Arrays.stream(arr)`, `Stream.of(...)` |
| Evaluation | **eager** — each step builds a full new array | **lazy** — nothing runs until a terminal op |
| End result | already an array | need a terminal op: `toList()`, `collect`, `count`, `forEach`... |
| Reuse | arrays can be reused forever | a stream is **single-use** |
| Numbers | `number[]` | `IntStream` / `DoubleStream` with `sum()`, `average()` |
| Lazy option | iterator helpers (`Iterator.prototype.map`, Node 22+) / generators | built in |
| Parallel | no (use `worker_threads`) | `parallelStream()` |

## 1. filter → map → reduce

**JavaScript**
```js
const prices = [120, 45, 300, 80];
const total = prices
  .filter((p) => p >= 80)
  .map((p) => p * 0.9)
  .reduce((sum, p) => sum + p, 0);
console.log(total); // 450
```

**Java**
```java
List<Integer> prices = List.of(120, 45, 300, 80);
double total = prices.stream().
        filter(p -> p >= 80).
        mapToDouble(p -> p * 0.9).
        sum();
System.out.println(total); // 450.0
```

**What changed:** you open a stream with `.stream()` and must end with a terminal op (`sum`). Primitive streams (`mapToDouble`) give `sum()` directly instead of `reduce`.

## 2. Lazy vs eager

**JavaScript**
```js
const log = [];
[1, 2, 3]
  .filter((n) => (log.push("filter " + n), n > 1))
  .map((n) => (log.push("map " + n), n * 10));
console.log(log.join(", "));
// filter 1, filter 2, filter 3, map 2, map 3   ← stage by stage, all at once
```

**Java**
```java
List<String> log = new ArrayList<>();
Stream<Integer> s = Stream.of(1, 2, 3).
        filter(n -> { log.add("filter " + n); return n > 1; }).
        map(n -> { log.add("map " + n); return n * 10; });
System.out.println(log);          // []  ← nothing ran yet
List<Integer> out = s.toList();   // terminal op triggers the work
System.out.println(String.join(", ", log)); // filter 1, filter 2, map 2, filter 3, map 3  ← one element at a time
System.out.println(out);          // [20, 30]
```

**What changed:** JS arrays run each stage over the whole array; Java streams do nothing until the end, then push each element through the full pipeline.

## 3. Short-circuiting and infinite sources

**JavaScript**
```js
function* naturals() { let n = 1; while (true) yield n++; }
const firstSquares = [];
for (const n of naturals()) {
  if (firstSquares.length === 4) break;
  firstSquares.push(n * n);
}
console.log(firstSquares);                    // [ 1, 4, 9, 16 ]
console.log([5, 8, 12].find((n) => n > 6));   // 8
```

**Java**
```java
List<Integer> firstSquares = Stream.iterate(1, n -> n + 1).map(n -> n * n).limit(4).toList();
System.out.println(firstSquares);                                   // [1, 4, 9, 16]
System.out.println(Stream.of(5, 8, 12).filter(n -> n > 6).findFirst()); // Optional[8]
System.out.println(IntStream.rangeClosed(1, 5).sum());              // 15
```

**What changed:** Java streams can be infinite out of the box (`iterate`/`generate` + `limit`). `findFirst` returns an `Optional`, where JS `find` returns the value or `undefined`.

## 4. Single use

**JavaScript**
```js
const arr = [1, 2, 3];
console.log(arr.map((n) => n * 2));  // [ 2, 4, 6 ]
console.log(arr.map((n) => n * 3));  // [ 3, 6, 9 ]  — arrays can be reused

const it = arr.values();             // iterators are single-use too
console.log([...it], [...it]);       // [ 1, 2, 3 ] []
```

**Java**
```java
Stream<Integer> s = Stream.of(1, 2, 3);
System.out.println(s.map(n -> n * 2).toList()); // [2, 4, 6]
try {
    s.map(n -> n * 3).toList();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // stream has already been operated upon or closed
}
```

**What changed:** a Java stream behaves like a JS **iterator**, not an array — once consumed, it's gone (and Java throws instead of silently giving nothing).

## 5. flatMap, sorted, distinct

**JavaScript**
```js
const classes = [["Asha", "Ravi"], ["Meena", "Asha"]];
const unique = [...new Set(classes.flat())].sort();
console.log(unique);                               // [ 'Asha', 'Meena', 'Ravi' ]
console.log(["a b", "c"].flatMap((s) => s.split(" "))); // [ 'a', 'b', 'c' ]
```

**Java**
```java
List<List<String>> classes = List.of(List.of("Asha", "Ravi"), List.of("Meena", "Asha"));
List<String> unique = classes.stream().flatMap(List::stream).distinct().sorted().toList();
System.out.println(unique);                                                        // [Asha, Meena, Ravi]
System.out.println(Stream.of("a b", "c").flatMap(s -> Stream.of(s.split(" "))).toList()); // [a, b, c]
```

**What changed:** Java's `flatMap` must return a **stream**, not an array; `distinct()` replaces the `new Set` trick.

## 6. Parallel processing

**JavaScript**
```js
// No parallel array methods. CPU work in parallel needs worker_threads;
// Promise.all only overlaps waiting (I/O), not CPU.
const results = await Promise.all([1, 2, 3].map(async (n) => n * n));
console.log(results); // [ 1, 4, 9 ]
```

**Java**
```java
long evens = IntStream.rangeClosed(1, 1_000_000).parallel().filter(n -> n % 2 == 0).count();
System.out.println(evens); // 500000
List<Integer> squares = List.of(1, 2, 3).parallelStream().map(n -> n * n).toList();
System.out.println(squares); // [1, 4, 9]  (toList keeps encounter order; forEach would not)
```

**What changed:** Java can split a stream across CPU cores with one call. It's not automatically faster, and shared mutable state inside the lambdas becomes a race condition.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Pipeline | array methods | `stream()` → intermediate ops → terminal op |
| Evaluation | eager, stage by stage | lazy, element by element |
| Result | array | `toList()`, `collect(...)`, `sum()`, `count()` |
| Infinite | generators | `iterate` / `generate` + `limit` |
| Reuse | arrays: yes; iterators: no | never |
| `find` | value or `undefined` | `Optional` |
| Parallel | `worker_threads` | `parallel()` |
