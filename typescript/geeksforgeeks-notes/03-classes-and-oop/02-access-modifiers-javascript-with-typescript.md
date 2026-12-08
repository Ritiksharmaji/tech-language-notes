# Access Modifiers — JavaScript vs TypeScript

> Companion to [02-access-modifiers.md](02-access-modifiers.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

The key difference: JavaScript's `#private` is enforced **by the engine at runtime**; TypeScript's `public` / `protected` / `private` are checked **by the compiler only** and vanish from the JS output.

| | JavaScript | TypeScript |
|---|---|---|
| Public (default) | every normal property | every member, or write `public` |
| Class-only | `#field` / `#method()` — real runtime privacy | `private` (compile-time) — or the same `#field` |
| Class + subclasses | ❌ no keyword — `_name` naming convention only | `protected` (compile-time) |
| On constructor parameters | ❌ | ✅ `constructor(private pin: string)` |
| Block `new` from outside | throw inside the constructor | `private constructor` |
| Visible in `Object.keys` / `JSON.stringify` | `#field`: no | `private x`: **yes** (it's a normal property) |

## 1. Public by default

**JavaScript**
```js
class Employee {
  constructor(name) {
    this.name = name;   // every normal property is public
  }
}

const asha = new Employee("Asha");
asha.name = "Asha R";
console.log(asha.name);   // Asha R
```

**TypeScript**
```ts
class Employee {
  public name: string;   // same as writing just `name: string`

  constructor(name: string) {
    this.name = name;
  }
}

const asha = new Employee("Asha");
asha.name = "Asha R";
console.log(asha.name);   // Asha R
```

**What changed:** nothing at runtime. `public` is only documentation — leaving it out means the same thing.

## 2. Private: `#field` vs `private`

**JavaScript** — `#` makes a field truly private
```js
class Employee {
  #salary;

  constructor(name, salary) {
    this.name = name;
    this.#salary = salary;
  }

  getSalary() {
    return this.#salary;
  }
}

const asha = new Employee("Asha", 90000);
console.log(asha.getSalary());   // 90000
console.log(asha.salary);        // undefined — #salary is not a normal property
// asha.#salary;                 // SyntaxError — can't even be written outside the class
```

**TypeScript** — `private` (compiler) or `#` (engine)
```ts
class Employee {
  private salary: number;
  #pin: string;

  constructor(public name: string, salary: number, pin: string) {
    this.salary = salary;
    this.#pin = pin;
  }

  getSalary(): number {
    return this.salary;          // ✅ fine inside the class
  }

  checkPin(input: string): boolean {
    return input === this.#pin;
  }
}

const asha = new Employee("Asha", 90000, "4321");
console.log(asha.getSalary(), asha.checkPin("4321"));   // 90000 true
// asha.salary;                  // ❌ Property 'salary' is private and only accessible within class 'Employee'.
// asha.#pin;                    // ❌ Property '#pin' is not accessible outside class 'Employee' because it has a private identifier.
```

**What changed:** TS gives you a second kind of privacy, `private`, which is just a compiler check. `#pin` works the same in both languages.

## 3. Protected (class + subclasses)

**JavaScript** — no `protected`; an `_` prefix is only a "please don't touch" convention. `#fields` are **not** visible in subclasses either.
```js
class Employee {
  constructor(name, department) {
    this.name = name;
    this._department = department;   // "_" = internal, by convention only
  }
}

class Manager extends Employee {
  describe() {
    return `${this.name} manages ${this._department}`;
  }
}

const asha = new Manager("Asha", "Sales");
console.log(asha.describe());     // Asha manages Sales
console.log(asha._department);    // Sales — the convention is not enforced
```

**TypeScript**
```ts
class Employee {
  constructor(public name: string, protected department: string, private salary: number) {}
}

class Manager extends Employee {
  describe(): string {
    return `${this.name} manages ${this.department}`;   // ✅ protected visible in subclass
  }

  // pay(): number { return this.salary; }            // ❌ Property 'salary' is private and only accessible within class 'Employee'.
}

const asha = new Manager("Asha", "Sales", 90000);
console.log(asha.describe());     // Asha manages Sales
// asha.department;               // ❌ Property 'department' is protected and only accessible within class 'Employee' and its subclasses.
```

**What changed:** TS adds a real (compile-time) middle level. JS has nothing between "public" and "`#` class-only".

## 4. Compile-time only: what's left at runtime

**JavaScript** — `#pin` is hidden from every reflection tool
```js
class Wallet {
  #pin = "4321";

  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }
}

const w = new Wallet("Ravi", 500);
console.log(Object.keys(w));      // [ 'owner', 'balance' ]
console.log(JSON.stringify(w));   // {"owner":"Ravi","balance":500}
console.log(w["#pin"]);           // undefined — there is no property with that name
```

**TypeScript** — `private balance` is still an ordinary property after compiling
```ts
class Wallet {
  #pin = "4321";

  constructor(public owner: string, private balance: number) {}
}

const w = new Wallet("Ravi", 500);
console.log(Object.keys(w));      // [ 'owner', 'balance' ]
console.log(JSON.stringify(w));   // {"owner":"Ravi","balance":500}
console.log(w["balance"]);        // 500 — bracket access skips the private check
// w.balance;                     // ❌ Property 'balance' is private and only accessible within class 'Wallet'.
```

**What changed:** `private` disappears in the JS output — `Object.keys`, `JSON.stringify`, `console.log` and `obj["x"]` all see it. Use `#field` when the data must really be hidden.

## 5. Modifiers on constructor parameters

**JavaScript**
```js
class Wallet {
  #balance;

  constructor(owner, balance) {
    this.owner = owner;
    this.#balance = balance;
  }

  spend(amount) {
    if (amount > this.#balance) return false;
    this.#balance -= amount;
    return true;
  }
}

const w = new Wallet("Ravi", 500);
console.log(w.spend(200), w.spend(400));   // true false
```

**TypeScript**
```ts
class Wallet {
  constructor(public owner: string, private balance: number) {}

  spend(amount: number): boolean {
    if (amount > this.balance) return false;
    this.balance -= amount;
    return true;
  }
}

const w = new Wallet("Ravi", 500);
console.log(w.spend(200), w.spend(400));   // true false
// class Purse { constructor(#cash: number) {} }   // ❌ Private identifiers cannot be used as parameters.
```

**What changed:** `public` / `private` / `protected` / `readonly` on a parameter declare and assign the property in one step. `#` names can't be used there — declare the `#field` in the body.

## 6. Private constructor (controlled creation)

**JavaScript** — no private constructor; guard it with a private static flag
```js
class Config {
  static #instance;
  static #creating = false;

  constructor(env) {
    if (!Config.#creating) throw new TypeError("Use Config.get()");
    this.env = env;
  }

  static get() {
    if (Config.#instance === undefined) {
      Config.#creating = true;
      Config.#instance = new Config("dev");
      Config.#creating = false;
    }
    return Config.#instance;
  }
}

console.log(Config.get().env);                // dev
console.log(Config.get() === Config.get());   // true
try {
  new Config("prod");
} catch (e) {
  console.log(e.message);                     // Use Config.get()
}
```

**TypeScript**
```ts
class Config {
  private static instance: Config | undefined;

  private constructor(public readonly env: string) {}

  static get(): Config {
    if (Config.instance === undefined) Config.instance = new Config("dev");
    return Config.instance;
  }
}

console.log(Config.get().env);                // dev
console.log(Config.get() === Config.get());   // true
// new Config("prod");                        // ❌ Constructor of class 'Config' is private and only accessible within the class declaration.
```

**What changed:** one keyword instead of a hand-written guard — but it is a compile-time check only; the compiled constructor is a normal one.

## 7. Changing visibility in a subclass

**JavaScript** — a subclass can't see the parent's `#field`; the parent has to offer a method
```js
class Base {
  #code = "S1";

  getCode() {
    return this.#code;
  }
}

class Open extends Base {
  get code() {
    return this.getCode();   // `this.#code` here would be a SyntaxError
  }
}

