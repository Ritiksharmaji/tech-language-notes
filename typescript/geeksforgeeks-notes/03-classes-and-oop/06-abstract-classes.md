# Abstract Classes in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-are-abstract-classes-in-typescript/
**Date studied:** 2026-12-07

## Key points
- An `abstract class` is a **base class meant only to be extended** — you can't create it with `new`.
- It can mix two kinds of members:

| Kind | Has a body? | Subclass must… |
|---|---|---|
| `abstract` method / property | ❌ only a signature | implement it (if the subclass is concrete) |
| normal (concrete) method / property | ✅ | nothing — it's inherited, can be overridden |

- Can have a constructor, fields, access modifiers, `static` members — everything a normal class has.
- `abstract` members can only appear inside an `abstract class`.
- Concrete methods can **call** abstract ones → the base class defines the flow, subclasses fill in the details ("template method" pattern) (my addition).
- **Polymorphism**: a variable typed as the abstract class can hold any subclass instance, e.g. `const shapes: Shape[]`.
- A subclass that doesn't implement every abstract member must itself be declared `abstract` (my addition — GfG says subclasses "must" implement; that's only true for concrete ones).
- Unlike interfaces, abstract classes **exist at runtime** → `instanceof` works, and they can hold shared code and `protected` members (my addition).
- Abstract members can be `protected abstract` but **not** `private abstract` (subclasses couldn't see them) (my addition).
- `abstract new () => T` constructor types let a function accept "any concrete subclass" (my addition, TS 4.2+).

### Abstract class vs interface (my addition)
| | Abstract class | Interface |
|---|---|---|
| Shared code | ✅ | ❌ |
| Constructor / fields | ✅ | ❌ |
| `protected` members | ✅ | ❌ |
| Exists at runtime / `instanceof` | ✅ | ❌ |
| How many per class | `extends` one | `implements` many |

## Example
```ts
abstract class Shape {
  constructor(protected readonly label: string) {}

  abstract area(): number;            // no body — each shape decides
  abstract readonly sides: number;    // abstract property

  // concrete method that relies on the abstract ones
  describe(): string {
    return `${this.label}: ${this.sides} sides, area ${this.area().toFixed(2)}`;
  }
}

// const s = new Shape("x");  // ❌ Cannot create an instance of an abstract class

class Square extends Shape {
  readonly sides = 4;
  constructor(private size: number) {
    super("square");
  }
  area(): number {
    return this.size ** 2;
  }
}

class Circle extends Shape {
  readonly sides = 0;
  constructor(private radius: number) {
    super("circle");
  }
  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

// class Blob extends Shape {}   // ❌ Non-abstract class 'Blob' does not implement inherited abstract member 'area' ...

const shapes: Shape[] = [new Square(3), new Circle(5)];
shapes.map((s) => s.describe());
// ["square: 4 sides, area 9.00", "circle: 0 sides, area 78.54"]
shapes[0] instanceof Shape;   // true — abstract classes exist at runtime

// template-method pattern + protected abstract + partial (abstract) subclass
abstract class Report {
  generate(): string {
    return [this.header(), this.body(), "-- end --"].join("\n");
  }
  protected header(): string {
    return "REPORT";
  }
  protected abstract body(): string;
}

abstract class StudentReport extends Report {      // still abstract — body() not implemented yet
  protected override header(): string {
    return `STUDENT REPORT: ${this.studentName()}`;
  }
  protected abstract studentName(): string;
}

class AshaReport extends StudentReport {
  protected studentName(): string {
    return "Asha";
  }
  protected body(): string {
    return "Maths: 92, Science: 88";
  }
}
new AshaReport().generate();
// "STUDENT REPORT: Asha\nMaths: 92, Science: 88\n-- end --"
// new StudentReport();        // ❌ Cannot create an instance of an abstract class

// accepting "any concrete subclass" as a constructor
function build(Ctor: new (n: number) => Shape, n: number): Shape {
  return new Ctor(n);
}
build(Square, 2).area();   // 4
// build(Shape, 2);        // ❌ Cannot assign an abstract constructor type to a non-abstract constructor type

function nameOf(Ctor: abstract new (...args: never[]) => Shape): string {
  return Ctor.name;
}
nameOf(Shape);   // "Shape" — abstract constructors allowed here
```

## Common mistakes / gotchas
- Trying `new AbstractClass()` ❌ — create a concrete subclass instead.
- Giving an `abstract` method a body ❌ — "Method 'area' cannot have an implementation because it is marked abstract."
- Declaring `abstract` members in a normal class ❌ — the class itself must be `abstract`.
- `private abstract` ❌ — use `protected abstract`.
- Forgetting `super(...)` in the subclass constructor when the abstract base has a constructor with parameters.
- The implementing method can be **more** visible than the abstract one (`protected` → `public`) but not less (my addition).
- Reaching for an abstract class when there's no shared code — an interface is lighter → see [Implementing Interfaces](05-implementing-interfaces.md).
- GfG's code blocks are labelled "JavaScript", but `abstract` is TS-only — JS has no abstract classes (the keyword is erased; the class becomes a normal class at runtime).

## My doubts / to revisit
- [ ] Abstract class + interface together: `abstract class Base implements I` — leaving some interface members abstract
- [ ] Calling abstract methods from the constructor — why it's risky (subclass fields aren't initialized yet; see [Classes](01-classes.md))
