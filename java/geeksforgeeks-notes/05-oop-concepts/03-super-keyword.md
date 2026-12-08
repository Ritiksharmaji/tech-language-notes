# super Keyword in Java

**Source:** https://www.geeksforgeeks.org/java/super-keyword/
**Date studied:** 2026-12-08

## Key points
- `super` refers to the **parent-class part of the current object**. Use it to reach members of the immediate superclass that the subclass has hidden or overridden, and to call the parent's constructor.
- Three uses:

| Use | Syntax | When |
|---|---|---|
| Parent's field | `super.name` | the child declared a field with the same name (**field hiding**) |
| Parent's method | `super.describe()` | the child **overrides** the method but still wants the parent's version (e.g. to extend it) |
| Parent's constructor | `super(args)` | initialise the inherited part of the object |

- **Constructor chaining:** every constructor starts by calling a parent constructor. If you don't write `super(...)` or `this(...)`, the compiler inserts **`super()`** (no-arg). So construction always runs **top-down**: `Object` → … → parent → child.
- If the parent has **no accessible no-arg constructor**, the child must call `super(args)` explicitly, otherwise: `error: constructor Animal in class Animal cannot be applied to given types`.
- **Rules:**
  - `super(...)` must be the **first statement** of a constructor, and only in constructors.
  - Can't have both `super(...)` and `this(...)` in the same constructor.
  - `super` cannot be used in `static` context.
  - `super` alone is not an expression — `System.out.println(super);` doesn't compile (unlike `this`).
  - `private` members of the parent are **not** reachable via `super` (they're not inherited as accessible members).
  - Only one level up: `super.super.x` is illegal.
- **`this` vs `super`:**

| | `this` | `super` |
|---|---|---|
| Refers to | current object, as its own class | current object, viewed as the parent class |
| Field | `this.x` → this class's field | `super.x` → parent's (hidden) field |
| Method | `this.m()` → normal virtual dispatch | `super.m()` → parent's version, **no** dynamic dispatch |
| Constructor | `this(...)` → same class | `super(...)` → parent class |
| Usable alone | ✅ `return this;` | ❌ |
| Static context | ❌ | ❌ |

- (my addition) **`Interface.super.method()`** — when a class implements two interfaces with the same `default` method, it must override it and can pick one with `A.super.greet()`.
- (my addition) Calling an **overridable** method from a parent constructor is dangerous: the child's override runs before the child's fields are initialised.

## Example
```java
public class Main {
    public static void main(String[] args) {
        // constructor chaining: parent runs first
        Dog d = new Dog("Bruno");
        // Animal constructor: Bruno
        // Dog constructor

        // super.field for a hidden field
        d.showSounds();
        // this.sound  = woof
        // super.sound = generic sound

        // super.method() to extend the parent's version
        System.out.println(d.describe());     // Bruno is an animal, and a dog

        // implicit super() call
        new Puppy();
        // Base no-arg
        // Puppy

        // Interface.super.method()
        System.out.println(new Duck().greet()); // Swimmer hi + Flyer hi

        // overridable method called from parent constructor -> sees unset field
        new Child();                          // Child.init sees label = null
    }
}

class Animal {
    protected String name;
    String sound = "generic sound";

    Animal(String name) {                     // no no-arg constructor!
        this.name = name;
        System.out.println("Animal constructor: " + name);
    }

    String describe() { return name + " is an animal"; }
}

class Dog extends Animal {
    String sound = "woof";                    // hides Animal.sound

    Dog(String name) {
        super(name);                          // required: Animal has no Animal()
        System.out.println("Dog constructor");
    }

    void showSounds() {
        System.out.println("this.sound  = " + this.sound);
        System.out.println("super.sound = " + super.sound);
    }

    @Override
    String describe() { return super.describe() + ", and a dog"; }

    // static void s() { System.out.println(super.sound); }
    // ❌ error: non-static variable super cannot be referenced from a static context
}

class Base {
    Base() { System.out.println("Base no-arg"); }
}

class Puppy extends Base {
    Puppy() {                                 // compiler inserts super(); here
        System.out.println("Puppy");
    }
}

interface Swimmer { default String greet() { return "Swimmer hi"; } }
interface Flyer   { default String greet() { return "Flyer hi"; } }

class Duck implements Swimmer, Flyer {
    @Override
    public String greet() {                   // must override: conflict
        return Swimmer.super.greet() + " + " + Flyer.super.greet();
    }
}

class Parent {
    Parent() { init(); }                      // calls overridable method - bad idea
    void init() { }
}

class Child extends Parent {
    private String label = "ready";
    @Override
    void init() { System.out.println("Child.init sees label = " + label); }
}

// class Cat extends Animal { Cat() { } }
// ❌ error: constructor Animal in class Animal cannot be applied to given types;
```

## Common mistakes / gotchas
- Forgetting `super(args)` when the parent has only parameterised constructors → compile error in the child.
- Putting code before `super(...)` → `error: call to super must be first statement in constructor` (Java 22+ preview relaxes this a little — "statements before super").
- Expecting `super.method()` to be polymorphic — it always calls the parent's version directly.
- Hiding fields (same field name in parent and child) — legal but confusing; prefer distinct names and use methods.
- Calling overridable methods from a constructor (last line of the example prints `null`).

## My doubts / to revisit
- [ ] "Flexible constructor bodies" (statements before `super(...)`) in newer Java versions
- [ ] Field hiding vs static method hiding vs overriding — make one comparison table
