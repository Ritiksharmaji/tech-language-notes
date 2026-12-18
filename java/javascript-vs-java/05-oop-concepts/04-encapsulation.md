# Encapsulation — JavaScript vs Java

> Companion to [04-encapsulation.md](../../geeksforgeeks-notes/05-oop-concepts/04-encapsulation.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Private field | `#balance` (ES2022) — enforced at runtime | `private int balance;` — enforced by the compiler |
| Old convention | `_balance` (just a naming hint) | — |
| Access levels | public, `#private` | `public`, `protected`, package-private, `private` |
| Getter/setter | `get balance()` / `set balance(v)` — used like a property | `getBalance()` / `setBalance(v)` — normal methods |
| Read-only view of a list | return a copy `[...list]` | `List.copyOf(list)` / `Collections.unmodifiableList` |
| Immutable object | `Object.freeze(this)` | `private final` fields, `final class`, `record` |

## 1. Private fields

**JavaScript**
```js
class Account {
  #balance = 0;                    // truly private, even at runtime
  _legacy = 5;                     // "please don't touch" — but anyone can
  deposit(n) { this.#balance += n; }
  get balance() { return this.#balance; }
}
const a = new Account();
a.deposit(100);
console.log(a.balance);            // 100
console.log(a["#balance"]);        // undefined — #balance is not a normal property
a._legacy = 999;                   // allowed: underscore is only a convention
console.log(Object.keys(a));       // [ '_legacy' ]
// a.#balance = 5;                 // ❌ SyntaxError: Private field '#balance' must be declared in an enclosing class
```

**Java**
```java
class Account {
    private int balance = 0;       // checked by javac
    void deposit(int n) { balance += n; }
    int getBalance() { return balance; }
}
Account a = new Account();
a.deposit(100);
System.out.println(a.getBalance()); // 100
// a.balance = 5;                   // ❌ balance has private access in Account
```

**What changed:** `#` is the JS `private`; Java's check is compile-time (reflection can still open it), JS's `#` is enforced by the engine.

## 2. Validate in one place — and throw

**JavaScript**
```js
class Person {
  #age = 0;
  get age() { return this.#age; }
  set age(v) {                         // runs on `p.age = ...`
    if (!Number.isInteger(v) || v < 0) throw new RangeError("bad age: " + v);
    this.#age = v;
  }
}
const p = new Person();
p.age = 30;                            // looks like a field, calls the setter
console.log(p.age);                    // 30
try { p.age = -4; } catch (e) { console.log(e.message); } // bad age: -4
```

**Java**
```java
class Person {
    private int age;
    int getAge() { return age; }
    void setAge(int v) {
        if (v < 0) throw new IllegalArgumentException("bad age: " + v);
        age = v;
    }
}
Person p = new Person();
p.setAge(30);
System.out.println(p.getAge());        // 30
try { p.setAge(-4); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); } // bad age: -4
```

**What changed:** JS accessors hide behind property syntax (`p.age = 30`); Java uses explicit `getAge()`/`setAge()` methods (the JavaBeans convention frameworks rely on).

## 3. Access levels — Java has four, JS has two

JS has no `protected` and no package-private. The closest thing to "package-private" is a module-level value that is simply **not exported**.

**JavaScript**
```js
// imagine this is billing.js — TAX_RATE is not exported, so only this file sees it
const TAX_RATE = 0.18;
function withTax(n) { return Math.round(n * (1 + TAX_RATE)); }

export class Invoice {
  #amount;
  constructor(amount) { this.#amount = amount; }
  total() { return withTax(this.#amount); }
}
console.log(new Invoice(100).total()); // 118

// "protected" doesn't exist: a subclass can't see #amount
class Discounted extends Invoice {
  peek() { return "can't read #amount here"; }
}
console.log(new Discounted(50).peek()); // can't read #amount here
```

**Java**
```java
class Invoice {
    static final double TAX_RATE = 0.18;   // package-private: whole package can see it
    protected int amount;                  // subclasses + same package
    private String id = "INV-1";           // this class only
    public Invoice(int amount) { this.amount = amount; }
    public long total() { return Math.round(amount * (1 + TAX_RATE)); }
}
class Discounted extends Invoice {
    Discounted(int amount) { super(amount); }
    int peek() { return amount; }          // protected → visible
    // String id() { return id; }          // ❌ id has private access in Invoice
}
System.out.println(new Invoice(100).total()); // 118
System.out.println(new Discounted(50).peek()); // 50
```

**What changed:** Java can grant access to subclasses (`protected`) and to the package (no modifier); in JS a field is either public or `#private` to its own class body.

## 4. Defensive copies

**JavaScript**
```js
class Team {
  #members;
  constructor(list) { this.#members = [...list]; }        // copy in
  get members() { return [...this.#members]; }            // copy out
  // or: return Object.freeze([...this.#members]);
}
const src = ["Asha", "Ravi"];
const t = new Team(src);
src.push("Hacker");                // doesn't reach the team
t.members.push("Hacker2");         // changes only the copy
console.log(t.members);            // [ 'Asha', 'Ravi' ]
```

**Java**
```java
class Team {
    private final List<String> members;
    Team(List<String> list) { members = new ArrayList<>(list); } // copy in
    List<String> getMembers() { return List.copyOf(members); }   // unmodifiable copy out
}
List<String> src = new ArrayList<>(List.of("Asha", "Ravi"));
Team t = new Team(src);
src.add("Hacker");
try {
    t.getMembers().add("Hacker2");
} catch (UnsupportedOperationException e) {
    System.out.println("read-only list");   // read-only list
}
System.out.println(t.getMembers());         // [Asha, Ravi]
```

**What changed:** same idea; Java's `List.copyOf` returns a list that **throws** on modification, a JS array copy just quietly diverges.

## 5. Immutability — the strongest encapsulation

**JavaScript**
```js
class Money {
  #paise;
  constructor(paise) {
    this.#paise = paise;
    Object.freeze(this);               // no new public props can be added
  }
  get rupees() { return this.#paise / 100; }
  add(other) { return new Money(this.#paise + other.#paise); } // return a new object
}
const m = new Money(1050).add(new Money(50));
console.log(m.rupees);                 // 11
try { m.extra = 1; } catch (e) { console.log(e.constructor.name); } // TypeError
```

**Java**
```java
record Money(long paise) {             // final fields, no setters, equals/hashCode/toString
    public Money {                     // compact constructor: validate, fields set after
        if (paise < 0) throw new IllegalArgumentException("negative");
    }
    double rupees() { return paise / 100.0; }
    Money add(Money other) { return new Money(paise + other.paise); }
}
Money m = new Money(1050).add(new Money(50));
System.out.println(m.rupees());        // 11.0
System.out.println(m);                 // Money[paise=1100]
```

**What changed:** Java's `record` gives immutability plus validation in a compact constructor; in JS you combine `#private` + `Object.freeze` + methods that return new objects.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Hide data | `#field` | `private` |
| Controlled access | `get`/`set` accessors | `getX()`/`setX()` methods |
| Subclass access | ❌ | `protected` |
| Package/module access | not exporting from the module | no modifier (package-private) |
| Safe getters | return `[...copy]` | `List.copyOf(...)` |
| Immutable | `Object.freeze` + `#private` | `final` fields / `record` |
