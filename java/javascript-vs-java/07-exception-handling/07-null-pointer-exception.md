# NullPointerException — JavaScript vs Java

> Companion to [07-null-pointer-exception.md](../../geeksforgeeks-notes/07-exception-handling/07-null-pointer-exception.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "Nothing" values | `null` **and** `undefined` | only `null` |
| Using one | `TypeError: Cannot read properties of null` | `NullPointerException` |
| Optional chaining | `user?.address?.city` | none — use `Optional` or `if` checks |
| Default value | `name ?? "Guest"` | `Objects.requireNonNullElse(name, "Guest")` / ternary |
| Fail fast | manual `if (x == null) throw ...` | `Objects.requireNonNull(x, "msg")` |
| Primitives | numbers can't be null, but variables can hold null | `int` can never be null; `Integer` can |

## 1. Using a null reference

**JavaScript**
```js
let name = null;
try {
  name.length;
} catch (e) {
  console.log(e.constructor.name); // TypeError
  console.log(e.message);          // Cannot read properties of null (reading 'length')
}
```

**Java**
```java
String name = null;
try {
    name.length();
} catch (NullPointerException e) {
    System.out.println(e.getClass().getSimpleName()); // NullPointerException
}
```

**What changed:** same bug, different exception type. Since Java 14, *helpful NPE messages* even say which variable was null (e.g. `Cannot invoke "String.length()" because "<local1>" is null`).

## 2. Null checks and defaults

**JavaScript**
```js
function greet(name) {
  return "Hello " + (name ?? "Guest");
}
console.log(greet(null));       // Hello Guest
console.log(greet("Asha"));     // Hello Asha
```

**Java**
```java
String greet(String name) {
    return "Hello " + (name == null ? "Guest" : name);
    // or: Objects.requireNonNullElse(name, "Guest")
}
System.out.println(greet(null));    // Hello Guest
System.out.println(greet("Asha"));  // Hello Asha
System.out.println(Objects.requireNonNullElse(null, "Guest")); // Guest
```

**What changed:** Java has no `??` operator; use a ternary or `Objects.requireNonNullElse`.

## 3. Optional chaining vs `Optional`

**JavaScript**
```js
const users = { asha: { address: { city: "Pune" } }, ravi: {} };
console.log(users.asha?.address?.city ?? "unknown"); // Pune
console.log(users.ravi?.address?.city ?? "unknown"); // unknown
```

**Java**
```java
record Address(String city) {}
record User(Address address) {}

String cityOf(User u) {
    return Optional.ofNullable(u)
            .map(User::address)
            .map(Address::city)
            .orElse("unknown");
}
System.out.println(cityOf(new User(new Address("Pune")))); // Pune
System.out.println(cityOf(new User(null)));                // unknown
```

**What changed:** Java has no `?.`; `Optional.ofNullable(...).map(...).orElse(...)` does the same job, mainly for return values.

## 4. Fail fast

**JavaScript**
```js
function createOrder(customer) {
  if (customer == null) throw new TypeError("customer must not be null");
  return { customer };
}
try {
  createOrder(undefined);
} catch (e) {
  console.log(e.message);   // customer must not be null
}
```

**Java**
```java
record Order(String customer) {
    public Order {
        Objects.requireNonNull(customer, "customer must not be null");
    }
}
try {
    new Order(null);
} catch (NullPointerException e) {
    System.out.println(e.getMessage());   // customer must not be null
}
```

**What changed:** Java ships a one-line helper, `Objects.requireNonNull`, that throws an NPE with your message right at the entry point.

## 5. Null-safe comparisons

**JavaScript**
```js
let input = null;
console.log(input === "yes");          // false — === never throws
try {
  input.startsWith("y");
} catch (e) {
  console.log("TypeError");            // TypeError
}
```

**Java**
```java
String input = null;
System.out.println("yes".equals(input));         // false — constant first is safe
System.out.println(Objects.equals(input, "yes")); // false
System.out.println(String.valueOf(input));        // null
try {
    input.equals("yes");
} catch (NullPointerException e) {
    System.out.println("NPE");                    // NPE
}
```

**What changed:** JS compares with `===`, which is always safe; in Java `==` compares references, so you call `equals` — put the non-null side first or use `Objects.equals`.

## 6. Unboxing null

JavaScript has no boxed number types, so this trap doesn't exist; `null` just turns into `0` in arithmetic.

**JavaScript**
```js
const stock = new Map([["pen", 10]]);
const count = stock.get("book");   // undefined
console.log(count + 1);            // NaN — no error
console.log(null + 1);             // 1
```

**Java**
```java
Map<String, Integer> stock = new HashMap<>(Map.of("pen", 10));
Integer count = stock.get("book");          // null
try {
    int c = count;                          // auto-unboxing null
} catch (NullPointerException e) {
    System.out.println("NPE while unboxing");  // NPE while unboxing
}
System.out.println(stock.getOrDefault("book", 0) + 1); // 1
```

**What changed:** Java throws when a `null` `Integer` is turned into an `int`; JS silently produces `NaN`. Use `getOrDefault` to avoid it.

## Summary

| Need | JavaScript | Java |
|---|---|---|
| Error type | `TypeError` | `NullPointerException` |
| Default | `x ?? d` | `x == null ? d : x`, `Objects.requireNonNullElse` |
| Deep access | `a?.b?.c` | `Optional.ofNullable(a).map(...).map(...)` |
| Fail fast | manual check | `Objects.requireNonNull(x, msg)` |
| Safe compare | `x === "yes"` | `"yes".equals(x)`, `Objects.equals` |
| Missing map value | `undefined` → `NaN` | `null` → NPE on unboxing |
