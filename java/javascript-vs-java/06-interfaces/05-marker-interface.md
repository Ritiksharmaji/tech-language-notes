# Marker Interface — JavaScript vs Java

> Companion to [05-marker-interface.md](../../geeksforgeeks-notes/06-interfaces/05-marker-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Empty "tag" type | ❌ — closest: a `Symbol` brand or a flag property | ✅ `interface Auditable { }` |
| Check the tag | `obj[TAG] === true` / `TAG in obj` | `obj instanceof Auditable` |
| Inherited by subclasses | ✅ (via the prototype) | ✅ always |
| Copy permission | none needed (`structuredClone`, spread) | `Cloneable` |
| Turn an object into bytes/text | `JSON.stringify` — any plain data | `Serializable` required by `ObjectOutputStream` |
| Skip a field | `toJSON()` / replacer | `transient` |
| Metadata with data | static properties (decorators not yet standard in Node) | annotations `@Table(name = "x")` |

## 1. A tag with no methods

**JavaScript**
```js
const Auditable = Symbol("Auditable");          // a unique key acts as the tag

class Invoice { get [Auditable]() { return true; } }
class Note {}

function save(obj) {
  return obj[Auditable] ? "saved + audit log" : "saved";
}
console.log(save(new Invoice())); // saved + audit log
console.log(save(new Note()));    // saved
```

**Java**
```java
interface Auditable { }                         // empty — a pure tag

class Invoice implements Auditable { }
class Note { }
class GstInvoice extends Invoice { }            // subclasses inherit the tag

String save(Object obj) {
    return obj instanceof Auditable ? "saved + audit log" : "saved";
}
System.out.println(save(new Invoice()));        // saved + audit log
System.out.println(save(new Note()));           // saved
System.out.println(save(new GstInvoice()));     // saved + audit log
```

**What changed:** the tag itself does nothing in either language — the code that **checks** it decides behaviour. Java's tag is a real type the compiler knows about.

## 2. `Cloneable` — permission to copy

**JavaScript**
```js
class Point { constructor(x, y) { this.x = x; this.y = y; } }
const p = new Point(1, 2);

const copy = Object.assign(Object.create(Point.prototype), p); // copy keeping the class
console.log(copy instanceof Point, copy.x, copy !== p);        // true 1 true

const sc = structuredClone(p);              // works, but drops the class
console.log(sc instanceof Point, sc.x);     // false 1
```

**Java**
```java
class Point implements Cloneable {                       // the tag that unlocks Object.clone()
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public Point clone() throws CloneNotSupportedException { return (Point) super.clone(); }
}
class Line {                                              // no tag
    @Override public Line clone() throws CloneNotSupportedException { return (Line) super.clone(); }
}

Point copy = new Point(1, 2).clone();
System.out.println(copy.x + " " + (copy instanceof Point));  // 1 true
try {
    new Line().clone();
} catch (CloneNotSupportedException e) {
    System.out.println("CloneNotSupportedException");        // CloneNotSupportedException
}
```

**What changed:** JS lets you copy anything. In Java, `Object.clone()` checks `instanceof Cloneable` and throws if the tag is missing.

## 3. `Serializable` — permission to become bytes

**JavaScript**
```js
class User {
  constructor(name, password) { this.name = name; this.password = password; }
  toJSON() { return { name: this.name }; }      // leave the password out
}
const text = JSON.stringify(new User("Asha", "secret"));
console.log(text);                              // {"name":"Asha"}
console.log(JSON.parse(text).password);         // undefined

const withFn = JSON.stringify({ a: 1, f() {} }); // functions are silently dropped
console.log(withFn);                            // {"a":1}
```

**Java**
```java
class User implements Serializable {
    private static final long serialVersionUID = 1L;
    String name;
    transient String password;                   // skipped — comes back as null
    User(String n, String p) { name = n; password = p; }
}
class Plain { String name = "Ravi"; }            // no tag

byte[] toBytes(Object o) throws IOException {
    var bytes = new ByteArrayOutputStream();
    try (var out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
    return bytes.toByteArray();
}
Object fromBytes(byte[] b) throws Exception {
    try (var in = new ObjectInputStream(new ByteArrayInputStream(b))) { return in.readObject(); }
}

User back = (User) fromBytes(toBytes(new User("Asha", "secret")));
System.out.println(back.name + " " + back.password);   // Asha null

try {
    toBytes(new Plain());
} catch (NotSerializableException e) {
    System.out.println("NotSerializableException");    // NotSerializableException
}
```

**What changed:** `JSON.stringify` serialises any plain data and never asks permission. Java's binary serialization refuses (at **run time**) any object whose class isn't tagged `Serializable`; `transient` plays the role of a `toJSON` that omits a field.

## 4. `RandomAccess` — a tag that picks an algorithm

**JavaScript**
```js
// JS arrays are always indexable; there's no tag to pick a strategy.
// The nearest idea: check a capability before choosing how to loop.
function middle(collection) {
  if (Array.isArray(collection)) return collection[Math.floor(collection.length / 2)];
  const items = [...collection];                // fall back to iterating
  return items[Math.floor(items.length / 2)];
}
console.log(middle([1, 2, 3]));          // 2
console.log(middle(new Set([4, 5, 6]))); // 5
```

**Java**
```java
<T> String strategy(List<T> list) {
    return list instanceof RandomAccess ? "index loop" : "iterator";
}
System.out.println(strategy(new ArrayList<>(List.of(1, 2, 3))));   // index loop
System.out.println(strategy(new LinkedList<>(List.of(1, 2, 3))));  // iterator
```

**What changed:** `RandomAccess` has no methods — library code like `Collections.binarySearch` just checks it to decide between `get(i)` and an iterator.

## 5. Marker interface vs annotation

**JavaScript**
```js
// Decorators are not yet standard in Node, so metadata is usually a static property.
class Customer { static table = "customers"; }
class Draft {}

for (const C of [Customer, Draft]) {
  console.log(C.name, "→", C.table ?? "not stored"); // Customer → customers   then   Draft → not stored
}
```

**Java**
```java
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    @interface Table { String name(); }                 // an annotation can carry data

    interface Storable { }                              // a marker can be used as a TYPE

    @Table(name = "customers")
    static class Customer implements Storable { }
    static class Draft { }

    static String tableOf(Class<?> c) {
        Table t = c.getAnnotation(Table.class);         // checked by reflection
        return t == null ? "not stored" : t.name();
    }
    static void save(Storable s) { System.out.println("saving " + s.getClass().getSimpleName()); }

    public static void main(String[] args) {
        System.out.println(tableOf(Customer.class));    // customers
        System.out.println(tableOf(Draft.class));       // not stored
        save(new Customer());                           // saving Customer
        // save(new Draft());   ❌ incompatible types: Draft cannot be converted to Storable
    }
}
```

**What changed:** use a **marker interface** when you want the compiler to enforce the tag (`save(Storable s)`); use an **annotation** when the tag needs data or goes on methods/fields. JS has neither, so it relies on properties checked at run time.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Tag a class | `Symbol` / flag property | empty interface |
| Check the tag | property lookup | `instanceof` |
| Compile-time enforcement | ❌ | ✅ when used as a parameter type |
| Copy permission | not needed | `Cloneable` (else `CloneNotSupportedException`) |
| Serialization permission | not needed for JSON | `Serializable` (else `NotSerializableException`) |
| Skip a field | `toJSON` / replacer | `transient` |
| Pick an algorithm | check capability (`Array.isArray`) | `RandomAccess` |
| Metadata with values | static properties | annotations (`@Retention(RUNTIME)` + reflection) |
