# Optional — JavaScript vs Java

> Companion to [07-optional.md](../../geeksforgeeks-notes/12-java-8-features/07-optional.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "Maybe missing" | `undefined` / `null` (plain values) | `Optional<T>` — a box with 0 or 1 value |
| Safe access | `user?.address?.city` | `opt.map(User::address).map(Address::city)` |
| Default | `value ?? "x"` | `opt.orElse("x")` / `orElseGet(() -> ...)` |
| Throw if missing | `if (v == null) throw ...` | `opt.orElseThrow()` |
| Do something if present | `if (v != null) f(v)` | `opt.ifPresent(f)` |
| Keep only if | `v != null && cond(v) ? v : undefined` | `opt.filter(cond)` |
| Signals in the type? | no (only with TypeScript `T \| undefined`) | yes — the return type says `Optional<T>` |

## 1. Creating "maybe" values

**JavaScript**
```js
const emails = { asha: "asha@example.com" };
const found = emails["asha"];   // "asha@example.com"
const missing = emails["ravi"]; // undefined
console.log(found, missing);    // asha@example.com undefined
```

**Java**
```java
Map<String, String> emails = Map.of("asha", "asha@example.com");
Optional<String> found = Optional.ofNullable(emails.get("asha"));
Optional<String> missing = Optional.ofNullable(emails.get("ravi"));
System.out.println(found + " " + missing);   // Optional[asha@example.com] Optional.empty
try {
    Optional.of(emails.get("ravi"));         // of() refuses null
} catch (NullPointerException e) {
    System.out.println("of(null) -> NPE");   // of(null) -> NPE
}
```

**What changed:** JS just uses `undefined`. Java wraps the result: `ofNullable` for maybe-null values, `of` only when you know it's non-null.

## 2. `?.` chain vs `map` / `flatMap`

**JavaScript**
```js
const users = {
  asha: { address: { city: "Pune" } },
  ravi: { address: null },
};
const cityOf = (name) => users[name]?.address?.city;
console.log(cityOf("asha"), cityOf("ravi"), cityOf("meena")); // Pune undefined undefined
```

**Java**
```java
record Address(String city) {}
record User(String name, Address address) {}

Map<String, User> users = Map.of(
    "asha", new User("asha", new Address("Pune")),
    "ravi", new User("ravi", null));

Optional<String> cityOf(Map<String, User> users, String name) {
    return Optional.ofNullable(users.get(name)).
            map(User::address).      // null result → empty
            map(Address::city);
}
System.out.println(cityOf(users, "asha"));  // Optional[Pune]
System.out.println(cityOf(users, "ravi"));  // Optional.empty
System.out.println(cityOf(users, "meena")); // Optional.empty
```

**What changed:** each `?.` becomes a `.map(...)`. If a step itself returns an `Optional`, use `flatMap` to avoid `Optional<Optional<...>>`.

## 3. Defaults: `??` vs `orElse` / `orElseGet`

**JavaScript**
```js
const nickname = undefined;
console.log(nickname ?? "Guest");   // Guest
console.log("" ?? "Guest");         // ""  (?? only replaces null/undefined)
console.log("" || "Guest");         // Guest (|| replaces every falsy value)
```

**Java**
```java
Optional<String> nickname = Optional.empty();
System.out.println(nickname.orElse("Guest"));                // Guest
System.out.println(Optional.of("").orElse("Guest").isEmpty()); // true  ("" is a real value)
System.out.println(nickname.orElseGet(() -> "Guest-" + 42)); // Guest-42 (lazy default)
System.out.println(Optional.of("").filter(s -> !s.isEmpty()).orElse("Guest")); // Guest (like ||)
```

**What changed:** `orElse` matches `??` (only "missing" is replaced). To also reject empty strings, add `filter`. Use `orElseGet` when the default is expensive.

## 4. Missing value as an error

**JavaScript**
```js
const findOrder = (id) => (id === 1 ? { id: 1, total: 499 } : undefined);
try {
  const order = findOrder(2);
  if (order === undefined) throw new Error("order 2 not found");
} catch (e) {
  console.log(e.message); // order 2 not found
}
try {
  findOrder(2).total;     // forgot the check
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
```

**Java**
```java
import java.util.NoSuchElementException;

Optional<Integer> findOrder(int id) { return id == 1 ? Optional.of(499) : Optional.empty(); }

try {
    findOrder(2).orElseThrow(() -> new IllegalArgumentException("order 2 not found"));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // order 2 not found
}
try {
    findOrder(2).get();               // forgot the check
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage()); // No value present
}
```

**What changed:** forgetting the check still fails at runtime in both — but in Java the `Optional` return type at least *warns* you, and `orElseThrow` lets you pick the exception.

## 5. Acting on the value

**JavaScript**
```js
const coupon = "SAVE10";
if (coupon != null) console.log("apply", coupon);     // apply SAVE10
const none = null;
none != null ? console.log("apply", none) : console.log("no coupon"); // no coupon
```

**Java**
```java
Optional.of("SAVE10").ifPresent(c -> System.out.println("apply " + c)); // apply SAVE10
Optional.<String>empty().ifPresentOrElse(
    c -> System.out.println("apply " + c),
    () -> System.out.println("no coupon"));                             // no coupon
System.out.println(Optional.empty().isEmpty());                         // true
```

**What changed:** Java replaces the `if (x != null)` with `ifPresent` / `ifPresentOrElse` — handy at the end of a `map` chain.

## 6. Where to use it

**JavaScript**
```js
// JS has no Optional type; "missing" is just undefined everywhere.
// Return [] (not undefined) for "no results" so callers can loop safely.
const ordersOf = (name) => (name === "asha" ? [101, 102] : []);
console.log(ordersOf("ravi").length); // 0
```

**Java**
```java
// ✅ Optional as a return type for a single maybe-missing value
Optional<String> findPhone(String name) { return Optional.empty(); }
// ✅ empty collection, not Optional<List<...>>, for "no results"
List<Integer> ordersOf(String name) { return name.equals("asha") ? List.of(101, 102) : List.of(); }
System.out.println(findPhone("ravi").isPresent() + " " + ordersOf("ravi").size()); // false 0
// ❌ avoid Optional fields and parameters — use null checks or overloads there
```

**What changed:** JS doesn't need the guideline because it has no wrapper; in Java, `Optional` is mainly meant for return values, not fields or parameters.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Wrap maybe-null | — | `Optional.ofNullable(x)` |
| Chain | `a?.b?.c` | `.map(A::b).map(B::c)` |
| Default | `??` | `orElse` / `orElseGet` |
| Error if missing | manual `throw` | `orElseThrow(...)` |
| If present | `if (x != null)` | `ifPresent` / `ifPresentOrElse` |
| Unsafe get | `x.prop` → `TypeError` | `get()` → `NoSuchElementException` |
