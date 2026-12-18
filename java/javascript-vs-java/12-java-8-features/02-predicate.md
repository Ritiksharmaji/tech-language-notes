# Predicate — JavaScript vs Java

> Companion to [02-predicate.md](../../geeksforgeeks-notes/12-java-8-features/02-predicate.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| A yes/no function | any function returning a boolean(-ish) value | `Predicate<T>` with `boolean test(T)` |
| Truthiness | `filter` keeps anything truthy (`1`, `"x"`) | must return a real `boolean` |
| Combine | write it yourself: `x => a(x) && b(x)` | built in: `and`, `or`, `negate`, `Predicate.not` |
| Used by | `filter`, `some`, `every`, `find`, `findIndex` | `filter`, `anyMatch`, `allMatch`, `noneMatch`, `removeIf`, `partitioningBy` |
| Two inputs | just a 2-arg function | `BiPredicate<T, U>` |

## 1. Defining and using a check

**JavaScript**
```js
const isEven = (n) => n % 2 === 0;
console.log(isEven(4), isEven(7));             // true false
console.log([1, 2, 3, 4].filter(isEven));      // [ 2, 4 ]
console.log([1, 2, 3].filter((n) => n - 1));   // [ 2, 3 ]  (truthy numbers count!)
```

**Java**
```java
import java.util.function.Predicate;

Predicate<Integer> isEven = n -> n % 2 == 0;
System.out.println(isEven.test(4) + " " + isEven.test(7)); // true false
System.out.println(List.of(1, 2, 3, 4).stream().filter(isEven).toList()); // [2, 4]
// Predicate<Integer> bad = n -> n - 1;   // ❌ incompatible types: bad return type in lambda expression (int cannot be converted to boolean)
```

**What changed:** you call `test(...)`, and the lambda must return a `boolean` — no truthy/falsy shortcuts.

## 2. Combining: `and`, `or`, `negate`, `not`

**JavaScript**
```js
const isEven = (n) => n % 2 === 0;
const isBig = (n) => n > 10;
const and = (a, b) => (x) => a(x) && b(x);
const not = (p) => (x) => !p(x);

const nums = [4, 12, 15, 20];
console.log(nums.filter(and(isEven, isBig)));  // [ 12, 20 ]
console.log(nums.filter(not(isEven)));         // [ 15 ]
console.log(["a", " ", ""].filter((s) => s.trim() !== "")); // [ 'a' ]
```

**Java**
```java
import java.util.function.Predicate;

Predicate<Integer> isEven = n -> n % 2 == 0;
Predicate<Integer> isBig = n -> n > 10;

List<Integer> nums = List.of(4, 12, 15, 20);
System.out.println(nums.stream().filter(isEven.and(isBig)).toList()); // [12, 20]
System.out.println(nums.stream().filter(isEven.or(isBig)).toList());  // [4, 12, 15, 20]
System.out.println(nums.stream().filter(isEven.negate()).toList());   // [15]
System.out.println(Stream.of("a", " ", "").filter(Predicate.not(String::isBlank)).toList()); // [a]
```

**What changed:** Java ships the combinators as `default` methods on the interface; in JS you'd write tiny helpers.

## 3. `some` / `every` vs `anyMatch` / `allMatch` / `noneMatch`

**JavaScript**
```js
const marks = [72, 45, 90];
console.log(marks.some((m) => m < 50));   // true
console.log(marks.every((m) => m >= 40)); // true
console.log([].every((m) => m > 100));    // true  (empty → vacuously true)
console.log([].some((m) => m > 100));     // false
```

**Java**
```java
List<Integer> marks = List.of(72, 45, 90);
System.out.println(marks.stream().anyMatch(m -> m < 50));    // true
System.out.println(marks.stream().allMatch(m -> m >= 40));   // true
System.out.println(marks.stream().noneMatch(m -> m > 100));  // true
System.out.println(Stream.<Integer>empty().allMatch(m -> m > 100)); // true
System.out.println(Stream.<Integer>empty().anyMatch(m -> m > 100)); // false
```

**What changed:** same rules (including the empty-list surprise); Java adds `noneMatch`, which in JS is `!arr.some(...)`.

## 4. Removing items in place

**JavaScript**
```js
// Arrays have no removeIf — filter makes a new array.
let names = ["Asha", "", "Ravi", ""];
names = names.filter((s) => s !== "");
console.log(names); // [ 'Asha', 'Ravi' ]
```

**Java**
```java
List<String> names = new ArrayList<>(List.of("Asha", "", "Ravi", ""));
boolean changed = names.removeIf(String::isEmpty);   // mutates the list
System.out.println(changed + " " + names); // true [Asha, Ravi]
```

**What changed:** `Collection.removeIf(predicate)` edits the collection itself; JS has no built-in equivalent for arrays.

## 5. Reusable named rules and `BiPredicate`

**JavaScript**
```js
const IS_ADULT = (u) => u.age >= 18;
const HAS_EMAIL = (u) => u.email != null;
const canRegister = (u) => IS_ADULT(u) && HAS_EMAIL(u);
const olderThan = (u, age) => u.age > age;   // two inputs: just two params

const asha = { name: "Asha", age: 22, email: "asha@example.com" };
console.log(canRegister(asha), olderThan(asha, 30)); // true false
```

**Java**
```java
import java.util.function.*;

record User(String name, int age, String email) {}

Predicate<User> IS_ADULT = u -> u.age() >= 18;
Predicate<User> HAS_EMAIL = u -> u.email() != null;
Predicate<User> CAN_REGISTER = IS_ADULT.and(HAS_EMAIL);
BiPredicate<User, Integer> OLDER_THAN = (u, age) -> u.age() > age;

User asha = new User("Asha", 22, "asha@example.com");
System.out.println(CAN_REGISTER.test(asha) + " " + OLDER_THAN.test(asha, 30)); // true false
```

**What changed:** a two-argument check needs its own interface (`BiPredicate`) in Java; there's no "TriPredicate" — you'd declare your own.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Type | plain function | `Predicate<T>` / `BiPredicate<T,U>` / `IntPredicate` |
| Call | `p(x)` | `p.test(x)` |
| Return | truthy/falsy | strict `boolean` |
| Combine | hand-written helpers | `and`, `or`, `negate`, `Predicate.not` |
| Any / all | `some` / `every` | `anyMatch` / `allMatch` / `noneMatch` |
| Remove in place | — (use `filter`) | `removeIf` |
