# this Keyword — JavaScript vs Java

> Companion to [02-this-keyword.md](../../geeksforgeeks-notes/05-oop-concepts/02-this-keyword.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| What `this` points to | decided by **how the function is called** | always the current object — fixed |
| Writing `this.` for fields | **required** every time | optional, needed only when a parameter shadows the field |
| Calling another constructor | ❌ no `this(...)` (one constructor only) | `this(...)` as first statement |
| Detached method `const f = obj.m` | loses `this` → `undefined` | method reference `obj::m` stays bound |
| `this` in a static method | the **class itself** | ❌ compile error — no current object |
| Arrow function / lambda | arrow keeps outer `this` | lambda keeps outer `this` |

## 1. Field vs parameter with the same name

**JavaScript**
```js
class User {
  constructor(name) {
    this.name = name;      // JS needs this. — a bare `name` would just be the parameter
  }
  greet() {
    return "Hi " + this.name;   // this. is mandatory for fields
  }
}
console.log(new User("Asha").greet()); // Hi Asha
```

**Java**
```java
class User {
    String name;
    User(String name) {
        this.name = name;          // this. needed: parameter shadows the field
    }
    String greet() {
        return "Hi " + name;       // no shadowing here → this. is optional
    }
}
System.out.println(new User("Asha").greet()); // Hi Asha

class Buggy {
    String name;
    Buggy(String name) { name = name; }   // assigns the parameter to itself!
}
System.out.println(new Buggy("Ravi").name); // null
```

**What changed:** Java looks up bare names as fields automatically, which makes the silent `name = name;` bug possible; in JS you always write `this.`.

## 2. Constructor chaining — `this(...)`

JS has only one constructor per class, so there's nothing to chain. You use default parameters or static factory methods instead.

**JavaScript**
```js
class Box {
  constructor(w = 1, h = w) {     // defaults replace chained constructors
    this.w = w;
    this.h = h;
  }
  static square(side) { return new Box(side, side); }
}
console.log(new Box());           // Box { w: 1, h: 1 }
console.log(new Box(4));          // Box { w: 4, h: 4 }
console.log(Box.square(3));       // Box { w: 3, h: 3 }
```

**Java**
```java
class Box {
    int w, h;
    Box() { this(1); }                    // → Box(int)
    Box(int side) { this(side, side); }   // → Box(int, int)
    Box(int w, int h) { this.w = w; this.h = h; }
    public String toString() { return "Box " + w + "x" + h; }
}
System.out.println(new Box());     // Box 1x1
System.out.println(new Box(4));    // Box 4x4
System.out.println(new Box(2, 5)); // Box 2x5
// Box(int side) { System.out.println(); this(side, side); }
//   ❌ call to this must be first statement in constructor
```

**What changed:** Java overloads constructors and chains them with `this(...)` (first line only); JS gets the same effect with default parameter values.

## 3. Returning `this` for chaining

This one is the **same** in both languages.

**JavaScript**
```js
class Order {
  items = [];
  add(item) { this.items.push(item); return this; }
  note(text) { this.text = text; return this; }
}
const o = new Order().add("tea").add("bun").note("no sugar");
console.log(o.items, o.text);   // [ 'tea', 'bun' ] no sugar
```

**Java**
```java
class Order {
    List<String> items = new ArrayList<>();
    String text;
    Order add(String item) { items.add(item); return this; }
    Order note(String text) { this.text = text; return this; }
}
Order o = new Order().add("tea").add("bun").note("no sugar");
System.out.println(o.items + " " + o.text); // [tea, bun] no sugar
```

**What changed:** only the return type `Order` — fluent builders look the same.

## 4. Detached methods — JS loses `this`, Java doesn't

**JavaScript**
```js
class Counter {
  count = 0;
  inc() { this.count++; return this.count; }
}
const c = new Counter();
const f = c.inc;                 // method pulled off the object
try {
  f();                           // this is undefined now
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
const bound = c.inc.bind(c);     // fix: bind it
console.log(bound(), bound());   // 1 2
```

**Java**
```java
class Counter {
    int count = 0;
    int inc() { return ++count; }
}
Counter c = new Counter();
IntSupplier f = c::inc;          // method reference captures c
System.out.println(f.getAsInt()); // 1
System.out.println(f.getAsInt()); // 2
```

**What changed:** in Java `this` is always the object the method belongs to; JS decides `this` at call time, so passing `obj.method` around needs `.bind` or an arrow.

## 5. Arrow functions vs lambdas vs anonymous classes

**JavaScript**
```js
class Timer {
  label = "timer";
  arrow() { return [1].map(() => this.label); }            // arrow: outer this
  plain() { return [1].map(function () { return this; }); } // normal function: own this
}
const t = new Timer();
console.log(t.arrow());   // [ 'timer' ]
console.log(t.plain());   // [ undefined ]
```

**Java**
```java
class Timer {
    String label = "timer";
    public String toString() { return "Timer"; }
    void run() {
        Runnable lambda = () -> System.out.println("lambda this = " + this);
        Runnable anon = new Runnable() {
            public void run() {
                System.out.println("anon this is Runnable? " + (this instanceof Runnable));
                System.out.println("outer = " + Timer.this.label);  // reach the outer object
            }
        };
        lambda.run();  // lambda this = Timer
        anon.run();    // anon this is Runnable? true
                       // outer = timer
    }
}
new Timer().run();
```

**What changed:** Java lambdas behave like JS arrows (lexical `this`); Java anonymous classes behave like JS `function` (their own `this`) and use `Outer.this` to reach out.

## 6. `this` inside static code

**JavaScript**
```js
class Shop {
  static count = 0;
  static open() {
    this.count++;             // in a static method, this === the class
    return this.name;         // class name
  }
}
console.log(Shop.open(), Shop.count); // Shop 1
```

**Java**
```java
class Shop {
    static int count = 0;
    static String open() {
        count++;
        // return this.toString();   // ❌ non-static variable this cannot be referenced from a static context
        return Shop.class.getSimpleName();
    }
}
System.out.println(Shop.open() + " " + Shop.count); // Shop 1
```

**What changed:** static JS methods get the class as `this`; Java static methods have no `this` at all — use the class name.

## Summary

| Use | JavaScript | Java |
|---|---|---|
| Field access | `this.x` always | `x`, or `this.x` when shadowed |
| Constructor chaining | default params / static factories | `this(...)` first line |
| Fluent chaining | `return this` | `return this` |
| Passing a method around | `.bind(obj)` or arrow | `obj::method` (bound) |
| Callback keeps outer `this` | arrow function | lambda |
| Callback with its own `this` | `function` | anonymous class (`Outer.this` for outer) |
| Static context | `this` = the class | no `this` (compile error) |
