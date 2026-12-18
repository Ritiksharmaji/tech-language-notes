# Nested Interface — JavaScript vs Java

> Companion to [04-nested-interface.md](../../geeksforgeeks-notes/06-interfaces/04-nested-interface.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Nested interface | ❌ no interfaces at all | ✅ `interface` inside a class or interface |
| Closest JS thing | a static property holding a class / object (`Button.Listener`) | — |
| Name from outside | `Button.Listener` (a property lookup) | `Button.Listener` (a type name, or `import`) |
| Needs an outer object? | no (static property) | no — always implicitly `static` |
| Hiding it | `static #Listener` (private static field) | `private interface` (only inside a class) |
| Real examples | `Intl.NumberFormat`, `Object.entries` pairs | `Map.Entry`, `Thread.UncaughtExceptionHandler` |

## 1. Declaring a type inside another type

**JavaScript**
```js
class Button {
  // the nearest JS idea: a class stored on the outer class as a static property
  static Listener = class {
    onClick(label) { return `default click on ${label}`; }
  };
  constructor(label, listener) { this.label = label; this.listener = listener; }
  click() { return this.listener.onClick(this.label); }
}

const ok = new Button("OK", new Button.Listener());
console.log(ok.click());                 // default click on OK
console.log(typeof Button.Listener);     // function
```

**Java**
```java
class Button {
    interface ClickListener { String onClick(String label); }   // nested, implicitly static

    private final String label;
    private final ClickListener listener;
    Button(String label, ClickListener listener) { this.label = label; this.listener = listener; }
    String click() { return listener.onClick(label); }
}

Button ok = new Button("OK", label -> "clicked " + label);
System.out.println(ok.click());                                   // clicked OK
System.out.println(Button.ClickListener.class.isInterface());     // true
```

**What changed:** JS can only attach a *value* to the outer class; Java declares a real *type* whose full name is `Button.ClickListener`.

## 2. Using it from outside — the qualified name

**JavaScript**
```js
class Network { static Listener = class { onData(d) { return `net: ${d}`; } }; }
class Keyboard { static Listener = class { onData(d) { return `key: ${d}`; } }; }

// same short name, no clash — each lives on its own outer class
console.log(new Network.Listener().onData("ping"));  // net: ping
console.log(new Keyboard.Listener().onData("A"));    // key: A
```

**Java**
```java
class Network  { interface Listener { String onData(String d); } }
class Keyboard { interface Listener { String onData(String d); } }

class Logger implements Network.Listener {                // implement it by its qualified name
    public String onData(String d) { return "net: " + d; }
}
Network.Listener n = new Logger();
Keyboard.Listener k = d -> "key: " + d;
System.out.println(n.onData("ping"));   // net: ping
System.out.println(k.onData("A"));      // key: A
// Listener x = ...;   ❌ cannot find symbol — outside the outer type you need Network.Listener (or an import)
```

**What changed:** both use the outer name as a namespace. In Java you can also `import java.util.Map.Entry;` to use the short name.

## 3. Implementing the nested one without the outer one

**JavaScript**
```js
const Shop = {
  Discount: class { off(p) { return p * 0.1; } },
};
// an object can follow the "Discount" shape without anything to do with Shop
const festival = { off: (p) => p * 0.25 };
console.log(festival.off(200));              // 50
console.log(new Shop.Discount().off(200));   // 20
```

**Java**
```java
interface Shop {
    String name();
    interface Discount { double off(double price); }   // inside an interface: implicitly public static
}

class Festival implements Shop.Discount {                // ✅ no need to implement Shop
    public double off(double p) { return p * 0.25; }
}
class Store implements Shop {                            // ✅ no need to implement Shop.Discount
    public String name() { return "Asha Stores"; }
}
System.out.println(new Festival().off(200));             // 50.0
System.out.println(new Store().name());                  // Asha Stores
System.out.println(new Store() instanceof Shop.Discount); // false — they're independent types
```

**What changed:** the nested interface is a separate contract that just lives in the outer type's namespace — implementing one never implies the other.

## 4. Access modifiers — private only inside a class

**JavaScript**
```js
class Cart {
  static #Rule = class { check(total) { return total > 0; } };  // private static — not visible outside
  static validate(total) { return new Cart.#Rule().check(total); }
}
console.log(Cart.validate(100)); // true
console.log(Cart.Rule);          // undefined
```

**Java**
```java
class Cart {
    private interface Rule { boolean check(int total); }    // ✅ private nested interface in a class
    private static final Rule POSITIVE = t -> t > 0;
    static boolean validate(int total) { return POSITIVE.check(total); }
}
interface Api {
    interface Callback { void done(); }                     // always public here
    // private interface Secret { }   ❌ illegal combination of modifiers: public and private
}
System.out.println(Cart.validate(100));   // true
// Cart.Rule r;   ❌ Rule has private access in Cart
```

**What changed:** inside a **class** a nested interface can be `public`, `protected`, package-private or `private`; inside an **interface** it is always `public`. JS can only hide it with `#private`.

## 5. A real nested interface — `Map.Entry`

**JavaScript**
```js
const marks = new Map([["Asha", 90], ["Ravi", 75]]);
for (const [name, mark] of marks) {           // entries are plain [key, value] arrays
  console.log(`${name}=${mark}`);             // Asha=90  Ravi=75 (on two lines)
}
console.log(Array.isArray([...marks][0]));    // true
```

**Java**
```java
Map<String,Integer> marks = new LinkedHashMap<>();
marks.put("Asha", 90);
marks.put("Ravi", 75);
for (Map.Entry<String,Integer> e : marks.entrySet()) {     // Entry is an interface nested in Map
    System.out.println(e.getKey() + "=" + e.getValue());  // Asha=90  Ravi=75 (on two lines)
}
Map.Entry<String,Integer> top = Map.entry("Asha", 90);
System.out.println(top.getKey());                           // Asha
System.out.println(Map.Entry.class.getName());              // java.util.Map$Entry
```

**What changed:** JS uses a two-element array for a key/value pair; Java gives it a typed contract, `Map.Entry`, grouped with `Map` because it only makes sense there (the `$` in the class name marks a nested type).

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Nested contract | static property holding a class (closest) | nested `interface` |
| Static? | static property — no instance needed | always implicitly `static` |
| Name from outside | `Outer.Inner` | `Outer.Inner` or `import Outer.Inner` |
| Implement only the inner one | any object with the shape | `implements Outer.Inner` |
| Implementing outer gives inner? | n/a | no — independent types |
| In a class | `#private` to hide | `public` / `protected` / default / `private` |
| In an interface | n/a | `public` only |
| Typical uses | namespacing | grouping (`Map.Entry`), callbacks, name clash avoidance |
