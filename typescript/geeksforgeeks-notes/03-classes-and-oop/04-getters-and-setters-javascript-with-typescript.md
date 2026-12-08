# Getters & Setters — JavaScript vs TypeScript

> Companion to [04-getters-and-setters.md](04-getters-and-setters.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

`get` / `set` are plain **JavaScript** (ES5+). TypeScript adds types for the value, visibility modifiers on each accessor, and compile-time errors for misuse.

| | JavaScript | TypeScript |
|---|---|---|
| `get x()` / `set x(v)` | ✅ | ✅ + types |
| Backing field | `#x` (or `_x` by convention) | `private _x` or `#x` |
| Setter input check | everything by hand at runtime | type checked at compile time; ranges still by hand |
| Getter-only, assigned | `TypeError` in strict mode, silently ignored in sloppy scripts | compile error (treated as `readonly`) |
| Different visibility for get / set | ❌ (use a getter + private method) | ✅ `get x()` + `private set x()` |
| Setter wider than getter | ✅ anything goes | ✅ declared types (TS 5.1+) |

> JS blocks that assign to a getter-only property start with `"use strict";` so the assignment throws, as it would in an ES module.

## 1. Getter + setter with validation

**JavaScript**
```js
class Person {
  #name = "";
  #age = 0;

  constructor(name, age) {
    this.name = name;   // goes through the setter
    this.age = age;
  }

  get name() {
    return this.#name;
  }
  set name(value) {
    const trimmed = String(value).trim();
    if (trimmed === "") throw new Error("Name cannot be empty");
    this.#name = trimmed;
  }

  get age() {
    return this.#age;
  }
  set age(value) {
    if (!Number.isInteger(value) || value < 0 || value > 150) {
      throw new RangeError(`Invalid age: ${value}`);
    }
    this.#age = value;
  }
}

const asha = new Person("  Asha ", 21);
console.log(asha.name, asha.age);   // Asha 21
asha.age = 22;
try {
  asha.age = "22";                  // wrong type — caught only because we check it ourselves
} catch (e) {
  console.log(e.message);           // Invalid age: 22
}
```

**TypeScript**
```ts
class Person {
  private _name = "";
  private _age = 0;

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }

  get name(): string {
    return this._name;
  }
  set name(value: string) {
    const trimmed = value.trim();
    if (trimmed === "") throw new Error("Name cannot be empty");
    this._name = trimmed;
  }

  get age(): number {
    return this._age;
  }
  set age(value: number) {
    if (!Number.isInteger(value) || value < 0 || value > 150) {
      throw new RangeError(`Invalid age: ${value}`);
    }
    this._age = value;
  }
}

const asha = new Person("  Asha ", 21);
console.log(asha.name, asha.age);   // Asha 21
asha.age = 22;
// asha.age = "22";                 // ❌ Type 'string' is not assignable to type 'number'.
try {
  asha.age = -5;                    // right type, wrong range — still a runtime check
} catch (e) {
  console.log((e as Error).message);   // Invalid age: -5
}
// asha._age;                       // ❌ Property '_age' is private and only accessible within class 'Person'.
```

**What changed:** the setter's parameter type rejects wrong **types** before running; rules like "0 to 150" still need code. `private _age` hides the backing field from the compiler only — use `#age` (as in the JS) for runtime privacy.

## 2. Computed getter, no setter

**JavaScript**
```js
"use strict";
class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  get area() {
    return this.width * this.height;
  }
}

const r = new Rectangle(10, 5);
console.log(r.area);         // 50
r.width = 4;
console.log(r.area);         // 20 — always up to date
try {
  r.area = 100;
} catch (e) {
  console.log(e.message);    // Cannot set property area of #<Rectangle> which has only a getter
}
try {
  r.area();
} catch (e) {
  console.log(e.message);    // r.area is not a function
}
```

**TypeScript**
```ts
class Rectangle {
  constructor(public width: number, public height: number) {}

  get area(): number {
    return this.width * this.height;
  }
}

const r = new Rectangle(10, 5);
console.log(r.area);         // 50
r.width = 4;
console.log(r.area);         // 20
// r.area = 100;             // ❌ Cannot assign to 'area' because it is a read-only property.
// r.area();                 // ❌ This expression is not callable.
```

**What changed:** both mistakes — assigning to a getter-only property and calling it like a method — are compile errors instead of runtime `TypeError`s (or silent no-ops in sloppy JS).

## 3. One accessor backed by two fields

**JavaScript**
```js
class Contact {
  #first;
  #last;

  constructor(first, last) {
    this.#first = first;
    this.#last = last;
  }

  get fullName() {
    return `${this.#first} ${this.#last}`;
  }
  set fullName(value) {
    const parts = value.trim().split(/\s+/);
    if (parts.length < 2) throw new Error("Need first and last name");
    this.#first = parts[0];
    this.#last = parts.slice(1).join(" ");
  }
}

const c = new Contact("Ravi", "Kumar");
c.fullName = "Ravi Shankar Kumar";
console.log(c.fullName);     // Ravi Shankar Kumar
try {
  c.fullName = 42;
} catch (e) {
  console.log(e.message);    // value.trim is not a function
}
```

**TypeScript**
```ts
class Contact {
  constructor(private first: string, private last: string) {}