console.log(new Open().code);   // S1
```

**TypeScript** — a subclass may make a member **more** visible, never less
```ts
class Base {
  protected code = "S1";
}

class Open extends Base {
  public override code = "S1";          // ✅ protected → public
}

// class Closed extends Base { private override code = "S1"; }   // ❌ Class 'Closed' incorrectly extends base class 'Base'.

console.log(new Open().code);   // S1
```

**What changed:** TS checks that a subclass doesn't hide something the parent made available. JS has only "public" or "`#` this-class-only".

## 8. Private members and "same shape" objects

**JavaScript** — `#field` gives a built-in brand check; a lookalike object fails
```js
class Wallet {
  #balance;

  constructor(balance) {
    this.#balance = balance;
  }

  static isWallet(x) {
    return #balance in x;    // ES2022 private brand check
  }

  sameBalance(other) {
    return this.#balance === other.#balance;
  }
}

const real = new Wallet(500);
const fake = { balance: 500 };
console.log(Wallet.isWallet(real), Wallet.isWallet(fake));   // true false
try {
  real.sameBalance(fake);
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
```

**TypeScript** — same-shape classes are interchangeable **unless** they have `private` / `protected` members
```ts
class PublicA { constructor(public balance: number) {} }
class PublicB { constructor(public balance: number) {} }
const ok: PublicA = new PublicB(1);         // ✅ same shape is enough

class PrivateA { constructor(private balance: number) {} }
class PrivateB { constructor(private balance: number) {} }
// const bad: PrivateA = new PrivateB(1);   // ❌ Type 'PrivateB' is not assignable to type 'PrivateA'.

console.log(ok.balance);   // 1
```

**What changed:** normally TS compares classes by shape, but a `private` / `protected` member ties the type to the class that declared it. JS's `#field` does the same thing at runtime.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| Public member | normal property | default / `public` |
| Hide from outside (enforced) | `#field` | `#field` |
| Hide from outside (checked only) | — | `private field` |
| Visible to subclasses only | `_field` convention | `protected field` |
| Declare + assign in constructor | assign by hand | `constructor(private x: T)` |
| Singleton / factory only | throw in constructor | `private constructor` |
| Is it the real class? | `#field in obj` | `private` members make the type nominal |
