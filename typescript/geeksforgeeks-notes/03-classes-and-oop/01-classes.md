# Classes in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-class/
**Date studied:** 2026-12-07

## Key points
- A class is a **blueprint**: it groups data (properties) and behaviour (methods) together. `new ClassName(...)` creates an **instance** and runs the constructor.
- Parts of a class:

| Part | What it is | Example |
|---|---|---|
| Property | data each instance holds | `title: string;` |
| Constructor | runs once on `new`, sets up the instance | `constructor(t: string) { this.title = t; }` |
| Method | function attached to the instance | `describe(): string { ... }` |
| Parameter property | modifier on a constructor param → declares **and** assigns the property | `constructor(public title: string) {}` |
| Static member (my addition) | belongs to the class itself, not instances | `static count = 0;` → `Book.count` |

- Inside methods, use `this.` to reach the instance's own properties.
- Under `--strict` (`strictPropertyInitialization`), every declared property must be given a value — in its declaration or in the constructor (my addition).
- **Inheritance** with `extends`: the child class gets the parent's properties and methods and can add or **override** its own.
  - A child constructor must call `super(...)` **before** using `this` (my addition).
  - `super.method()` calls the parent's version from an override (my addition).
  - `override` keyword (TS 4.3+) marks a method as intentionally replacing a parent one; `noImplicitOverride` makes it required (my addition).
- Visibility (`public` / `private` / `protected`) → see [Access Modifiers](02-access-modifiers.md).
- A class is **also a type**: `let b: Book` means "an object shaped like a Book instance" (my addition).

## Example
```ts
class Book {
  static created = 0;             // shared by the class, not per instance

  title: string;
  pages: number;

  constructor(title: string, pages: number) {
    this.title = title;
    this.pages = pages;
    Book.created++;
  }

  describe(): string {
    return `${this.title} (${this.pages} pages)`;
  }
}

const b1 = new Book("TS Basics", 120);
b1.describe();          // "TS Basics (120 pages)"
Book.created;           // 1
// b1.created;          // ❌ Property 'created' does not exist — static lives on the class

// parameter properties: shorter version of the same idea
class Student {
  constructor(public name: string, public marks: number) {}

  hasPassed(): boolean {
    return this.marks >= 40;
  }
}
const asha = new Student("Asha", 78);
asha.name;              // "Asha"
asha.hasPassed();       // true

// inheritance + override + super
class Account {
  constructor(public owner: string, protected balance: number) {}

  deposit(amount: number): void {
    this.balance += amount;
  }

  summary(): string {
    return `${this.owner}: ₹${this.balance}`;
  }
}

class SavingsAccount extends Account {
  constructor(owner: string, balance: number, public rate: number) {
    super(owner, balance);       // must come before using `this`
  }

  addInterest(): void {
    this.deposit(this.balance * this.rate);
  }

  override summary(): string {
    return `${super.summary()} @ ${this.rate * 100}%`;
  }
}

const ravi = new SavingsAccount("Ravi", 1000, 0.05);
ravi.addInterest();
ravi.summary();         // "Ravi: ₹1050 @ 5%"

// a class is also a type
const accounts: Account[] = [ravi, new Account("Asha", 500)];
accounts.map((a) => a.summary());
```

## Common mistakes / gotchas
- Forgetting `this.` inside a method — `balance += 1` looks for a local variable, not the property.
- `Property 'x' has no initializer and is not definitely assigned in the constructor` — give it a default, assign it in the constructor, or (only if you're sure) use `x!: T`.
- Using `this` before `super(...)` in a child constructor ❌ — "'super' must be called before accessing 'this'".
- Methods lose `this` when passed as callbacks: `setTimeout(ravi.summary, 0)` → `this` is `undefined`. Use an arrow function `() => ravi.summary()` or an arrow-function property (my addition).
- Classes are **not hoisted** like function declarations — use them after the `class` line.
- The GfG code blocks are labelled "JavaScript" but use TS-only syntax (types, modifiers) — they won't run as plain JS.

## My doubts / to revisit
- [ ] `implements` vs `extends` — see [Implementing Interfaces](05-implementing-interfaces.md) and [Abstract Classes](06-abstract-classes.md)
- [ ] Arrow-function properties vs prototype methods — memory and `this` trade-offs
