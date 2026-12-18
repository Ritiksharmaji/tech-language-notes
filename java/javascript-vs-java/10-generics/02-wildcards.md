# Wildcards — JavaScript vs Java

> Companion to [02-wildcards.md](../../geeksforgeeks-notes/10-generics/02-wildcards.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript has **no wildcards** because it has no generics: any array goes into any function. The problem wildcards solve — "accept a list of *some* number type, safely" — simply isn't checked in JS. The JS examples below show the plain dynamic code with JSDoc comments describing the intended type; those comments do nothing at runtime.

## At a glance

| | JavaScript | Java |
|---|---|---|
| "Any list" parameter | any array | `List<?>` |
| "List of numbers or subtypes" | any array (hope it holds numbers) | `List<? extends Number>` |
| "List I can put Integers into" | any array | `List<? super Integer>` |
| Adding to a read-only view | allowed (no checking) | compile error (only `null`) |
| Wrong element type | found at runtime, if ever | compile error |
| Rule of thumb | — | PECS: Producer `extends`, Consumer `super` |

## 1. The problem: invariance

**JavaScript**
```js
/** @param {number[]} nums */
function sum(nums) { return nums.reduce((a, b) => a + b, 0); }
console.log(sum([1, 2, 3]));         // 6
console.log(sum([1.5, 2.5]));        // 4 — any array works, nothing is checked
```

**Java**
```java
double sumExact(List<Number> nums) {
    double t = 0;
    for (Number n : nums) t += n.doubleValue();
    return t;
}
List<Integer> ints = List.of(1, 2, 3);
// sumExact(ints);   // ❌ incompatible types: List<Integer> cannot be converted to List<Number>
System.out.println(sumExact(List.of(1, 2.5)));   // 3.5 — only a real List<Number> fits
```

**What changed:** JS has no type to mismatch. In Java, `List<Integer>` is not a `List<Number>` (generics are invariant), so a method typed with the exact type rejects it — that's what wildcards fix.

## 2. Upper bound: `? extends T` (read from it)

**JavaScript**
```js
/** @param {Array<number>} nums  — read-only by convention only */
function sum(nums) {
  nums.push("oops");                  // nothing stops a write
  return nums.slice(0, -1).reduce((a, b) => a + b, 0);
}
console.log(sum([1, 2, 3]));          // 6
```

**Java**
```java
double sum(List<? extends Number> nums) {
    double t = 0;
    for (Number n : nums) t += n.doubleValue();   // reading gives Number
    // nums.add(4);   // ❌ incompatible types: int cannot be converted to CAP#1
    return t;
}
System.out.println(sum(List.of(1, 2, 3)));        // 6.0
System.out.println(sum(List.of(1.5, 2.5)));       // 4.0
```

**What changed:** `? extends Number` accepts `List<Integer>`, `List<Double>`... and lets you **read** `Number`s, but blocks adds — the list could really be a `List<Double>`. JS gives no such protection.

## 3. Lower bound: `? super T` (write into it)

**JavaScript**
```js
/** @param {Array<unknown>} out */
function addScores(out) { out.push(90, 75); }
const mixed = ["Asha"];
addScores(mixed);
console.log(mixed);                   // [ 'Asha', 90, 75 ]
```

**Java**
```java
void addScores(List<? super Integer> out) {
    out.add(90);                       // ✅ an Integer fits any list of Integer-or-supertype
    out.add(75);
    Object first = out.get(0);         // reading only gives Object
}
List<Object> mixed = new ArrayList<>(List.of("Asha"));
addScores(mixed);
System.out.println(mixed);             // [Asha, 90, 75]
List<Number> nums = new ArrayList<>();
addScores(nums);
System.out.println(nums);              // [90, 75]
```

**What changed:** `? super Integer` accepts `List<Integer>`, `List<Number>`, `List<Object>` and lets you **add** Integers. Reading gives back only `Object`, because the list might hold anything.

## 4. Unbounded `?` vs `List<Object>`

**JavaScript**
```js
const describe = list => `${list.length} items`;
console.log(describe(["a", "b"]), describe([1, 2, 3])); // 2 items 3 items
```

**Java**
```java
String describe(List<?> list) { return list.size() + " items"; }
String describeObj(List<Object> list) { return list.size() + " items"; }
List<String> names = List.of("a", "b");
System.out.println(describe(names) + " " + describe(List.of(1, 2, 3))); // 2 items 3 items
// describeObj(names);   // ❌ incompatible types: List<String> cannot be converted to List<Object>
```

**What changed:** in Java, "any list" is `List<?>`, not `List<Object>` (which only takes exactly `List<Object>`). In JS every function is already "any list".

## 5. PECS in practice: copy

**JavaScript**
```js
function copy(dest, src) { src.forEach((x, i) => { dest[i] = x; }); }
const dest = [0, 0, 0];
copy(dest, [7, 8]);
console.log(dest);                      // [ 7, 8, 0 ]
```

**Java**
```java
<T> void copy(List<? super T> dest, List<? extends T> src) {   // src produces, dest consumes
    for (int i = 0; i < src.size(); i++) dest.set(i, src.get(i));
}
List<Number> dest = new ArrayList<>(List.of(0, 0, 0));
List<Integer> src = List.of(7, 8);
copy(dest, src);
System.out.println(dest);               // [7, 8, 0]
```

**What changed:** Java spells out which list is read (`extends`) and which is written (`super`) — the PECS rule, the same shape as `Collections.copy`. JS just trusts you.

## 6. Wildcard capture

**JavaScript**
```js
const swap = (list, i, j) => { [list[i], list[j]] = [list[j], list[i]]; };
const names = ["Asha", "Ravi"];
swap(names, 0, 1);
console.log(names);                     // [ 'Ravi', 'Asha' ]
```

**Java**
```java
void swap(List<?> list, int i, int j) {
    // list.set(i, list.get(j));   // ❌ incompatible types: Object cannot be converted to CAP#1
    swapHelper(list, i, j);        // let a generic method "capture" the unknown type
}
<T> void swapHelper(List<T> list, int i, int j) {
    T tmp = list.get(i);
    list.set(i, list.get(j));
    list.set(j, tmp);
}
List<String> names = new ArrayList<>(List.of("Asha", "Ravi"));
swap(names, 0, 1);
System.out.println(names);              // [Ravi, Asha]
```

**What changed:** with `List<?>` Java can't even put back an element it just read; a private helper with a named `T` gives the unknown type a name. JS never needs this dance.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Any list | any array | `List<?>` |
| Read-only number list | convention / JSDoc | `List<? extends Number>` |
| Writable Integer sink | convention / JSDoc | `List<? super Integer>` |
| Add to `? extends` | n/a | ❌ only `null` |
| Read from `? super` | n/a | `Object` |
| Rule | — | PECS |
| Naming the unknown type | not needed | helper `<T>` method (capture) |
