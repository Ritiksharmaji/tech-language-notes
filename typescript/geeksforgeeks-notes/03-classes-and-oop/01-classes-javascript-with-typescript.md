# Classes — JavaScript vs TypeScript

> Companion to [01-classes.md](01-classes.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Classes are a **JavaScript** feature (ES2015+). TypeScript keeps the same runtime class and adds types and a few compile-time-only keywords on top.

| Feature | JavaScript | TypeScript |
|---|---|---|
| `class`, `constructor`, methods, `new` | ✅ | ✅ same syntax + types |
| Field declarations | optional (`title;` or `title = ""`) | declared with a type, must be initialized under `strict` |
| Parameter properties | ❌ — assign each one in the constructor | ✅ `constructor(public name: string) {}` |
| `static` members | ✅ | ✅ (+ types) |
| `extends` / `super` | ✅ — mistakes fail at runtime | ✅ — mistakes caught at compile time |
| `override` keyword | ❌ — any same-named method replaces the parent's | ✅ checks the parent really has that member |
| Class used as a type | ❌ | ✅ `let b: Book` |

## 1. Class, constructor, methods and `this`

**JavaScript**
```js
class Book {
  constructor(title, pages) {
    this.title = title;
    this.pages = pages;
  }

  describe() {
    return `${this.title} (${this.pages} pages)`;
  }
}

const b1 = new Book("TS Basics", 120);
console.log(b1.describe());   // TS Basics (120 pages)

const b2 = new Book(120);     // wrong arguments — still runs
console.log(b2.describe());   // 120 (undefined pages)
```

**TypeScript**
```ts
class Book {
  title: string;
  pages: number;

  constructor(title: string, pages: number) {
    this.title = title;
    this.pages = pages;
  }

  describe(): string {
    return `${this.title} (${this.pages} pages)`;
  }
}

const b1 = new Book("TS Basics", 120);
console.log(b1.describe());   // TS Basics (120 pages)
// const b2 = new Book(120);  // ❌ Expected 2 arguments, but got 1.
```

**What changed:** properties are declared with types up front, and every `new Book(...)` call is checked against the constructor's parameters.

## 2. Parameter properties

**JavaScript** — every property is assigned by hand
```js
class Student {
  constructor(name, marks) {
    this.name = name;
    this.marks = marks;
  }

  hasPassed() {
    return this.marks >= 40;
  }
}

const asha = new Student("Asha", 78);
console.log(asha.name, asha.hasPassed());   // Asha true
```

**TypeScript** — a modifier on the parameter declares **and** assigns it
```ts
class Student {
  constructor(public name: string, public marks: number) {}

  hasPassed(): boolean {
    return this.marks >= 40;
  }
}

const asha = new Student("Asha", 78);
console.log(asha.name, asha.hasPassed());   // Asha true
// asha.grade;                              // ❌ Property 'grade' does not exist on type 'Student'.
```

**What changed:** `public name: string` in the constructor is shorthand for "declare a `name` field and do `this.name = name`". The compiled JS contains exactly those assignments.

## 3. Static members

**JavaScript**
```js
class Book {
  static created = 0;   // lives on the class, not on instances

  constructor(title) {
    this.title = title;
    Book.created++;
  }
}

const b = new Book("TS Basics");
console.log(Book.created);   // 1
console.log(b.created);      // undefined — no error, just missing
```

**TypeScript**
```ts
class Book {
  static created = 0;

  constructor(public title: string) {
    Book.created++;
  }
}

const b = new Book("TS Basics");
console.log(Book.created);   // 1
// b.created;                // ❌ Property 'created' does not exist on type 'Book'. Did you mean to access the static member 'Book.created' instead?
```

**What changed:** reading a static member through an instance is a compile error instead of a silent `undefined`.

## 4. Fields must be initialized

**JavaScript** — a declared-but-unset field is just `undefined`
```js
class Counter {
  count;               // declared, value undefined
  label = "clicks";
}

const c = new Counter();
console.log(c.count, c.label);   // undefined clicks
console.log(c.count + 1);        // NaN — the bug shows up later
```

**TypeScript** (with `strict` on)
```ts
class Counter {
  count = 0;
  label = "clicks";
  // total: number;               // ❌ Property 'total' has no initializer and is not definitely assigned in the constructor.
  lastClick!: Date;               // `!` = "trust me, I'll set it before use" — no check at all
}

const c = new Counter();
console.log(c.count + 1, c.label);   // 1 clicks
```

**What changed:** `strictPropertyInitialization` forces every typed field to get a value in its declaration or the constructor. `x!: T` switches the check off for one field — use it sparingly.

## 5. Inheritance: `extends` and `super(...)`

**JavaScript**
```js
class Account {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }

  deposit(amount) {
    this.balance += amount;
  }

  summary() {
    return `${this.owner}: ₹${this.balance}`;
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    super(owner, balance);   // must run before `this` is used
    this.rate = rate;
  }

  addInterest() {
    this.deposit(this.balance * this.rate);
  }
}

const ravi = new SavingsAccount("Ravi", 1000, 0.05);
ravi.addInterest();
console.log(ravi.summary());   // Ravi: ₹1050
console.log(ravi.balance);     // 1050 — anyone can read or change it

class Broken extends Account {
  constructor(owner) {
    this.owner = owner;        // `this` before super()
    super(owner, 0);
  }
}
try {
  new Broken("Asha");
} catch (e) {
  console.log(e.constructor.name);   // ReferenceError
}
```

**TypeScript**
```ts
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
    super(owner, balance);
  }

  addInterest(): void {
    this.deposit(this.balance * this.rate);   // ✅ protected is visible in a subclass
  }
}

const ravi = new SavingsAccount("Ravi", 1000, 0.05);
ravi.addInterest();
console.log(ravi.summary());   // Ravi: ₹1050
// ravi.balance;               // ❌ Property 'balance' is protected and only accessible within class 'Account' and its subclasses.

class Broken extends Account {
  constructor(owner: string) {
    // this.owner = owner;     // ❌ 'super' must be called before accessing 'this' in the constructor of a derived class.
    super(owner, 0);
  }
}
console.log(new Broken("Asha").summary());   // Asha: ₹0
```

**What changed:** the `this`-before-`super` mistake is a compile error instead of a runtime `ReferenceError`, and `protected` limits who can touch `balance` (compile-time only — see [02-access-modifiers-javascript-with-typescript.md](02-access-modifiers-javascript-with-typescript.md)).

## 6. Overriding, `super.method()` and `override`

**JavaScript** — any method with the same name replaces the parent's; a typo silently adds a new one
```js
class Account {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }

  summary() {
    return `${this.owner}: ₹${this.balance}`;
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    super(owner, balance);
    this.rate = rate;
  }

  summary() {
    return `${super.summary()} @ ${this.rate * 100}%`;
  }

  sumary() {               // typo — meant to override, actually a brand-new method
    return "never called";
  }
}

console.log(new SavingsAccount("Ravi", 1050, 0.05).summary());   // Ravi: ₹1050 @ 5%
```

**TypeScript**
```ts
class Account {
  constructor(public owner: string, protected balance: number) {}

  summary(): string {
    return `${this.owner}: ₹${this.balance}`;
  }
}

class SavingsAccount extends Account {
  constructor(owner: string, balance: number, public rate: number) {
    super(owner, balance);
  }

  override summary(): string {
    return `${super.summary()} @ ${this.rate * 100}%`;
  }

  // override sumary(): string { return ""; }   // ❌ This member cannot have an 'override' modifier because it is not declared in the base class 'Account'. Did you mean 'summary'?
}

console.log(new SavingsAccount("Ravi", 1050, 0.05).summary());   // Ravi: ₹1050 @ 5%
```

**What changed:** `override` (TS 4.3+) states the intent, so a typo or a renamed parent method becomes an error. Turn on `noImplicitOverride` (not part of `strict`) to make the keyword required. It is erased from the JS output.

## 7. A class is also a type

**JavaScript** — any object can go anywhere; problems appear when a method is missing
```js
class Account {
  constructor(owner) {
    this.owner = owner;
  }

  summary() {
    return `Account of ${this.owner}`;
  }
}

const list = [new Account("Asha"), { owner: "Ravi" }];
console.log(list[0] instanceof Account, list[1] instanceof Account);   // true false
try {
  list.map((a) => a.summary());
} catch (e) {
  console.log(e.message);   // a.summary is not a function
}
```

**TypeScript**
```ts
class Account {
  constructor(public owner: string) {}

  summary(): string {
    return `Account of ${this.owner}`;
  }
}

const accounts: Account[] = [new Account("Asha")];
// accounts.push({ owner: "Ravi" });   // ❌ Argument of type '{ owner: string; }' is not assignable to parameter of type 'Account'.

// structural typing: the same shape is enough, even without `new Account`
const lookalike: Account = { owner: "Ravi", summary: () => "Account of Ravi" };
accounts.push(lookalike);
console.log(accounts.map((a) => a.summary()));   // [ 'Account of Asha', 'Account of Ravi' ]
console.log(lookalike instanceof Account);      // false
```

**What changed:** `Account` can be used as a type meaning "an object shaped like an Account instance". It is checked by **shape**, not by `instanceof` — so a lookalike object passes the type check but not the runtime `instanceof` check.

## 8. Methods lose `this` when passed around

**JavaScript**
```js
class Counter {
  count = 0;

  increment() {
    this.count++;
    return this.count;
  }

  incrementArrow = () => {   // arrow-function property: `this` is fixed to the instance
    this.count++;
    return this.count;
  };
}

const c = new Counter();
const inc = c.increment;     // detached from `c`
try {
  inc();
} catch (e) {
  console.log(e.message);    // Cannot read properties of undefined (reading 'count')
}
const incArrow = c.incrementArrow;
console.log(incArrow());     // 1
```

**TypeScript** — not caught by default; add a `this` parameter to make it an error
```ts
class Counter {
  count = 0;

  increment(this: Counter): number {   // fake first parameter — erased in the JS output
    this.count++;
    return this.count;
  }

  incrementArrow = (): number => {
    this.count++;
    return this.count;
  };
}

const c = new Counter();
const inc = c.increment;
// inc();                    // ❌ The 'this' context of type 'void' is not assignable to method's 'this' of type 'Counter'.
const incArrow = c.incrementArrow;
console.log(incArrow());     // 1
```

**What changed:** plain TS methods have the same runtime trap as JS. A `this: Counter` parameter (or an arrow-function property) lets the compiler catch the detached call.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Declare a property | `title;` / `this.title = ...` | `title: string;` (must be initialized) |
| Shorthand property | — | `constructor(public title: string) {}` |
| Class-level counter | `static created = 0` | same, with a type |
| Call the parent | `super(...)`, `super.method()` | same, `this` before `super` is a compile error |
| Replace a parent method | redefine it (typos go unnoticed) | `override method()` |
| "Is this an Account?" | `x instanceof Account` (runtime) | `x: Account` (compile-time, by shape) + `instanceof` |
| Keep `this` in callbacks | arrow property or `.bind` | same, or a `this:` parameter for a compile check |
