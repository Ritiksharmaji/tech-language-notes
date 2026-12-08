# Decorators — JavaScript vs TypeScript

> Companion to [06-decorators.md](06-decorators.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Decorators are a **TC39 stage 3 JavaScript proposal**, not a TypeScript-only feature — but no Node.js release runs them natively yet (Node 22 throws `SyntaxError: Invalid or unexpected token` on `@`). Today you need a transpiler (TypeScript 5+, Babel, esbuild) to turn `@decorator` into plain JS. So the JS side below shows what you write **without** the `@` syntax: higher-order functions that wrap methods by hand. The TS side uses TS 5 **standard** decorators (no `experimentalDecorators` flag).

| | Plain JavaScript (runs in Node today) | TypeScript 5 standard decorators |
|---|---|---|
| Wrap a method | `C.prototype.m = wrap(C.prototype.m)` after the class | `@wrap` above the method |
| Pass options | `wrap(options)(fn)` | `@wrap(options)` (decorator factory) |
| Several wrappers | `a(b(fn))` — inner one first | `@a @b` — bottom one applied first |
| Run code per instance | write it in the constructor | `context.addInitializer(...)` |
| Change a field's initial value | write it in the constructor | field decorator returns `(initial) => …` |
| Validate on every set | hand-written `get`/`set` + private field | `accessor` field + decorator |
| Wrap a class | `const C = register(class { … })` | `@register class C { … }` |
| Plain functions | ✅ any function can be wrapped | ❌ decorators only work on classes and class members |
| Signature checked | ❌ | ✅ `(value, context)` typed per kind |

## 1. Method decorator — logging

**JavaScript** — a higher-order function, applied by hand after the class
```js
function log(target, name) {
  return function (...args) {                 // regular function keeps `this`
    console.log(`→ ${name}(${args.join(", ")})`);
    const result = target.call(this, ...args);
    console.log(`← ${name} returned`, result);
    return result;
  };
}
class Student {
  constructor(marks) { this.marks = marks; }
  grade(bonus) { return this.marks + bonus >= 90 ? "A" : "B"; }
}
Student.prototype.grade = log(Student.prototype.grade, "grade");   // easy to forget / misspell

new Student(88).grade(5);
// → grade(5)
// ← grade returned A
```

**TypeScript**
```ts
function log<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = String(context.name);           // name comes from the context
  return function (this: This, ...args: Args): Return {
    console.log(`→ ${name}(${args.join(", ")})`);
    const result = target.call(this, ...args);
    console.log(`← ${name} returned`, result);
    return result;
  };
}
class Student {
  constructor(public marks: number) {}
  @log
  grade(bonus: number): string { return this.marks + bonus >= 90 ? "A" : "B"; }
}
new Student(88).grade(5);
// → grade(5)
// ← grade returned A
// new Student(88).grade("5");   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** the wrapping sits next to the method (`@log`), the name arrives via `context`, and the wrapped method keeps its parameter and return types.

## 2. Decorator factory — passing options

**JavaScript** — a function that returns the wrapper
```js
function timesCalled(label) {
  return function (target) {
    let count = 0;
    return function (...args) {
      count++;
      console.log(`[${label}] call #${count}`);
      return target.call(this, ...args);
    };
  };
}
class Student {
  constructor(marks) { this.marks = marks; }
  grade(bonus) { return this.marks + bonus >= 90 ? "A" : "B"; }
}
Student.prototype.grade = timesCalled("grade")(Student.prototype.grade);
const asha = new Student(88);
asha.grade(1);   // [grade] call #1
asha.grade(5);   // [grade] call #2
```

**TypeScript**
```ts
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
class Student {
  constructor(public marks: number) {}
  @timesCalled("grade")
  grade(bonus: number): string { return this.marks + bonus >= 90 ? "A" : "B"; }
}
const asha = new Student(88);
asha.grade(1);   // [grade] call #1
asha.grade(5);   // [grade] call #2
// class Bad { @timesCalled(42) run() {} }   // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
```

**What changed:** same "function returning a function" pattern; `@timesCalled("grade")` calls the factory, and its options are type-checked.

## 3. Composition and order

**JavaScript** — nesting makes the order obvious: the inner wrapper is applied first
```js
const wrap = (tag) => (fn) => function (...args) {
  console.log(`${tag} before`);
  const r = fn.call(this, ...args);
  console.log(`${tag} after`);
  return r;
};
class Report {
  build() { console.log("building"); return "ok"; }
}
Report.prototype.build = wrap("outer")(wrap("inner")(Report.prototype.build));   // outer(inner(build))
new Report().build();
// outer before
// inner before
// building
// inner after
// outer after
```

**TypeScript** — listed top → bottom, applied bottom → top
```ts
function wrap(tag: string) {
  console.log(`evaluate ${tag}`);
  return function <This, Args extends unknown[], R>(
    fn: (this: This, ...args: Args) => R,
    _ctx: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
  ) {
    console.log(`apply ${tag}`);
    return function (this: This, ...args: Args): R {
      console.log(`${tag} before`);
      const r = fn.call(this, ...args);
      console.log(`${tag} after`);
      return r;
    };
  };
}
class Report {
  @wrap("outer")
  @wrap("inner")      // closest to the method → applied first
  build(): string { console.log("building"); return "ok"; }
}
// evaluate outer
// evaluate inner
// apply inner
// apply outer
new Report().build();
// outer before
// inner before
// building
// inner after
// outer after
```

**What changed:** `@outer @inner` means exactly `outer(inner(method))`. The factory calls run top → bottom, the decorators apply bottom → top.

## 4. `addInitializer` — auto-bind a method

**JavaScript** — bind in the constructor, or lose `this` when the method is passed around
```js
class Student {
  constructor(name) {
    this.name = name;
    this.describe = this.describe.bind(this);   // must remember this for every method
  }
  describe() { return `${this.name} from Pune`; }
  shout() { return this.name.toUpperCase(); }   // not bound
}
const asha = new Student("Asha");
const describe = asha.describe;
console.log(describe());     // Asha from Pune
const shout = asha.shout;
try {
  shout();
} catch (e) {
  console.log(e.constructor.name);   // TypeError — `this` is undefined
}
```

**TypeScript**
```ts
function bound<This, Args extends unknown[], Return>(
  _target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) {
  const name = context.name;
  context.addInitializer(function (this: This) {   // runs for every new instance
    const self = this as Record<PropertyKey, unknown>;
    self[name] = (self[name] as Function).bind(this);
  });
}
class Student {
  constructor(public name: string) {}
  @bound
  describe(): string { return `${this.name} from Pune`; }
}
const asha = new Student("Asha");
const describe = asha.describe;
console.log(describe());     // Asha from Pune
```

**What changed:** the per-instance setup is declared once on the method with `@bound` instead of a line in every constructor.

## 5. Field decorator — transform the initial value

**JavaScript**
```js
class Student {
  constructor() {
    this.name = "  Asha  ".trim();   // the trimming lives in the constructor
  }
}
console.log(`[${new Student().name}]`);   // [Asha]
```

**TypeScript**
```ts
function trimmed<This>(_value: undefined, _context: ClassFieldDecoratorContext<This, string>) {
  return (initial: string) => initial.trim();   // receives the initial value, returns the new one
}
class Student {
  @trimmed name: string = "  Asha  ";
}
const asha = new Student();
console.log(`[${asha.name}]`);   // [Asha]
asha.name = "  Ravi  ";          // later sets are NOT trimmed — a field decorator only sees the initial value
console.log(`[${asha.name}]`);   // [  Ravi  ]
```

**What changed:** the transform is attached to the field itself. In both versions only the **initial** value is handled — watching later sets needs an accessor (next point).

## 6. `accessor` decorator — validate on every set

**JavaScript** — hand-written getter/setter with a private field
```js
class Student {
  #city = "Pune";
  get city() { return this.#city; }
  set city(value) {
    if (value.length < 3) throw new Error("city must be at least 3 characters");
    this.#city = value;
  }
}
const ravi = new Student();
ravi.city = "Delhi";
try {
  ravi.city = "Go";
} catch (e) {
  console.log(e.message);   // city must be at least 3 characters
}
console.log(ravi.city);     // Delhi
```

**TypeScript** — `accessor` generates the get/set pair; the decorator wraps `set`
```ts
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
class Student {
  @minLength(3)
  accessor city: string = "Pune";
}
const ravi = new Student();
ravi.city = "Delhi";
try {
  ravi.city = "Go";
} catch (e) {
  console.log((e as Error).message);   // city must be at least 3 characters
}
console.log(ravi.city);                // Delhi
```

**What changed:** one reusable `@minLength(3)` replaces a hand-written getter/setter per field. It still runs at runtime — TS can't know `"Go"` is too short at compile time.

## 7. Class decorator — register a class

**JavaScript** — wrap the class expression, or call a function after it
```js
const registry = [];
function register(cls) {
  registry.push(cls.name);
  return cls;
}
const Student = register(class Student {});
const Teacher = class Teacher {};          // forgot to register — no error
console.log(registry, typeof Teacher);    // [ 'Student' ] function
```

**TypeScript**
```ts
const registry: string[] = [];

function register<T extends abstract new (...args: any[]) => object>(
  _value: T,
  context: ClassDecoratorContext<T>,
) {
  registry.push(String(context.name));
  context.addInitializer(() => console.log(`${String(context.name)} is ready`));
}

@register
class Student {}
// Student is ready
console.log(registry);   // [ 'Student' ]
// @register const x = 1;   // ❌ Decorators are not valid here.
```

**What changed:** `@register` sits on the class declaration, gets the name from `context`, and can schedule code with `addInitializer` (class initializers run right after the class is defined).

## 8. Plain functions can't be decorated

**JavaScript** — a higher-order function works on **any** function
```js
function log(fn) {
  return (...args) => {
    console.log(`→ ${fn.name}(${args.join(", ")})`);
    return fn(...args);
  };
}
const add = log(function add(a, b) { return a + b; });
console.log(add(2, 3));
// → add(2, 3)
// 5
```

**TypeScript** — `@` only works on classes and class members; for functions, keep the JS pattern (typed)
```ts
// @log function standalone() {}   // ❌ Decorators are not valid here.
function log<Args extends unknown[], R>(fn: (...args: Args) => R) {
  return (...args: Args): R => {
    console.log(`→ ${fn.name}(${args.join(", ")})`);
    return fn(...args);
  };
}
const add = log(function add(a: number, b: number) { return a + b; });
console.log(add(2, 3));
// → add(2, 3)
// 5
// add(2, "3");                    // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** nothing for plain functions — the higher-order function **is** the way. TS just types it.

## Summary

| Need | JavaScript (no transpiler) | TypeScript 5 standard decorators |
|---|---|---|
| wrap a method | `C.prototype.m = wrap(C.prototype.m)` | `@wrap` |
| options | `wrap(opts)(fn)` | `@wrap(opts)` |
| several wrappers | `a(b(fn))` | `@a @b` (bottom first) |
| per-instance setup | constructor code | `context.addInitializer` |
| field initial value | constructor code | field decorator |
| validate every set | `get` / `set` + `#private` | `accessor` + decorator |
| register a class | `register(class { … })` | `@register` |
| wrap a plain function | higher-order function | same — `@` isn't allowed there |
| runs in Node directly | ✅ | ❌ compile first (`tsc`) — native support not shipped yet |
