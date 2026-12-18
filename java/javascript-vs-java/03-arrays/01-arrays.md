# Arrays — JavaScript vs Java

> Companion to [01-arrays.md](../../geeksforgeeks-notes/03-arrays/01-arrays.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Size | grows and shrinks (`push`, `pop`, `splice`) | **fixed** at creation |
| Element types | anything, mixed | one declared type (`int[]`, `String[]`) |
| Create | `[1, 2]`, `new Array(3)`, `Array.from` | `{1, 2}`, `new int[3]`, `new int[]{1, 2}` |
| Empty slots | holes / `undefined` | default values: `0`, `false`, `null`… |
| Length | `arr.length` (writable!) | `arr.length` (read-only field) |
| Out of range read | `undefined` | `ArrayIndexOutOfBoundsException` |
| Print | `console.log(arr)` shows contents | `println(arr)` shows `[I@1b6d…`; use `Arrays.toString` |
| Closest JS match for a Java `int[]` | `Int32Array` (typed array: fixed size, one type, zero-filled) | — |

## 1. Creating arrays

**JavaScript**
```js
const marks = [70, 85, 90];         // literal
const empty = new Array(3);          // 3 empty slots (holes)
const zeros = new Array(3).fill(0);  // [0, 0, 0]
const mixed = [1, "two", true];      // mixed types allowed

console.log(marks, empty, zeros, mixed);
// [ 70, 85, 90 ] [ <3 empty items> ] [ 0, 0, 0 ] [ 1, 'two', true ]
```

**Java**
```java
int[] marks = {70, 85, 90};          // initializer (only in a declaration)
int[] zeros = new int[3];            // size fixed, filled with 0
int[] more;
more = new int[]{1, 2, 3};           // anonymous array — works anywhere
// int[] bad = new int[3]{1, 2, 3};  // ❌ array creation with both dimension expression and initialization is illegal
// Object[] mixed = {1, "two", true}; // only possible via Object[] — elements become boxed objects

System.out.println(Arrays.toString(marks)); // [70, 85, 90]
System.out.println(Arrays.toString(zeros)); // [0, 0, 0]
System.out.println(Arrays.toString(more));  // [1, 2, 3]
```

**What changed:** Java arrays have one element type and a size you choose up front.

## 2. Default values instead of holes

**JavaScript**
```js
const a = new Array(2);
console.log(a[0]);                  // undefined
const t = new Int32Array(2);        // typed array — closest to a Java int[]
console.log(t[0]);                  // 0
const flags = new Array(2).fill(false);
console.log(flags);                 // [ false, false ]
```

**Java**
```java
int[] ints = new int[2];
double[] ds = new double[2];
boolean[] flags = new boolean[2];
String[] names = new String[2];
char[] cs = new char[2];

System.out.println(ints[0] + " " + ds[0] + " " + flags[0] + " " + names[0]); // 0 0.0 false null
System.out.println((int) cs[0]);    // 0 — '\u0000', the null character
```

**What changed:** every Java slot gets a type-appropriate default; JS leaves holes that read as `undefined`.

## 3. Fixed size and bounds checking

**JavaScript**
```js
const nums = [1, 2, 3];
nums.push(4);                      // grows
console.log(nums.length);          // 4
console.log(nums[10]);             // undefined — no error
nums[6] = 7;                       // creates holes at 4 and 5
console.log(nums);                 // [ 1, 2, 3, 4, <2 empty items>, 7 ]
nums.length = 2;                   // truncates
console.log(nums);                 // [ 1, 2 ]
```

**Java**
```java
int[] nums = {1, 2, 3};
// nums.push(4);                   // ❌ cannot find symbol — arrays have no push
// nums.length = 2;                // ❌ cannot assign a value to final variable length
try {
    System.out.println(nums[10]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println(e.getMessage()); // Index 10 out of bounds for length 3
}
int[] bigger = Arrays.copyOf(nums, 5);   // "grow" = make a new array
System.out.println(Arrays.toString(bigger)); // [1, 2, 3, 0, 0]

List<Integer> list = new ArrayList<>(List.of(1, 2, 3)); // growable like a JS array
list.add(4);
System.out.println(list); // [1, 2, 3, 4]
```

**What changed:** a JS array behaves more like Java's `ArrayList`; a Java array is a fixed block that throws on bad indices.

## 4. Looping

**JavaScript**
```js
const marks = [70, 85, 90];
for (let i = 0; i < marks.length; i++) marks[i] += 5;  // index loop — can modify
for (const m of marks) console.log(m);                 // 75 80 95 (one per line)
marks.forEach((m, i) => console.log(i, m));            // 0 75 / 1 80 / 2 95
```

**Java**
```java
int[] marks = {70, 85, 90};
for (int i = 0; i < marks.length; i++) marks[i] += 5;  // index loop — can modify
for (int m : marks) System.out.println(m);             // 75 80 95 (one per line)
for (int m : marks) m = 0;                             // changes only the loop variable
System.out.println(Arrays.toString(marks));            // [75, 80, 95]
```

**What changed:** `for…of` becomes for-each (`for (int m : marks)`); there's no built-in `forEach` on arrays (use `Arrays.stream(marks).forEach(...)`).

## 5. References, copying and comparing

**JavaScript**
```js
const a = [1, 2, 3];
const b = a;                 // same array
b[0] = 99;
console.log(a[0]);           // 99
const c = [...a];            // real (shallow) copy
c[0] = 1;
console.log(a[0], c[0]);     // 99 1
console.log([1, 2] === [1, 2]);                              // false — compares references
console.log(JSON.stringify([1, 2]) === JSON.stringify([1, 2])); // true — a quick content check
```

**Java**
```java
int[] a = {1, 2, 3};
int[] b = a;                  // same array
b[0] = 99;
System.out.println(a[0]);     // 99
int[] c = a.clone();          // real copy (also Arrays.copyOf, System.arraycopy)
c[0] = 1;
System.out.println(a[0] + " " + c[0]);                     // 99 1
int[] x = {1, 2}, y = {1, 2};
System.out.println(x == y);                // false
System.out.println(x.equals(y));           // false — same as ==
System.out.println(Arrays.equals(x, y));   // true
System.out.println(x);                     // prints like [I@<hash> — use Arrays.toString
```

**What changed:** the reference semantics are identical; Java gives `clone()` / `Arrays.copyOf` / `Arrays.equals` where JS uses spread / `slice` / a manual compare.

## 6. Arrays of objects start empty

**JavaScript**
```js
class Student { constructor(name) { this.name = name; } }
const group = new Array(2);
try {
  console.log(group[0].name);
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
const filled = Array.from({ length: 2 }, (_, i) => new Student("S" + i));
console.log(filled.map(s => s.name)); // [ 'S0', 'S1' ]
```

**Java**
```java
class Student { String name; Student(String n) { name = n; } }
Student[] group = new Student[2];        // 2 null slots, no Student objects yet
try {
    System.out.println(group[0].name);
} catch (NullPointerException e) {
    System.out.println("NullPointerException");  // NullPointerException
}
for (int i = 0; i < group.length; i++) group[i] = new Student("S" + i);
System.out.println(group[0].name + " " + group[1].name); // S0 S1
```

**What changed:** same trap — creating the array doesn't create the objects. Java gives `null` + `NullPointerException`, JS `undefined` + `TypeError`.

## 7. Java-only: covariance hole

**JavaScript**
```js
// JS arrays have no element type, so there is nothing to violate:
const names = ["Asha"];
names[1] = 42;
console.log(names); // [ 'Asha', 42 ]
```

**Java**
```java
Object[] objs = new String[2];   // compiles: String[] "is an" Object[]
objs[0] = "Asha";
try {
    objs[1] = 42;                // compiles, but the real array is String[]
} catch (ArrayStoreException e) {
    System.out.println("ArrayStoreException: " + e.getMessage()); // ArrayStoreException: java.lang.Integer
}
```

**What changed:** Java arrays remember their element type at runtime and check every store.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Size | dynamic | fixed — use `ArrayList` to grow |
| Types | mixed | one type |
| Unset slot | hole → `undefined` | `0` / `0.0` / `false` / `'\u0000'` / `null` |
| Bad index | `undefined` | `ArrayIndexOutOfBoundsException` |
| Loop | `for…of`, `forEach` | for-each, index `for`, streams |
| Copy | `[...a]`, `slice()` | `clone()`, `Arrays.copyOf`, `System.arraycopy` |
| Compare contents | manual / JSON | `Arrays.equals` |
| Print | `console.log(a)` | `Arrays.toString(a)` |
