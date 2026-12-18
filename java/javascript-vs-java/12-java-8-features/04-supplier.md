# Supplier — JavaScript vs Java

> Companion to [04-supplier.md](../../geeksforgeeks-notes/12-java-8-features/04-supplier.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "No input, give me a value" | `() => value` | `Supplier<T>` with `T get()` |
| Factory | `() => new Thing()` or pass the class | `Thing::new` |
| Lazy default | `a ?? expensive()` (right side only runs if needed) | `opt.orElseGet(supplier)` |
| Infinite generator | `function*` generator | `Stream.generate(supplier).limit(n)` |
| Caching | none by default | none by default |

## 1. Value on demand

**JavaScript**
```js
let calls = 0;
const nextTicket = () => ++calls;
console.log(nextTicket(), nextTicket(), nextTicket()); // 1 2 3
```

**Java**
```java
import java.util.function.Supplier;
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger calls = new AtomicInteger();          // a plain int can't be changed inside the lambda
Supplier<Integer> nextTicket = calls::incrementAndGet;
System.out.println(nextTicket.get() + " " + nextTicket.get() + " " + nextTicket.get()); // 1 2 3
```

**What changed:** call `get()` instead of `()`. Because lambdas can't reassign captured locals, a stateful counter needs an object like `AtomicInteger`.

## 2. Factories / constructor references

**JavaScript**
```js
const makeList = () => [];
const a = makeList(), b = makeList();
a.push("Asha");
console.log(a, b, a === b); // [ 'Asha' ] [] false

const make = (Cls) => new Cls();   // classes are values too
console.log(make(Map).size);       // 0
```

**Java**
```java
import java.util.function.Supplier;

Supplier<List<String>> makeList = ArrayList::new;    // fresh list every call
List<String> a = makeList.get(), b = makeList.get();
a.add("Asha");
System.out.println(a + " " + b + " " + (a == b));     // [Asha] [] false

Supplier<Map<String, Integer>> makeMap = HashMap::new;
System.out.println(makeMap.get().size());             // 0
// Supplier<List<String>> wrong = new ArrayList<>();  // ❌ incompatible types: ArrayList cannot be converted to Supplier<List<String>>
```

**What changed:** Java can't pass a class around as a callable, so `ArrayList::new` turns the constructor into a `Supplier`.

## 3. Lazy defaults: `??` vs `orElse` / `orElseGet`

**JavaScript**
```js
const expensive = () => { console.log("computing default..."); return "Guest"; };
const name = "Ravi";
console.log(name ?? expensive()); // Ravi   (expensive() never runs)
console.log(null ?? expensive()); // computing default... then Guest
```

**Java**
```java
import java.util.function.Supplier;

String expensive() { System.out.println("computing default..."); return "Guest"; }

Optional<String> name = Optional.of("Ravi");
System.out.println(name.orElse(expensive()));       // computing default... then Ravi  (eager!)
System.out.println(name.orElseGet(() -> expensive())); // Ravi  (lazy — supplier not called)
```

**What changed:** JS `??` is lazy by nature. In Java, `orElse(x)` evaluates `x` first like any method argument — pass a `Supplier` to `orElseGet` to delay the work.

## 4. Infinite sequences

**JavaScript**
```js
function* ids() {
  let n = 100;
  while (true) yield n++;
}
const out = [];
for (const id of ids()) {
  if (out.length === 3) break;
  out.push(id);
}
console.log(out); // [ 100, 101, 102 ]
```

**Java**
```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger n = new AtomicInteger(100);
// generate() is infinite, so limit() is required
List<Integer> out = Stream.generate(n::getAndIncrement).limit(3).toList();
System.out.println(out); // [100, 101, 102]
```

**What changed:** JS uses generators (`function*`); Java uses `Stream.generate(supplier)` and **must** add `limit` or it never ends.

## 5. Compute once (memoize)

**JavaScript**
```js
const once = (fn) => {
  let done = false, value;
  return () => (done ? value : ((done = true), (value = fn())));
};
const config = once(() => { console.log("loading config"); return { port: 8080 }; });
console.log(config().port); // loading config then 8080
console.log(config().port); // 8080
```

**Java**
```java
import java.util.function.Supplier;

<T> Supplier<T> once(Supplier<T> fn) {
    Object[] cache = new Object[1];          // not thread-safe — fine for a demo
    boolean[] done = {false};
    return () -> {
        if (!done[0]) { cache[0] = fn.get(); done[0] = true; }
        @SuppressWarnings("unchecked") T v = (T) cache[0];
        return v;
    };
}
Supplier<Integer> port = once(() -> { System.out.println("loading config"); return 8080; });
System.out.println(port.get()); // loading config then 8080
System.out.println(port.get()); // 8080
```

**What changed:** same pattern; Java needs one-element arrays (or a small class) to hold the mutable cache because captured locals are effectively final.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Type | `() => value` | `Supplier<T>`, `IntSupplier`, `BooleanSupplier` |
| Call | `s()` | `s.get()` |
| Factory | `() => new X()` | `X::new` |
| Lazy fallback | `??` (always lazy) | `orElseGet(supplier)` (not `orElse`) |
| Infinite | generator + `break` | `Stream.generate(...).limit(n)` |
| Cache | write `once` | write a memoizing wrapper |
