# Variable Arguments (Varargs) — JavaScript vs Java

> Companion to [05-varargs.md](../../geeksforgeeks-notes/02-methods/05-varargs.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Syntax | rest parameter `...nums` | `int... nums` |
| Inside the function | a real `Array` | an array (`int[]`) |
| No arguments | `[]` | empty array (length 0) |
| Element type | anything, mixed | one declared type |
| Must be last | yes | yes |
| How many | one rest parameter | one varargs parameter |
| Pass an existing array | spread it: `f(...arr)` | pass it directly: `f(arr)` |
| Any function takes extra args? | yes — extra args are just ignored / in `arguments` | no — count and types must match |

## 1. Basic declaration

**JavaScript**
```js
function sum(...nums) {
  let total = 0;
  for (const n of nums) total += n;
  return total;
}
console.log(sum());          // 0
console.log(sum(5));         // 5
console.log(sum(1, 2, 3));   // 6
console.log(Array.isArray((function (...a) { return a; })())); // true
```

**Java**
```java
int sum(int... nums) {
    int total = 0;
    for (int n : nums) total += n;
    return total;
}
System.out.println(sum());          // 0
System.out.println(sum(5));         // 5
System.out.println(sum(1, 2, 3));   // 6
// sum(1, "two");                   // ❌ incompatible types: String cannot be converted to int
```

**What changed:** same shape; Java fixes the element type and the compiler builds the `int[]` for you.

## 2. Fixed parameters first, varargs last

**JavaScript**
```js
function log(level, ...parts) {
  return `[${level}] ${parts.join(" ")}`;
}
console.log(log("INFO", "user", "Asha", "logged in")); // [INFO] user Asha logged in
// function bad(...parts, level) {}  // ❌ SyntaxError: Rest parameter must be last formal parameter
```

**Java**
```java
String log(String level, Object... parts) {
    StringBuilder sb = new StringBuilder("[" + level + "]");
    for (Object p : parts) sb.append(" ").append(p);
    return sb.toString();
}
System.out.println(log("INFO", "user", "Asha", "logged in", 3)); // [INFO] user Asha logged in 3
// String bad(Object... parts, String level) { return ""; }
// ❌ varargs parameter must be the last parameter
```

**What changed:** same rule. `Object...` is Java's way to accept mixed types, which JS gets for free.

## 3. Passing an array you already have

**JavaScript**
```js
function max(...nums) { return Math.max(...nums); }
const marks = [70, 95, 82];
console.log(max(...marks)); // 95 — spread needed
console.log(max(marks));    // NaN — the whole array became ONE argument
```

**Java**
```java
int max(int... nums) {
    int best = Integer.MIN_VALUE;
    for (int n : nums) best = Math.max(best, n);
    return best;
}
int[] marks = {70, 95, 82};
System.out.println(max(marks));          // 95 — array passed as-is, no spread syntax
System.out.println(max(70, 95, 82));     // 95
```

**What changed:** JS needs `...` at the call to spread; Java accepts the array directly as the varargs array.

## 4. Requiring at least one value

**JavaScript**
```js
function smallest(first, ...rest) {
  if (first === undefined) throw new TypeError("need at least one number");
  return Math.min(first, ...rest);
}
console.log(smallest(4, 2, 9)); // 2
try {
  smallest();
} catch (e) {
  console.log(e.message);       // need at least one number — found only at runtime
}
```

**Java**
```java
int smallest(int first, int... rest) {
    int min = first;
    for (int n : rest) min = Math.min(min, n);
    return min;
}
System.out.println(smallest(4, 2, 9)); // 2
// smallest();   // ❌ method smallest cannot be applied to given types — caught by the compiler
```

**What changed:** the `first, ...rest` pattern exists in both, but only Java turns a missing value into a compile error.

## 5. Overloads and ambiguity (Java only)

**JavaScript**
```js
// No overloading in JS — one function decides by inspecting its arguments.
function show(...items) {
  if (items.length === 0) return "nothing";
  return typeof items[0] === "number" ? "numbers" : "strings";
}
console.log(show(), show(1, 2), show("a")); // nothing numbers strings
```

**Java**
```java
String show(int... a)     { return "ints"; }
String show(String... s)  { return "strings"; }
String pair(int a, int b) { return "fixed"; }
String pair(int... a)     { return "varargs"; }

System.out.println(show(1, 2));   // ints
System.out.println(show("a"));    // strings
// show();                        // ❌ reference to show is ambiguous
System.out.println(pair(1, 2));   // fixed — exact match beats varargs
System.out.println(pair(1, 2, 3)); // varargs
```

**What changed:** Java picks an overload at compile time and tries varargs **last**; an empty call that fits two varargs overloads won't compile.

## 6. The varargs array is a real, shared array

**JavaScript**
```js
function zeroFirst(...nums) { nums[0] = 0; return nums; }
const data = [5, 6];
zeroFirst(...data);
console.log(data); // [ 5, 6 ] — spread made a NEW array, caller is safe

function realArgs() { return arguments.length; } // old-style, before rest params
console.log(realArgs(1, 2, 3)); // 3
```

**Java**
```java
void zeroFirst(int... nums) { nums[0] = 0; }
int[] data = {5, 6};
zeroFirst(data);
System.out.println(Arrays.toString(data)); // [0, 6] — the caller's array was changed

zeroFirst(5, 6);  // here the compiler made a fresh array, so nothing outside changes
```

**What changed:** passing an array to Java varargs passes **that** array, so mutations leak back; JS spread always copies into a new array.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Declare | `function f(...xs)` | `void f(int... xs)` |
| Inside | `Array` | typed array |
| Zero args | `[]` | empty array |
| Mixed types | free | `Object...` |
| Pass existing array | `f(...arr)` (copy) | `f(arr)` (same array) |
| At-least-one | runtime check | `f(int first, int... rest)` — compile-time |
| Overload choice | n/a | exact → boxing → varargs; ambiguity is a compile error |
| Legacy | `arguments` object | overloads for 1, 2, 3… params |