  get fullName(): string {
    return `${this.first} ${this.last}`;
  }
  set fullName(value: string) {
    const parts = value.trim().split(/\s+/);
    if (parts.length < 2) throw new Error("Need first and last name");
    this.first = parts[0]!;
    this.last = parts.slice(1).join(" ");
  }
}

const c = new Contact("Ravi", "Kumar");
c.fullName = "Ravi Shankar Kumar";
console.log(c.fullName);     // Ravi Shankar Kumar
// c.fullName = 42;          // ❌ Type 'number' is not assignable to type 'string'.
```

**What changed:** the `value: string` annotation means the setter body can safely call string methods — no defensive `String(value)` needed.

## 4. Different visibility for get and set

**JavaScript** — no per-accessor visibility; expose only a getter and change the value through a method
```js
class Account {
  #balance = 0;

  get balance() {
    return this.#balance;
  }

  deposit(amount) {
    this.#balance += amount;
  }
}

const a = new Account();
a.deposit(500);
console.log(a.balance);      // 500
```

**TypeScript** — public getter, private setter
```ts
class Account {
  private _balance = 0;

  get balance(): number {
    return this._balance;
  }
  private set balance(value: number) {
    this._balance = value;
  }

  deposit(amount: number): void {
    this.balance += amount;  // ✅ the private setter is usable inside the class
  }
}

const a = new Account();
a.deposit(500);
console.log(a.balance);      // 500
// a.balance = 1000;         // ❌ Property 'balance' is private and only accessible within class 'Account'.

// class Bad { private get x(): number { return 1; } set x(v: number) {} }   // ❌ A get accessor must be at least as accessible as the setter
```

**What changed:** TS lets the getter and setter have different modifiers (getter at least as visible as the setter). Like all TS modifiers this is compile-time only — the compiled setter is public.

## 5. Setter that accepts more types than the getter returns

**JavaScript** — the setter accepts anything; convert by hand
```js
class Thermostat {
  #celsius = 20;

  get celsius() {
    return this.#celsius;
  }
  set celsius(value) {
    this.#celsius = typeof value === "string" ? parseFloat(value) : value;
  }
}

const th = new Thermostat();
th.celsius = "22.5";
console.log(th.celsius, typeof th.celsius);   // 22.5 number
th.celsius = true;                            // nothing stops this
console.log(th.celsius);                      // true
```

**TypeScript** (5.1+)
```ts
class Thermostat {
  #celsius = 20;

  get celsius(): number {
    return this.#celsius;
  }
  set celsius(value: number | string) {
    this.#celsius = typeof value === "string" ? parseFloat(value) : value;
  }
}

const th = new Thermostat();
th.celsius = "22.5";
const reading: number = th.celsius;   // reading always gives a number
console.log(reading);                 // 22.5
// th.celsius = true;                 // ❌ Type 'boolean' is not assignable to type 'string | number'.
```

**What changed:** TS describes both directions separately: what you may **write** (`number | string`) and what you will **read** (`number`).

## 6. Gotcha: infinite recursion

**JavaScript**
```js
class Bad {
  set name(value) {
    this.name = value;       // calls the setter again… forever
  }
}

try {
  new Bad().name = "Asha";
} catch (e) {
  console.log(e.constructor.name);   // RangeError
}
```

**TypeScript** — compiles without complaint; the fix is the same as in JS
```ts
class Bad {
  set name(value: string) {
    this.name = value;       // no compile error — still a stack overflow at runtime
  }
}

class Good {
  #name = "";
  get name(): string {
    return this.#name;
  }
  set name(value: string) {
    this.#name = value;      // store in a differently named field
  }
}

const g = new Good();
g.name = "Asha";
console.log(g.name);         // Asha
console.log(typeof Bad);     // function
```

**What changed:** nothing — TS does not detect this. Always store into a separate backing field (`#name` / `_name`).

## 7. Accessors in object literals

**JavaScript**
```js
"use strict";
const counter = {
  _count: 0,
  get doubled() {
    return this._count * 2;
  },
  increment() {
    this._count++;
  },
};

counter.increment();
console.log(counter.doubled);   // 2
try {
  counter.doubled = 10;
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
```

**TypeScript**
```ts
const counter = {
  _count: 0,
  get doubled(): number {
    return this._count * 2;      // `this` is typed as the object literal
  },
  increment(): void {
    this._count++;
  },
};

counter.increment();
console.log(counter.doubled);   // 2
// counter.doubled = 10;        // ❌ Cannot assign to 'doubled' because it is a read-only property.
```

**What changed:** TS infers a getter-only property in an object literal as `readonly`, and types `this` inside its methods.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Run code on read / write | `get x()` / `set x(v)` | same, with `: Type` on both |
| Hide the backing field | `#x` (enforced) | `#x` (enforced) or `private _x` (compile-time) |
| Reject wrong types | `typeof` checks in the setter | the setter's parameter type |
| Reject bad values (ranges) | throw in the setter | throw in the setter (same) |
| Read-only from outside | getter only → `TypeError` at runtime | getter only → compile error |
| Public read, private write | getter + method | `get x()` + `private set x()` |
| Infinite-recursion bug | stack overflow at runtime | stack overflow at runtime (not detected) |
