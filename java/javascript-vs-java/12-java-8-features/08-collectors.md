# Collectors — JavaScript vs Java

> Companion to [08-collectors.md](../../geeksforgeeks-notes/12-java-8-features/08-collectors.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| Goal | JavaScript | Java |
|---|---|---|
| List | `arr.map(...)` (already an array) | `collect(Collectors.toList())` / `toList()` |
| Set | `new Set(arr)` | `Collectors.toSet()` |
| Join strings | `arr.join(", ")` | `Collectors.joining(", ")` |
| Object/Map by key | `Object.fromEntries`, `new Map(...)` | `Collectors.toMap(k, v)` |
| Group | `Object.groupBy` / `Map.groupBy` (Node 21+) or `reduce` | `Collectors.groupingBy(...)` |
| Count per group | `reduce` | `groupingBy(f, counting())` |
| Split in two | two `filter`s | `partitioningBy(pred)` |
| Duplicate keys | last one silently wins | `toMap` **throws** unless you give a merge function |

## 1. List, Set, joined string

**JavaScript**
```js
const names = ["Asha", "Ravi", "Asha", "Meena"];
console.log(names.map((n) => n.toUpperCase()));  // [ 'ASHA', 'RAVI', 'ASHA', 'MEENA' ]
console.log([...new Set(names)]);                // [ 'Asha', 'Ravi', 'Meena' ]
console.log(names.join(", "));                   // Asha, Ravi, Asha, Meena
console.log("[" + names.slice(0, 2).join("|") + "]"); // [Asha|Ravi]
```

**Java**
```java
import java.util.stream.Collectors;

List<String> names = List.of("Asha", "Ravi", "Asha", "Meena");
System.out.println(names.stream().map(String::toUpperCase).collect(Collectors.toList())); // [ASHA, RAVI, ASHA, MEENA]
TreeSet<String> sorted = names.stream().collect(Collectors.toCollection(TreeSet::new));
System.out.println(sorted);                                                              // [Asha, Meena, Ravi]
System.out.println(names.stream().collect(Collectors.joining(", ")));                    // Asha, Ravi, Asha, Meena
System.out.println(names.stream().limit(2).collect(Collectors.joining("|", "[", "]")));  // [Asha|Ravi]
```

**What changed:** JS methods already return arrays/strings; Java streams need a **collector** to say what container to build. (`toSet()` has no order, so a `TreeSet` is used here for stable output.)

## 2. To a map — and duplicate keys

**JavaScript**
```js
const people = [["Asha", 22], ["Ravi", 30], ["Asha", 25]];
console.log(Object.fromEntries(people));   // { Asha: 25, Ravi: 30 }  ← later Asha silently wins
```

**Java**
```java
import java.util.stream.Collectors;

record P(String name, int age) {}
List<P> people = List.of(new P("Asha", 22), new P("Ravi", 30), new P("Asha", 25));

try {
    people.stream().collect(Collectors.toMap(P::name, P::age));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // Duplicate key Asha (attempted merging values 22 and 25)
}
Map<String, Integer> lastWins = people.stream().
        collect(Collectors.toMap(P::name, P::age, (oldV, newV) -> newV, TreeMap::new));
System.out.println(lastWins); // {Asha=25, Ravi=30}
```

**What changed:** Java refuses to guess — you pass a merge function (and optionally a map type) to decide what happens on collisions.

## 3. Grouping and counting

**JavaScript**
```js
const orders = [
  { city: "Pune", amount: 300 },
  { city: "Delhi", amount: 150 },
  { city: "Pune", amount: 200 },
];
const byCity = Object.groupBy(orders, (o) => o.city);   // Node 21+
console.log(Object.keys(byCity));                       // [ 'Pune', 'Delhi' ]

const counts = orders.reduce((acc, o) => {
  acc[o.city] = (acc[o.city] ?? 0) + 1;
  return acc;
}, {});
console.log(counts); // { Pune: 2, Delhi: 1 }
```

**Java**
```java
import java.util.stream.Collectors;

record Order(String city, int amount) {}
List<Order> orders = List.of(new Order("Pune", 300), new Order("Delhi", 150), new Order("Pune", 200));

Map<String, List<Order>> byCity = orders.stream().collect(Collectors.groupingBy(Order::city, TreeMap::new, Collectors.toList()));
System.out.println(byCity.keySet()); // [Delhi, Pune]

Map<String, Long> counts = orders.stream().collect(Collectors.groupingBy(Order::city, TreeMap::new, Collectors.counting()));
System.out.println(counts); // {Delhi=1, Pune=2}
```

**What changed:** Java has `groupingBy` with a **downstream** collector (`counting`, `summingInt`, `mapping`...) to finish each group in one pass. `counting()` gives a `Long`.

## 4. Sum and stats per group

**JavaScript**
```js
const orders = [
  { city: "Pune", amount: 300 },
  { city: "Delhi", amount: 150 },
  { city: "Pune", amount: 200 },
];
const totals = {};
for (const o of orders) totals[o.city] = (totals[o.city] ?? 0) + o.amount;
console.log(totals); // { Pune: 500, Delhi: 150 }

const amounts = orders.map((o) => o.amount);
console.log(Math.min(...amounts), Math.max(...amounts)); // 150 300
```

**Java**
```java
import java.util.stream.Collectors;

record Order(String city, int amount) {}
List<Order> orders = List.of(new Order("Pune", 300), new Order("Delhi", 150), new Order("Pune", 200));

Map<String, Integer> totals = orders.stream().collect(Collectors.groupingBy(Order::city, TreeMap::new, Collectors.summingInt(Order::amount)));
System.out.println(totals); // {Delhi=150, Pune=500}
IntSummaryStatistics st = orders.stream().collect(Collectors.summarizingInt(Order::amount));
System.out.println(st.getMin() + " " + st.getMax() + " " + st.getAverage()); // 150 300 216.66666666666666
```

**What changed:** JS writes a loop or `reduce`; Java picks a ready-made collector (`summingInt`, `summarizingInt`, `averagingInt`).

## 5. Partitioning

**JavaScript**
```js
const marks = [35, 72, 48, 90];
const pass = marks.filter((m) => m >= 40);
const fail = marks.filter((m) => m < 40);
console.log({ pass, fail }); // { pass: [ 72, 48, 90 ], fail: [ 35 ] }
```

**Java**
```java
import java.util.stream.Collectors;

List<Integer> marks = List.of(35, 72, 48, 90);
Map<Boolean, List<Integer>> parts = marks.stream().collect(Collectors.partitioningBy(m -> m >= 40));
System.out.println(parts); // {false=[35], true=[72, 48, 90]}
System.out.println(List.of(50).stream().collect(Collectors.partitioningBy(m -> m >= 40))); // {false=[], true=[50]}
```

**What changed:** one pass instead of two `filter`s, and both keys (`true`/`false`) always exist even if a side is empty.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| List | array methods | `toList()` / `Collectors.toList()` |
| Unique | `new Set` | `toSet()` / `toCollection(TreeSet::new)` |
| String | `join` | `joining(delim, prefix, suffix)` |
| Map | `Object.fromEntries` (last wins) | `toMap` (throws on duplicates unless merged) |
| Group | `Object.groupBy` / `reduce` | `groupingBy(key, [mapFactory], downstream)` |
| Yes/no split | two `filter`s | `partitioningBy` |
| Stats | `reduce`, `Math.min/max` | `summingInt`, `summarizingInt`, `averagingInt` |
