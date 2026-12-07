# Access Modifiers in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/what-are-access-modifiers-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Access modifiers control **who can see / use** a class member → **encapsulation**: hide internal data, expose a small safe API, protect invariants (e.g. balance never negative).
- JavaScript has **no `public` / `private` / `protected` keywords** (those are TypeScript). What JS actually gives you:

| "Modifier" | Syntax | Inside class | Subclass | Outside | Enforced by |
|---|---|---|---|---|---|
| Public (default) | `name`, `greet()` | ✅ | ✅ | ✅ | — |
| Private (ES2022) | `#pin`, `#check()` | ✅ | ❌ | ❌ | the JS engine |
| "Protected" convention | `_speed` | ✅ | ✅ | ✅ (!) | nobody — just a naming hint |
| Static | `static count`, `static #secret` | via class name | ✅ (inherited) | via class name | — (it's *where* it lives, not visibility) |

- **Public**: everything is public unless you add `#`.
- **Private `#`**: real, hard privacy. Reading `obj.#pin` outside the class is a **SyntaxError** — the file won't even run. Not visible in `Object.keys`, `JSON.stringify`, or `obj["#pin"]`. Works on fields, methods, getters/setters, and statics.
- **Subclasses can't touch the parent's `#` members** — they must use public/`_` methods the parent provides.
- **`_underscore`**: the article calls this "protected", but JS has no protected — `_speed` is a **normal public property**; the underscore only says "please don't use from outside" (correcting the article).
- Check if an object has a private field: `#field in obj` (ES2022, my addition) — handy for safe `equals()` / brand checks.
- Old-school privacy before `#`: **closures** (variables in the constructor scope) (my addition).
- History (my addition): ES2015 added classes; `#private` fields/methods and `static` fields came in **ES2022**.
- TypeScript's `private`/`protected` are compile-time only → [TS Access Modifiers](../../../typescript/geeksforgeeks-notes/03-classes-and-oop/02-access-modifiers.md).

## Example
```js
class Vehicle {
  static #registry = 0;                 // private static
  static wheelsByType = { car: 4, bike: 2 };  // public static

  #id;                                  // private field (must be declared in the body)
  _speed = 0;                           // "protected" by convention only

  constructor(name) {
    if (new.target === Vehicle) throw new TypeError("Use a subclass");
    this.name = name;                   // public
    this.#id = ++Vehicle.#registry;
  }

  #log(msg) {                           // private method
    return `[#${this.#id}] ${msg}`;
  }

  accelerate(by) {
    this._speed += by;
    return this.#log(`${this.name} at ${this._speed} km/h`);
  }

  get id() {                            // public read-only view of a private field
    return this.#id;
  }

  static isVehicle(obj) {
    return #id in obj;                  // brand check
  }

  static get total() {
    return Vehicle.#registry;
  }
}

class Car extends Vehicle {
  boost() {
    this._speed *= 2;                   // ✅ convention lets subclasses use _speed
    // return this.#id;                 // ❌ SyntaxError: Private field '#id' must be declared in an enclosing class
    return `${this.name} boosted to ${this._speed}`;
  }
}

const car = new Car("Asha's car");
console.log(car.accelerate(40));        // [#1] Asha's car at 40 km/h
console.log(car.boost());               // Asha's car boosted to 80
console.log(car.id);                    // 1
console.log(car.name);                  // Asha's car (public)
console.log(car._speed);                // 80  ← "protected" is still readable outside!
console.log(Object.keys(car));          // [ '_speed', 'name' ]  (no #id)
console.log(JSON.stringify(car));       // {"_speed":80,"name":"Asha's car"}
console.log(car["#id"]);                // undefined (not a normal property)
console.log(Vehicle.isVehicle(car), Vehicle.isVehicle({}));   // true false
console.log(Vehicle.total, Vehicle.wheelsByType.car);         // 1 4
console.log(car.total);                 // undefined (static lives on the class)
// console.log(car.#id);                // ❌ SyntaxError: Private field '#id' must be declared in an enclosing class
// new Vehicle("plain");                // ❌ TypeError: Use a subclass

// private methods can't be borrowed by other objects
const fake = { name: "fake", _speed: 0 };
// Vehicle.prototype.accelerate.call(fake, 10);   // ❌ TypeError: Receiver must be an instance of class Vehicle

// closure-based privacy (pre-ES2022 style)
function createWallet(owner) {
  let balance = 0;                      // only reachable through the returned functions
  return {
    owner,
    add(amount) {
      balance += amount;
      return balance;
    },
  };
}
const wallet = createWallet("Ravi");
wallet.add(300);
console.log(wallet.add(200), wallet.balance);   // 500 undefined
```

## Common mistakes / gotchas
- Writing `private`/`protected`/`public` in a `.js` file → SyntaxError: `private balance = 0;` is TypeScript syntax, not JavaScript (my addition).
- Using `this.#x = 1` in the constructor without declaring `#x;` in the class body → SyntaxError. Private fields must be **declared**.
- Trusting `_name` to protect data — anyone can read and overwrite it.
- `#` members are **not inherited-accessible**: a subclass with its own `#id` gets a separate field, not the parent's.
- Proxies and `structuredClone` don't carry `#` fields — wrapping a class instance in a `Proxy` can break private access (`TypeError`) (my addition).
- The article shows the `#name` error *after* earlier output — in reality accessing `obj.#x` outside the class is an **early SyntaxError**, so nothing in the file runs.

## My doubts / to revisit
- [ ] `#private` vs closures vs `WeakMap` for privacy — trade-offs (memory, debugging, inheritance)
- [ ] How TS `private` compiles vs JS `#` — compare with [TS Access Modifiers](../../../typescript/geeksforgeeks-notes/03-classes-and-oop/02-access-modifiers.md)
