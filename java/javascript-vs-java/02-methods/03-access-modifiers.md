# Access Modifiers — JavaScript vs Java

> Companion to [03-access-modifiers.md](../../geeksforgeeks-notes/02-methods/03-access-modifiers.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Levels | 2: public (default) and `#private` | 4: `private`, package-private (no keyword), `protected`, `public` |
| Default when you write nothing | **public** | **package-private** |
| Private syntax | `#name` (part of the name) | `private` keyword |
| Checked when | `#x` outside class → SyntaxError at parse time | compile time |
| "Protected" | no keyword — `_name` naming convention only | `protected` (package + subclasses) |
| Package / file level | module `export` decides what other files see | packages + `public` classes (+ modules in Java 9+) |

## 1. Private fields with public methods (encapsulation)

**JavaScript**
```js
class BankAccount {
  #balance = 0;                       // truly private (ES2022)
  deposit(amount) {
    if (amount <= 0) throw new Error("amount must be positive");
    this.#balance += amount;
  }
  get balance() { return this.#balance; }
}

const acc = new BankAccount();
acc.deposit(500);
console.log(acc.balance);   // 500
// acc.#balance = 1e9;      // ❌ SyntaxError: Private field '#balance' must be declared in an enclosing class
console.log(acc["#balance"]); // undefined — "#balance" is not a normal property name
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount();
        acc.deposit(500);
        System.out.println(acc.getBalance()); // 500.0
        // acc.balance = 1e9;
        // ❌ balance has private access in BankAccount
    }
}

class BankAccount {
    private double balance;                 // only code inside BankAccount sees it
    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
    }
    public double getBalance() { return balance; }
}
```

**What changed:** same idea; Java uses a keyword and a getter method, JS uses `#` and often a `get` accessor.

## 2. The default level is different

**JavaScript**
```js
class Student {
  name = "Asha";        // no modifier → public to everyone
}
const s = new Student();
s.name = "Ravi";
console.log(s.name);    // Ravi
```

**Java**
```java
// no-run — needs two packages, so shown as a file layout
// file: school/Student.java
package school;
public class Student {
    String name = "Asha";          // no modifier → package-private
}

// file: app/Main.java
package app;
import school.Student;
public class Main {
    public static void main(String[] args) {
        Student s = new Student();
        // s.name = "Ravi";
        // ❌ name is not public in school.Student; cannot be accessed from outside package
    }
}
```

**What changed:** forgetting a modifier makes a JS member public, but a Java member visible only inside its **package**. (And `default` is not a keyword you can write here.)

## 3. `protected` — convention in JS, real rule in Java

**JavaScript**
```js
class Animal {
  _sound = "...";                       // underscore = "please treat as protected" — not enforced
  #secret = "hidden";                   // Animal only
  speak() { return this._sound; }
}
class Dog extends Animal {
  constructor() { super(); this._sound = "Woof"; }
}
const d = new Dog();
console.log(d.speak()); // Woof
console.log(d._sound);  // Woof — outsiders can still read it

class Cat extends Animal {
  // #private members are NOT visible to subclasses:
  // getSecret() { return this.#secret; }
  // ❌ SyntaxError: Private field '#secret' must be declared in an enclosing class
}
console.log(new Cat().speak()); // ...
```

**Java**
```java
class Animal {
    protected String sound = "...";      // same package + subclasses
    private String secret = "hidden";    // Animal only
    String speak() { return sound; }
}
class Dog extends Animal {
    Dog() { sound = "Woof"; }           // OK — protected is inherited
    // String peek() { return secret; } // ❌ secret has private access in Animal
}
System.out.println(new Dog().speak()); // Woof
```

**What changed:** JS has no protected level — you choose between fully public and class-only `#private`. Java's `protected` actually lets subclasses in, keeps unrelated classes in other packages out.

## 4. Private methods and constructors

**JavaScript**
```js
class Config {
  static #instance;
  #values = { mode: "dev" };
  static get() {                         // JS can't make the constructor private,
    return (Config.#instance ??= new Config()); // so a "singleton" is by convention
  }
  #format(k) { return `${k}=${this.#values[k]}`; }  // private method
  show(k) { return this.#format(k); }
}
console.log(Config.get() === Config.get()); // true
console.log(Config.get().show("mode"));     // mode=dev
```

**Java**
```java
class Config {
    private static Config instance;
    private final Map<String, String> values = Map.of("mode", "dev");
    private Config() {}                      // nobody outside can call new Config()
    static Config get() {
        if (instance == null) instance = new Config();
        return instance;
    }
    private String format(String k) { return k + "=" + values.get(k); }
    String show(String k) { return format(k); }
}
System.out.println(Config.get() == Config.get()); // true
System.out.println(Config.get().show("mode"));    // mode=dev
```

**What changed:** Java can lock the constructor with `private`; JS can make fields/methods private but not the constructor.

## 5. Who sees the class itself: modules vs packages

**JavaScript**
```js
// In a real project, files decide visibility via export:
//   // money.js
//   export class Money {}        ← importable by other files
//   class Helper {}              ← not exported = private to the file
// Demo of the same idea inside one file, using an IIFE "module":
const moneyModule = (() => {
  class Helper { static round(x) { return Math.round(x * 100) / 100; } }
  class Money { constructor(v) { this.v = Helper.round(v); } }
  return { Money };               // only Money is "exported"
})();
console.log(new moneyModule.Money(10.456).v); // 10.46
console.log(moneyModule.Helper);              // undefined
```

**Java**
```text
// money/Money.java
package money;
public class Money { ... }        // visible to other packages
class Helper { ... }              // package-private top-level class — same package only

Rules:
- A top-level class is either public or package-private (private/protected only on nested classes).
- One public top-level class per file, and the file must be named after it.
- Java 9+ modules: a public class in a package the module doesn't `exports` is still hidden.
```

**What changed:** JS draws the line at the **file** (`export`); Java draws it at the **package** (and optionally the module).

## 6. Overrides can widen access, never narrow

**JavaScript**
```js
class Base { greet() { return "hi"; } }
class Sub extends Base {
  // There's no way to make an override "less public" in JS — everything non-# is public.
  greet() { return "hello"; }
}
console.log(new Sub().greet()); // hello
```

**Java**
```java
class Base {
    protected String greet() { return "hi"; }
}
class Sub extends Base {
    @Override public String greet() { return "hello"; }   // widening: protected → public ✅
}
// class Bad extends Base {
//     @Override private String greet() { return "x"; }
//     // ❌ greet() in Bad cannot override greet() in Base; attempting to assign weaker access privileges; was protected
// }
System.out.println(new Sub().greet()); // hello
```

**What changed:** only Java has access levels to compare, so only Java has this rule.

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Fully private | `#field`, `#method()` | `private` |
| Default (no keyword) | public | package-private |
| Protected | `_name` convention only | `protected` keyword |
| Public | default | `public` |
| Private constructor | not possible | `private Ctor()` — singletons, utility classes |
| File/package visibility | `export` | `public` class / package-private class / modules |
| Narrowing an override | n/a | compile error |
