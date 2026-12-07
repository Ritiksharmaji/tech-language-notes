# Implementing Interfaces in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/how-to-use-interface-with-class-in-typescript/
**Date studied:** 2026-12-07

## Key points
- An interface is a **contract**: a list of properties and methods (names + types) with no code.
- `class X implements I` tells TS: "check that `X` provides **everything** `I` requires". Missing or wrongly typed members → compile error.
- A class can implement **several** interfaces: `class X implements A, B, C`.
- A class can `extends` one class **and** `implements` interfaces at the same time: `class X extends Base implements A, B` (my addition).
- `implements` only **checks** — it does **not** copy any code or types into the class (my addition). You still write every member, with its own type annotations.
- Interfaces are erased at compile time — no `instanceof MyInterface` at runtime (my addition).
- Interfaces describe the **public instance side** only: you can't require `private`/`protected` members or `static` members/constructors through `implements` (my addition).
- Benefit: code can depend on the interface instead of a concrete class → any class that fits can be swapped in (polymorphism).

| | `implements Interface` | `extends Class` |
|---|---|---|
| How many | many | one |
| Gives you code | ❌ only a check | ✅ inherits methods/properties |
| Exists at runtime | ❌ | ✅ |
| Can hold private/protected members | ❌ | ✅ |

## Example
```ts
interface Shape {
  readonly name: string;
  area(): number;
}

interface Colored {
  color: string;
}

interface Printable {
  print(): string;
  describe?(): string;          // optional member — class may skip it
}

// one interface
class Rectangle implements Shape {
  readonly name = "rectangle";
  constructor(public width: number, public height: number) {}

  area(): number {
    return this.width * this.height;
  }
}

// several interfaces
class Circle implements Shape, Colored, Printable {
  readonly name = "circle";
  constructor(public radius: number, public color: string) {}

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  print(): string {
    return `${this.color} ${this.name}, area ${this.area().toFixed(2)}`;
  }
}

// missing member → error
// class Triangle implements Shape {   // ❌ Class 'Triangle' incorrectly implements interface 'Shape'.
//   readonly name = "triangle";        //    Property 'area' is missing in type 'Triangle'
// }

// code that only knows about the interface
function totalArea(shapes: Shape[]): number {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}
const shapes: Shape[] = [new Rectangle(5, 10), new Circle(1, "red")];
totalArea(shapes);   // 53.14…

// extends + implements together
class Animal {
  constructor(public name: string) {}
  move(): string {
    return `${this.name} moves`;
  }
}

interface Pet {
  owner: string;
  greetOwner(): string;
}

class Dog extends Animal implements Pet {
  constructor(name: string, public owner: string) {
    super(name);
  }
  greetOwner(): string {
    return `${this.name} wags at ${this.owner}`;
  }
}
const d = new Dog("Bruno", "Asha");
d.move();          // "Bruno moves" (inherited)
d.greetOwner();    // "Bruno wags at Asha"

// implements does NOT type the parameters for you
interface Checker {
  check(value: string): boolean;
}
class LengthChecker implements Checker {
  check(value: string): boolean {   // must still write `: string` — otherwise `value` is implicitly any
    return value.length > 3;
  }
}

// structural typing: no `implements` needed to be used as a Shape
const square = { name: "square", area: () => 16 };
totalArea([square]);   // ✅ it has the right shape

// runtime check must use a type guard, not instanceof
function isPrintable(x: object): x is Printable {
  return "print" in x && typeof (x as Printable).print === "function";
}
const items: object[] = [new Circle(2, "blue"), new Rectangle(1, 1)];
items.filter(isPrintable).map((p) => p.print());
// items[0] instanceof Printable;   // ❌ 'Printable' only refers to a type, but is being used as a value here
```

## Common mistakes / gotchas
- Expecting `implements` to give the class its types — parameters in methods are **not** inferred from the interface; without annotations you get implicit `any` errors under `--strict`.
- Confusing `implements` (check only) with `extends` (real inheritance). Interfaces have no code to inherit.
- `instanceof SomeInterface` doesn't work — interfaces don't exist at runtime. Use a type guard (`in` checks) or an abstract class instead → see [Abstract Classes](06-abstract-classes.md).
- Interfaces can't declare `private`/`protected` members — those are class-only → see [Access Modifiers](02-access-modifiers.md).
- A `readonly` property in an interface can be implemented as a normal **writable** property in the class — `implements` only checks that it can be read; the class decides (my addition).
- The GfG code blocks are tagged "JavaScript", but `interface`/`implements` are TS-only.

## My doubts / to revisit
- [ ] Interface vs abstract class — when to choose which (see [Abstract Classes](06-abstract-classes.md))
- [ ] Describing the **static/constructor side** of a class with an interface (`new (...args) => T`)
