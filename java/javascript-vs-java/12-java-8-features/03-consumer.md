# Consumer — JavaScript vs Java

> Companion to [03-consumer.md](../../geeksforgeeks-notes/12-java-8-features/03-consumer.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "Do something, return nothing" | any function (returns `undefined`) | `Consumer<T>` with `void accept(T)` |
| Chain two actions | `x => { a(x); b(x); }` | `a.andThen(b)` |
| Loop with a callback | `arr.forEach(fn)` | `list.forEach(consumer)` |
| Two inputs | `(k, v) => ...` | `BiConsumer<K, V>` (e.g. `map.forEach`) |
| Return value | ignored, but allowed | a `void` lambda can't `return` a value |

## 1. A side-effect-only function

**JavaScript**
```js
const greet = (name) => console.log("Hello, " + name);
greet("Asha");                     // Hello, Asha
["Ravi", "Meena"].forEach(greet);  // Hello, Ravi / Hello, Meena
console.log(greet("x"));           // prints Hello, x then undefined
```

**Java**
```java
import java.util.function.Consumer;

Consumer<String> greet = name -> System.out.println("Hello, " + name);
greet.accept("Asha");                    // Hello, Asha
List.of("Ravi", "Meena").forEach(greet); // Hello, Ravi / Hello, Meena
// String r = greet.accept("x");         // ❌ incompatible types: void cannot be converted to String
```

**What changed:** you call `accept`, and the compiler stops you from treating the (non-existent) result as a value.

## 2. Chaining with `andThen`

**JavaScript**
```js
const log = (order) => console.log("log:", order.id);
const markPaid = (order) => { order.paid = true; };
const showPaid = (order) => console.log("paid?", order.paid);
const andThen = (...fns) => (x) => fns.forEach((f) => f(x));

const process = andThen(log, markPaid, showPaid);
process({ id: 7, paid: false });
// log: 7
// paid? true
```

**Java**
```java
import java.util.function.Consumer;

class Order { int id; boolean paid; Order(int id) { this.id = id; } }

Consumer<Order> log = o -> System.out.println("log: " + o.id);
Consumer<Order> markPaid = o -> o.paid = true;
Consumer<Order> showPaid = o -> System.out.println("paid? " + o.paid);

Consumer<Order> process = log.andThen(markPaid).andThen(showPaid);
process.accept(new Order(7));
// log: 7
// paid? true
```

**What changed:** Java gives you `andThen` for free. In both languages every step gets the **same object**, so a mutation in step 2 is visible in step 3.

## 3. Two inputs: `Map.forEach`

**JavaScript**
```js
const stock = new Map([["pen", 10], ["book", 3]]);
stock.forEach((qty, item) => console.log(item, qty)); // note: value first!
// pen 10
// book 3
```

**Java**
```java
import java.util.function.BiConsumer;

Map<String, Integer> stock = new LinkedHashMap<>();
stock.put("pen", 10);
stock.put("book", 3);
BiConsumer<String, Integer> show = (item, qty) -> System.out.println(item + " " + qty);
stock.forEach(show);
// pen 10
// book 3
```

**What changed:** JS `Map.forEach` passes `(value, key)`; Java's `BiConsumer` gets `(key, value)` — easy to mix up when switching.

## 4. Don't build results with `forEach`

**JavaScript**
```js
const prices = [100, 250, 40];
const out = [];
prices.forEach((p) => out.push(p * 2)); // works, but map is cleaner
console.log(out, prices.map((p) => p * 2)); // [ 200, 500, 80 ] [ 200, 500, 80 ]
```

**Java**
```java
List<Integer> prices = List.of(100, 250, 40);
List<Integer> out = new ArrayList<>();
prices.forEach(p -> out.add(p * 2));      // compiles (out itself isn't reassigned) but is fragile with parallel streams
List<Integer> better = prices.stream().map(p -> p * 2).toList();
System.out.println(out + " " + better);   // [200, 500, 80] [200, 500, 80]
```

**What changed:** same advice in both languages — use `map`/`collect` for results and keep consumers for real side effects (print, log, save).

## 5. Consumers on optional values

**JavaScript**
```js
const findUser = (id) => (id === 1 ? { name: "Asha" } : undefined);
const show = (u) => console.log("found", u.name);

const u1 = findUser(1);
if (u1) show(u1);              // found Asha
findUser(2) ?? console.log("no user"); // no user
```

**Java**
```java
import java.util.function.Consumer;

Optional<String> findUser(int id) { return id == 1 ? Optional.of("Asha") : Optional.empty(); }
Consumer<String> show = name -> System.out.println("found " + name);

findUser(1).ifPresent(show);                                   // found Asha
findUser(2).ifPresentOrElse(show, () -> System.out.println("no user")); // no user
```

**What changed:** Java's `Optional.ifPresent` takes a `Consumer`; JS just uses an `if` or `?.`.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Type | plain function | `Consumer<T>`, `BiConsumer<T,U>`, `IntConsumer` |
| Call | `f(x)` | `c.accept(x)` |
| Chain | manual wrapper | `a.andThen(b)` |
| Map loop args | `(value, key)` | `(key, value)` |
| Building results | prefer `map` | prefer `map` + `toList()`/`collect` |
