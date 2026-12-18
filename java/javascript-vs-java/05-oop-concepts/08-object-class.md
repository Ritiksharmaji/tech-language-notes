# Object Class — JavaScript vs Java

> Companion to [08-object-class.md](../../geeksforgeeks-notes/05-oop-concepts/08-object-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Root of everything | `Object.prototype` (end of the prototype chain) | `java.lang.Object` (every class, every array) |
| Text form | `toString()` → `"[object Object]"` by default | `toString()` → `ClassName@hexHash` by default |
| Equality hook | ❌ none — `===` is identity, can't be customised | `equals(Object)` — overridable |
| Hash hook for `Set`/`Map` | ❌ none — keys compared by identity | `hashCode()` — must match `equals` |
| Runtime class | `obj.constructor.name` | `obj.getClass()` (final) |
| Copy | spread `{...o}` / `structuredClone(o)` | `clone()` + `Cloneable` (shallow), or copy constructor |
| Auto-generated equals/hash/text | ❌ | `record` |

## 1. One root for every object

**JavaScript**
```js
class Book { constructor(title) { this.title = title; } }
const b = new Book("Dune");

console.log(b instanceof Object);                               // true
console.log(Object.getPrototypeOf(Book.prototype) === Object.prototype); // true
console.log([1, 2] instanceof Object);                          // true
console.log(typeof 42, 42 instanceof Object);                   // number false — primitives aren't objects
```

**Java**
```java
class Book { String title; Book(String t) { title = t; } }   // implicitly "extends Object"
Book b = new Book("Dune");

System.out.println(b instanceof Object);                      // true
System.out.println(Book.class.getSuperclass().getName());     // java.lang.Object
Object o = new int[3];                                        // arrays are Objects too
System.out.println(o instanceof Object);                      // true
Object n = 42;                                                // int is boxed to Integer first
System.out.println(n.getClass().getSimpleName());             // Integer
```

**What changed:** same idea — one root type. Java primitives aren't objects either, but they get auto-boxed (`Integer`) whenever an `Object` is expected.

## 2. `toString()` — the text form of an object

**JavaScript**
```js
class Book {
  constructor(title, price) { this.title = title; this.price = price; }
}
class Pen {
  constructor(color) { this.color = color; }
  toString() { return `Pen(${this.color})`; }
}
console.log(`${new Book("Dune", 450)}`); // [object Object]
console.log(`${new Pen("blue")}`);       // Pen(blue)
console.log("I have a " + new Pen("red")); // I have a Pen(red)
```

**Java**
```java
public class Main {
    static class Book {
        String title; int price;
        Book(String t, int p) { title = t; price = p; }
    }
    static class Pen {
        String color;
        Pen(String c) { color = c; }
        @Override public String toString() { return "Pen(" + color + ")"; }
    }

    public static void main(String[] args) {
        String raw = new Book("Dune", 450).toString();
        System.out.println(raw.contains("Book@"));      // true — e.g. Main$Book@1b6d3586, hash differs per run
        System.out.println(new Pen("blue"));            // Pen(blue) — println calls toString()
        System.out.println("I have a " + new Pen("red")); // I have a Pen(red)
    }
}
```

**What changed:** both languages call `toString()` when an object meets a string. Java's default includes the class name and an identity hash, which is slightly more useful than JS's `[object Object]` — but you still override it.

## 3. `equals` — JS has no equality hook

**JavaScript**
```js
class Book { constructor(isbn) { this.isbn = isbn; } }
const a = new Book("111");
const b = new Book("111");

console.log(a === b); // false — identity only, can't be overridden
console.log(a == b);  // false — same for objects

// the closest thing: write and call your own method
Book.prototype.equals = function (o) { return o instanceof Book && o.isbn === this.isbn; };
console.log(a.equals(b)); // true — but no built-in (Set, includes...) uses it
console.log([a].includes(b)); // false
```

**Java**
```java
class Book {
    final String isbn;
    Book(String isbn) { this.isbn = isbn; }
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Book other)) return false;   // also handles null
        return isbn.equals(other.isbn);
    }
    @Override public int hashCode() { return Objects.hash(isbn); }
}
Book a = new Book("111");
Book b = new Book("111");

System.out.println(a == b);                    // false — still identity
System.out.println(a.equals(b));               // true
System.out.println(List.of(a).contains(b));    // true — collections call equals
System.out.println(a.equals(null));            // false
```

**What changed:** Java separates *identity* (`==`) from *logical equality* (`equals`), and the whole library (`contains`, `indexOf`, `HashMap`…) uses `equals`. JS only has identity for objects.

## 4. `hashCode` — what `HashSet`/`HashMap` rely on

**JavaScript**
```js
class Point { constructor(x, y) { this.x = x; this.y = y; } }
const set = new Set([new Point(1, 2)]);
console.log(set.has(new Point(1, 2))); // false — Set compares objects by identity

// closest JS workaround: use a string key
const keys = new Set(["1,2"]);
const p = new Point(1, 2);
console.log(keys.has(`${p.x},${p.y}`)); // true
```

**Java**
```java
class Bad  { int x, y; Bad(int x, int y)  { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) { return o instanceof Bad b && b.x == x && b.y == y; } }   // no hashCode!
class Good { int x, y; Good(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) { return o instanceof Good g && g.x == x && g.y == y; }
    @Override public int hashCode() { return Objects.hash(x, y); } }

Set<Bad> bad = new HashSet<>(Set.of(new Bad(1, 2)));
Set<Good> good = new HashSet<>(Set.of(new Good(1, 2)));
System.out.println(bad.contains(new Bad(1, 2)));    // false — equal objects, different hash buckets
System.out.println(good.contains(new Good(1, 2)));  // true
```

**What changed:** Java hash collections look up the **bucket by `hashCode`**, then compare with `equals`. Override `equals` without `hashCode` and objects "disappear". JS has nothing to override, so you build a key yourself.

## 5. `getClass()` — the runtime type

**JavaScript**
```js
class Animal {}
class Dog extends Animal {}
const pet = new Dog();
console.log(pet.constructor.name);                     // Dog
console.log(pet.constructor === Dog);                  // true
console.log(Object.getPrototypeOf(pet) === Animal.prototype); // false
```

**Java**
```java
class Animal {}
class Dog extends Animal {}
Animal pet = new Dog();                                    // static type Animal
System.out.println(pet.getClass().getSimpleName());        // Dog — runtime type
System.out.println(pet.getClass() == Dog.class);           // true
System.out.println(pet.getClass() == Animal.class);        // false
System.out.println(pet instanceof Animal);                 // true — instanceof accepts subclasses
```

**What changed:** `getClass()` is exact (like comparing `constructor`), `instanceof` accepts subclasses in both languages. `getClass()` is `final` — you can't fake it.

## 6. Copying — `clone()` vs spread / `structuredClone`

**JavaScript**
```js
const original = { name: "Asha", marks: [80, 90] };
const shallow = { ...original };
const deep = structuredClone(original);

original.marks.push(70);
console.log(shallow.marks); // [ 80, 90, 70 ] — shared array
console.log(deep.marks);    // [ 80, 90 ]
```

**Java**
```java
class Student implements Cloneable {
    String name; int[] marks;
    Student(String n, int[] m) { name = n; marks = m; }
    @Override public Student clone() {
        try { return (Student) super.clone(); }               // shallow field-by-field copy
        catch (CloneNotSupportedException e) { throw new AssertionError(e); }
    }
}
class NoTag {
    Object tryClone() throws CloneNotSupportedException { return super.clone(); }
}

Student s = new Student("Asha", new int[]{80, 90});
Student copy = s.clone();
s.marks[0] = 10;
System.out.println(copy.marks[0]);                 // 10 — array is shared (shallow)
System.out.println(copy != s);                     // true — but it is a new object

try { new NoTag().tryClone(); }
catch (CloneNotSupportedException e) { System.out.println("CloneNotSupportedException"); } // CloneNotSupportedException
```

**What changed:** Java's built-in copy is opt-in (the `Cloneable` marker), shallow, and awkward (`protected`, checked exception). Most Java code prefers a copy constructor; there's no standard `structuredClone`-style deep copy.

## 7. Records — equals/hashCode/toString for free

**JavaScript**
```js
// no built-in equivalent; the closest is a frozen plain object
const p = Object.freeze({ x: 1, y: 2 });
const q = Object.freeze({ x: 1, y: 2 });
console.log(p === q);                               // false
console.log(JSON.stringify(p) === JSON.stringify(q)); // true — a common (fragile) workaround
console.log(p);                                     // { x: 1, y: 2 }
```

**Java**
```java
record Point(int x, int y) { }
Point p = new Point(1, 2);
Point q = new Point(1, 2);
System.out.println(p.equals(q));                    // true
System.out.println(p.hashCode() == q.hashCode());   // true
System.out.println(p);                              // Point[x=1, y=2]
System.out.println(new HashSet<>(List.of(p, q)).size()); // 1
```

**What changed:** a `record` writes the three `Object` overrides from its components — the "value object" JS doesn't have.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Root type | `Object.prototype` | `java.lang.Object` |
| Default text | `[object Object]` | `ClassName@hash` |
| Custom text | override `toString()` | override `toString()` |
| Logical equality | none built in (`===` = identity) | `equals(Object)`, used by all collections |
| Hashing | none — Set/Map use identity | `hashCode()`, must agree with `equals` |
| Runtime class | `constructor` | `getClass()` (final) |
| Copy | `{...o}`, `structuredClone` | `clone()` (shallow, needs `Cloneable`) or copy constructor |
| Value objects | frozen object + JSON tricks | `record` |
| Thread wait/notify, finalize | n/a | on `Object`; prefer `java.util.concurrent` / try-with-resources |
