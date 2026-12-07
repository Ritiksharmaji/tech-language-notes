# Access Modifiers in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/access-modifiers-in-typescript/
**Date studied:** 2026-12-07

## Key points
- Access modifiers decide **where** a class member (property or method) can be used → helps **encapsulation** (hide internals, expose a small public surface).
- Three modifiers:

| Modifier | Inside the class | Inside a subclass | Outside (on an instance) |
|---|---|---|---|
| `public` (default) | ✅ | ✅ | ✅ |
| `protected` | ✅ | ✅ | ❌ |
| `private` | ✅ | ❌ | ❌ |

- No modifier written = `public`.
- Private data is usually exposed through a method or getter, e.g. `getBalance()` — see [Getters & Setters](04-getters-and-setters.md).
- Modifiers work on constructor **parameter properties** too: `constructor(private pin: string) {}`.
- `readonly` is **not** an access modifier — it controls *writing*, not *visibility*, and can be combined: `public readonly id` → see [Readonly Properties](03-readonly-properties.md).
- These checks are **compile-time only** (my addition). After compiling, `private`/`protected` members are ordinary JS properties — anyone can still read them at runtime.
- For **real runtime privacy** use JavaScript's `#field` syntax (my addition):

| | `private x` | `#x` |
|---|---|---|
| Checked by | TypeScript compiler | JavaScript engine |
| Hidden at runtime | ❌ | ✅ |
| Escape hatch `obj["x"]` | works | impossible |
| Can be on params (`constructor(#x)`) | ✅ (`private x`) | ❌ |

- Modifiers can also go on methods and `static` members, and on constructors: a `private constructor()` blocks `new` from outside — used for singletons/factories (my addition).

## Example
```ts
class Employee {
  public name: string;           // same as writing just `name: string`
  protected department: string;
  private salary: number;
  #pin: string;                  // real JS private field

  constructor(name: string, department: string, salary: number, pin: string) {
    this.name = name;
    this.department = department;
    this.salary = salary;
    this.#pin = pin;
  }

  getSalary(): number {
    return this.salary;          // ✅ private is fine inside the class
  }

  checkPin(input: string): boolean {
    return input === this.#pin;
  }
}

class Manager extends Employee {
  describe(): string {
    return `${this.name} manages ${this.department}`;  // ✅ protected visible in subclass
    // return `${this.salary}`;  // ❌ Property 'salary' is private and only accessible within class 'Employee'
  }
}

const asha = new Manager("Asha", "Sales", 90000, "4321");
asha.name;              // ✅ "Asha"
asha.describe();        // "Asha manages Sales"
asha.getSalary();       // 90000
asha.checkPin("4321");  // true
// asha.department;     // ❌ Property 'department' is protected
// asha.salary;         // ❌ Property 'salary' is private
// asha.#pin;           // ❌ Property '#pin' is not accessible outside class 'Employee'

// escape hatch: TS allows bracket access to `private` (shows it's compile-time only)
const leaked = asha["salary"];  // 90000 — no error!

// parameter properties with modifiers
class Wallet {
  constructor(public owner: string, private balance: number) {}

  spend(amount: number): boolean {
    if (amount > this.balance) return false;
    this.balance -= amount;
    return true;
  }
}
const w = new Wallet("Ravi", 500);
w.spend(200);   // true

// private constructor → controlled creation
class Config {
  private static instance: Config | undefined;
  private constructor(public readonly env: string) {}

  static get(): Config {
    if (Config.instance === undefined) Config.instance = new Config("dev");
    return Config.instance;
  }
}
Config.get().env;   // "dev"
// new Config("prod"); // ❌ Constructor of class 'Config' is private
```

## Common mistakes / gotchas
- Thinking `private` hides data at runtime — it doesn't. `obj["salary"]`, `console.log(obj)` and `JSON.stringify(obj)` all show it. Use `#field` when it matters.
- `protected` members are visible in subclasses, but **not** through an instance from outside — `asha.department` fails even though `asha` is a `Manager`.
- A subclass can make an inherited member *more* visible (`protected` → `public`) but not *less* (`public` → `private`) (my addition).
- Two classes with the same shape are compatible structurally — **unless** they have `private`/`protected` members; then only the same class (or subclasses) count (my addition).
- Mixing styles (`private` for some fields, `#` for others) in one class is confusing — pick one per project.

## My doubts / to revisit
- [ ] When to prefer `#private` over `private` in real projects (and the downlevel cost for old targets)
- [ ] `protected` on a constructor — what does it allow? (compare with [Abstract Classes](06-abstract-classes.md))
