# How Objects Are Stored in Memory — JavaScript vs Java

> Companion to [02-objects-in-memory.md](../../geeksforgeeks-notes/09-memory-allocation/02-objects-in-memory.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

The mental model is almost the same: objects live on the heap, variables hold **references** to them. The differences are in the details — Java has a fixed class layout and real primitive types, V8 builds hidden layouts ("shapes" / "maps") on the fly.

| | JavaScript (V8) | Java (HotSpot) |
|---|---|---|
| Objects and arrays | on the heap | on the heap |
| Variable of object type holds | a reference | a reference |
| Primitives | `number`, `string`, `boolean`, `bigint`, … — copied by value | `int`, `double`, `boolean`, … — copied by value |
| Wrapper objects | `new Number(5)` exists but is never used | `Integer`, `Double`, … — autoboxing is common |
| Object layout | hidden class ("map") built from property order; can change at runtime | fixed by the class: header (12–16 B) + fields + padding |
| Measure an object's size | no `sizeof`; heap snapshots in DevTools | no `sizeof`; JOL library, heap dumps |
| Identity comparison | `===` on objects | `==` on references |
| Content comparison | write it yourself (or compare JSON) | `equals()` (if overridden) |
| Passing to a function | the reference is copied ("call by sharing") | the reference is copied (always pass-by-value) |

## 1. A variable holds a reference, not the object

**JavaScript**
```js
const asha = { name: "Asha", age: 20 };   // object on the heap, `asha` holds a reference
const alias = asha;                         // copies the reference, not the object
alias.age = 21;
console.log(asha.age);        // 21 — both names point at the same object
console.log(asha === alias);  // true
```

**Java**
```java
class Student {
    String name; int age;
    Student(String name, int age) { this.name = name; this.age = age; }
}

Student asha = new Student("Asha", 20);   // 1) allocate on heap 2) run constructor 3) store reference
Student alias = asha;                       // copies the reference
alias.age = 21;
System.out.println(asha.age);        // 21
System.out.println(asha == alias);   // true
```

**What changed:** nothing — same model. Java just needs a class (and a constructor) before it can create the object.

## 2. Primitives vs objects (and boxing)

**JavaScript**
```js
let a = 5;
let b = a;          // primitive copied
b++;
console.log(a, b);  // 5 6

// Wrapper objects exist but are a trap — nobody uses them:
const boxed = new Number(5);
console.log(typeof boxed, boxed == 5, boxed === 5); // object true false
```

**Java**
```java
int a = 5;
int b = a;          // primitive copied into b's slot
b++;
System.out.println(a + " " + b);   // 5 6

Integer x = 1000, y = 1000;        // autoboxing → two Integer objects on the heap
System.out.println(x == y);        // false — compares references
System.out.println(x.equals(y));   // true  — compares values
Integer s = 100, t = 100;          // -128..127 are cached
System.out.println(s == t);        // true — same cached object
```

**What changed:** in JS you never meet boxed numbers in practice. Java boxes automatically whenever a primitive goes into a collection (`List<Integer>`), which costs ~16 bytes per value and makes `==` on wrappers a classic bug.

## 3. Identity vs content equality

**JavaScript**
```js
const p1 = { x: 1, y: 2 };
const p2 = { x: 1, y: 2 };
console.log(p1 === p2);                                  // false — two objects
console.log(JSON.stringify(p1) === JSON.stringify(p2)); // true — quick content check

const s1 = "Ravi";
const s2 = ["R", "a", "v", "i"].join("");
console.log(s1 === s2);  // true — strings compare by value in JS
```

**Java**
```java
record Point(int x, int y) {}             // records get equals/hashCode for free

Point p1 = new Point(1, 2);
Point p2 = new Point(1, 2);
System.out.println(p1 == p2);             // false — two objects
System.out.println(p1.equals(p2));        // true

String s1 = "Ravi";
String s2 = new StringBuilder("Ra").append("vi").toString();
System.out.println(s1 == s2);             // false — strings are objects, different references
System.out.println(s1.equals(s2));        // true
```

**What changed:** JS strings are primitives, so `===` compares text. Java strings are heap objects — `==` compares addresses and you must use `equals()`.

## 4. Passing objects to functions

**JavaScript**
```js
function rename(student) {
  student.name = "Meera";        // mutates the shared object — caller sees it
  student = { name: "Zoya" };    // rebinds the local copy only
}

const st = { name: "Asha" };
rename(st);
console.log(st.name); // Meera
```

**Java**
```java
class Student { String name; Student(String n) { name = n; } }

void rename(Student student) {
    student.name = "Meera";            // mutates the shared object
    student = new Student("Zoya");     // only changes the local copy of the reference
}

Student st = new Student("Asha");
rename(st);
System.out.println(st.name);   // Meera
```

**What changed:** identical behaviour. Java people say "pass-by-value of the reference", JS people say "call by sharing" — same thing.

## 5. How big is an object?

**JavaScript**
```js
// No sizeof in JS. You can only watch the whole heap grow (values vary per run):
const before = process.memoryUsage().heapUsed;
const people = [];
for (let i = 0; i < 100_000; i++) people.push({ id: i, active: true });
const after = process.memoryUsage().heapUsed;

console.log(people.length);   // 100000
console.log(after > before);  // true
// Rough bytes per object (varies, often ~30–60 on 64-bit V8):
// console.log(Math.round((after - before) / people.length));

// Objects created with the same property order share one hidden class ("map"),
// which keeps them small and fast. Adding properties in a different order
// creates different maps — invisible from plain JS, visible in DevTools heap snapshots.
```

**Java**
```java
// No sizeof in Java either. HotSpot layout (64-bit, compressed oops), not visible from code:
//   new Object()            → 12 B header + 4 B padding = 16 B
//   new Integer(5)          → 12 B header + 4 B int     = 16 B
//   Person{int id; boolean active} → 12 + 4 + 1 = 17 → padded to 24 B
// The JOL library prints real layouts: ClassLayout.parseClass(Person.class).toPrintable()
record Person(int id, boolean active) {}

Runtime rt = Runtime.getRuntime();
long before = rt.totalMemory() - rt.freeMemory();
List<Person> people = new ArrayList<>();
for (int i = 0; i < 100_000; i++) people.add(new Person(i, true));
long after = rt.totalMemory() - rt.freeMemory();

System.out.println(people.size());   // 100000
System.out.println(after != before); // true (a GC in between can even make it smaller — values vary)
```

**What changed:** Java's layout is fixed per class (header + fields + padding, all known after class loading). V8's layout depends on how the object was built at runtime. Neither language lets you ask "how many bytes is this object?" directly.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Object location | heap | heap |
| Variable holds | reference | reference |
| Copy a primitive | value copied | value copied |
| Wrappers | exist, avoided | `Integer` etc., autoboxed |
| `===` / `==` on objects | identity | identity |
| Content equality | manual / JSON | `equals()` (records: free) |
| Strings | primitives, compare with `===` | objects, compare with `equals()` |
| Passing objects | reference copied | reference copied |
| Layout | hidden classes, dynamic | header + fields + padding, fixed |
| Size tooling | DevTools heap snapshot | JOL, heap dump + MAT |
