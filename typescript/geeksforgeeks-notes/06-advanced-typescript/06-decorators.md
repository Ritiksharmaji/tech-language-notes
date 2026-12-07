# Decorators in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-decorators/
**Date studied:** 2026-12-07

## Key points
- A decorator is a **function you attach with `@name`** to a class or class member to add behaviour (logging, timing, validation, registration) without editing the member's body.
- Can decorate: **classes, methods, getters/setters, fields, and `accessor` fields**. Not plain functions and (in the standard version) **not parameters**.
- **TypeScript 5.0+ supports the standard (TC39 stage 3) decorators** — no compiler flag needed. These are the ones to learn.

### Standard decorator signature
- Every decorator gets **two arguments**: `(value, context)`.
  - `value` — the thing being decorated (the class, the method, the getter…; `undefined` for fields).
  - `context` — an object describing it: `kind`, `name`, `static`, `private`, `addInitializer()`, `metadata`.
- It may **return a replacement** (e.g. a wrapped method) or return nothing to keep the original.

| Decorates | `value` | `context` type | Can return |
|---|---|---|---|
| class | the class | `ClassDecoratorContext` | a new class (subclass) |
| method | the method | `ClassMethodDecoratorContext` | a replacement method |
| getter / setter | the accessor fn | `ClassGetterDecoratorContext` / `ClassSetterDecoratorContext` | a replacement fn |
| field | `undefined` | `ClassFieldDecoratorContext` | a function that transforms the **initial value** |
| `accessor` field (my addition) | `{ get, set }` | `ClassAccessorDecoratorContext` | `{ get?, set?, init? }` |

### Decorator factories
- A **function that returns a decorator**, so you can pass options: `@log("INFO")`, `@minLength(3)`.
- Note the call parentheses: `@log` uses the decorator directly, `@log("INFO")` calls the factory first.

### Composition / order
- Several decorators on one declaration: **expressions are evaluated top → bottom**, but the decorators are **applied bottom → top** (closest to the declaration first) — like `f(g(x))`.

### Standard vs legacy decorators (my addition — the article only shows the standard style)
| | Standard (TS 5.0+) | Legacy / experimental |
|---|---|---|
| Flag | none | `"experimentalDecorators": true` |
| Signature | `(value, context)` | `(target, propertyKey, descriptor)` |
| Parameter decorators | ❌ | ✅ (`@Inject()` in Angular / NestJS) |
| `emitDecoratorMetadata` | ❌ (uses `context.metadata` instead) | ✅ with `reflect-metadata` |
| Used by | new code, plain TS/JS | Angular, NestJS, TypeORM, older libs |

- The two styles are **not compatible** — a decorator written for one won't work with the other. If your `tsconfig` has `experimentalDecorators: true`, TS uses the legacy behaviour.

## Example
```ts
// ---------- 1. method decorator: logging ----------
function log<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): Return {
    console.log(`→ ${name}(${args.join(", ")})`);
    const result = target.call(this, ...args);
    console.log(`← ${name} returned`, result);
    return result;
  };
}

// ---------- 2. decorator factory: count calls with a label ----------
function timesCalled(label: string) {
  return function <This, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Return,
    _context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
  ) {
    let count = 0;
    return function (this: This, ...args: Args): Return {
      count++;
      console.log(`[${label}] call #${count}`);
      return target.call(this, ...args);
    };
  };
}

// ---------- 3. addInitializer: auto-bind a method ----------
function bound<This, Args extends unknown[], Return>(
  _target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = context.name;
  context.addInitializer(function (this: This) {
    const self = this as Record<PropertyKey, unknown>;
    self[name] = (self[name] as Function).bind(this);
  });
}

// ---------- 4. field decorator: transform the initial value ----------
function trimmed<This>(_value: undefined, _context: ClassFieldDecoratorContext<This, string>) {
  return (initial: string) => initial.trim();
}

// ---------- 5. accessor decorator: validate on every set ----------
function minLength(min: number) {
  return function <This>(
    target: ClassAccessorDecoratorTarget<This, string>,
    context: ClassAccessorDecoratorContext<This, string>,
  ): ClassAccessorDecoratorResult<This, string> {
    return {
      set(this: This, value: string) {
        if (value.length < min) {
          throw new Error(`${String(context.name)} must be at least ${min} characters`);
        }
        target.set.call(this, value);
      },
    };
  };
}

// ---------- 6. class decorator: register + add behaviour ----------
const registry: string[] = [];

function register<T extends abstract new (...args: any[]) => object>(
  value: T,
  context: ClassDecoratorContext<T>,
) {
  registry.push(String(context.name));
  context.addInitializer(() => console.log(`${String(context.name)} is ready`));
}

// ---------- using them ----------
@register
class Student {
  @trimmed name: string = "  Asha  ";

  @minLength(3)
  accessor city: string = "Pune";

  constructor(public marks: number) {}

  @log
  @timesCalled("grade")      // applied first (closest), then @log wraps the result
  grade(bonus: number): string {
    return this.marks + bonus >= 90 ? "A" : "B";
  }

  @bound
  describe(): string {
    return `${this.name} from ${this.city}`;
  }
}

const asha = new Student(88);
asha.grade(5);                 // logs via @log and @timesCalled, returns "A"

const describe = asha.describe; // detached method...
console.log(describe());       // ...still works thanks to @bound → "Asha from Pune"

asha.city = "Delhi";           // ok
try {
  asha.city = "Go";            // throws: city must be at least 3 characters
} catch (e) {
  console.log((e as Error).message);
}
console.log(registry);         // ["Student"]

// @log
// function standalone() {}    // ❌ Decorators are not valid here (plain functions can't be decorated)
```

## Common mistakes / gotchas
- Mixing styles: copying an old `(target, key, descriptor)` decorator into a project **without** `experimentalDecorators` fails to compile — and vice versa. Check the `tsconfig` first.
- **Parameter decorators** (`constructor(@Inject() x)`) only exist in the legacy style — that's why Angular / NestJS still use `experimentalDecorators`.
- Order trips people up: `@a @b method()` → `b` wraps the method first, then `a` wraps that. Factories (`@a()`) are *called* top → bottom.
- Forgetting `this` — use a regular `function` (not an arrow) in the replacement method and forward with `target.call(this, …)`, or the method loses its instance.
- Field decorators receive `undefined` as `value` — they can only change the **initial value**, not watch later sets. Use an `accessor` field for that.
- A class decorator that returns a subclass with **extra members** doesn't change the class's type — TS won't know about the new properties. (from the article)
- Runtime support: TS **downlevels** standard decorators for es2022 targets; for native output you need a JS engine that ships decorators. Using `context.metadata` needs `Symbol.metadata` (a polyfill in most runtimes) and `lib: esnext.decorators`. (my addition)

## My doubts / to revisit
- [ ] `context.metadata` + `Symbol.metadata` — build a tiny validation library with it
- [ ] When Angular / NestJS move to standard decorators, what replaces parameter decorators?
