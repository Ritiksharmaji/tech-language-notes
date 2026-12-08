# Arrow Functions — JavaScript vs TypeScript

> Companion to [02-arrow-functions.md](02-arrow-functions.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Arrow functions are a JavaScript (ES2015) feature — TypeScript only adds types to them. Everything about `this`, `arguments` and `new` behaves the same at runtime.

| | JavaScript | TypeScript |
|---|---|---|
| Syntax | `(a, b) => a + b` | `(a: number, b: number): number => a + b` |
| Return an object | `() => ({ ok: true })` | same, plus `(): { ok: boolean } =>` |
| Callback params in `map`/`filter` | untyped | inferred from the array type |
| Lexical `this` | ✅ | ✅ same, and `this` is typed |
| Detached method loses `this` | runtime `TypeError` | caught only if the method declares a `this` parameter |
| `arguments` / `new` | not available / `TypeError` | compile errors |

## 1. Syntax forms

**JavaScript**
```js
const now = () => Date.now();
const double = (n) => n * 2;
const add = (a, b) => a + b;
const triple = (n) => {       // block body needs `return`
  const x = n * 3;
  return x;
};
console.log(typeof now(), double(4), add(2, 3), triple(2)); // number 8 5 6
console.log(double("4"));     // 8 — "4" silently converted
const greet = (name) => `Hello, ${name}!`;
setTimeout(() => console.log(greet("JS")), 100);            // (after 0.1s) Hello, JS!
```

**TypeScript**
```ts
const now = (): number => Date.now();
const double = (n: number): number => n * 2;
const add = (a: number, b: number): number => a + b;
const triple = (n: number): number => {
  const x = n * 3;
  return x;
};
console.log(typeof now(), double(4), add(2, 3), triple(2)); // number 8 5 6
// double("4");                // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
// const bad = (n: number): number => { n * 3; }; // ❌ A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.
const greet = (name: string): string => `Hello, ${name}!`;
setTimeout(() => console.log(greet("TS")), 100);            // (after 0.1s) Hello, TS!
```

**What changed:** parameter types go inside the `( )` and the return type goes before `=>`; a forgotten `return` in a block body is caught.

## 2. Returning an object literal

**JavaScript**
```js
const makeBad = () => { name: "Asha" };          // { } is read as a body, `name:` as a label
const makeUser = (name) => ({ name, active: true });
console.log(makeBad());                          // undefined
console.log(makeUser("Asha"));                   // { name: 'Asha', active: true }
```

**TypeScript**
```ts
const makeBad = () => { name: "Asha" };          // inferred: () => void
// makeBad().name;                               // ❌ Property 'name' does not exist on type 'void'.
// const makeBad2 = (): { name: string } => { name: "Asha" }; // ❌ A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.
const makeUser = (name: string): { name: string; active: boolean } => ({ name, active: true });
console.log(makeUser("Asha"));                   // { name: 'Asha', active: true }
console.log(typeof makeBad);                     // function
```

**What changed:** the same trap exists in both, but TS sees the result is `void` and stops you using it.

## 3. Arrow functions with array methods

**JavaScript**
```js
const nums = [1, 2, 3, 4, 5];
console.log(nums.map((n) => n * n));              // [ 1, 4, 9, 16, 25 ]
console.log(nums.filter((n) => n % 2 === 0));     // [ 2, 4 ]
console.log(nums.reduce((sum, n) => sum + n, 0)); // 15
try {
  nums.find((n) => n > 10).toFixed(1);            // find returned undefined
} catch (e) {
  console.log(e.message);                         // Cannot read properties of undefined (reading 'toFixed')
}
```

**TypeScript**
```ts
const nums = [1, 2, 3, 4, 5];                     // number[]
console.log(nums.map((n) => n * n));              // [ 1, 4, 9, 16, 25 ]  — n inferred as number
console.log(nums.filter((n) => n % 2 === 0));     // [ 2, 4 ]
console.log(nums.reduce((sum, n) => sum + n, 0)); // 15
// nums.map((n) => n.toUpperCase());              // ❌ Property 'toUpperCase' does not exist on type 'number'.
// nums.find((n) => n > 10).toFixed(1);           // ❌ Object is possibly 'undefined'.
console.log(nums.find((n) => n > 10)?.toFixed(1)); // undefined
```

**What changed:** no annotations needed — callback params are inferred from the array, and `find`'s `number | undefined` result must be handled.

## 4. Lexical `this` — arrow as a class property

**JavaScript**
```js
class Counter {
  count = 0;
  incrementArrow = () => {   // `this` fixed to the instance
    this.count++;
  };
  incrementMethod() {        // `this` depends on how it's called
    this.count++;
  }
}
const c = new Counter();
const inc = c.incrementArrow;  // detached from the object
inc();                         // still works — `this` is still c
console.log(c.count);          // 1
const broken = c.incrementMethod;
try {
  broken();                    // `this` is undefined (class code is strict mode)
} catch (e) {
  console.log(e.message);      // Cannot read properties of undefined (reading 'count')
}
```

**TypeScript**
```ts
class Counter {
  count: number = 0;
  incrementArrow = (): void => {
    this.count++;
  };
  incrementMethod(this: Counter): void {  // `this` parameter — TS only, erased when compiled
    this.count++;
  }
}
const c = new Counter();
const inc = c.incrementArrow;
inc();
console.log(c.count);          // 1
const broken = c.incrementMethod;
// broken();                   // ❌ The 'this' context of type 'void' is not assignable to method's 'this' of type 'Counter'.
console.log(typeof broken);    // function
```

**What changed:** the arrow fixes `this` in both languages. TS does **not** catch a detached normal method by default — only when the method declares a `this: Counter` parameter.

## 5. When not to use an arrow — object methods

**JavaScript**
```js
const user = {
  name: "Ravi",
  hiArrow: () => `Hi ${this.name}`,  // `this` is the outer scope, not user
  hiMethod() {
    return `Hi ${this.name}`;
  },
};
console.log(user.hiArrow());   // Hi undefined
console.log(user.hiMethod());  // Hi Ravi
```

**TypeScript**
```ts
const user = {
  name: "Ravi",
  // hiArrow: () => `Hi ${this.name}`,  // ❌ Object is possibly 'undefined'.
  hiMethod(): string {
    return `Hi ${this.name}`;           // `this` typed as the object
  },
};
console.log(user.hiMethod());           // Hi Ravi
```

**What changed:** JS quietly gives `undefined`; TS knows the arrow's `this` is the outer (module top-level) `this`, which is `undefined` — not the object — and reports it.

## 6. No `arguments`, no `new`

**JavaScript**
```js
function sumOld() {
  let total = 0;
  for (const n of arguments) total += n;  // old way, normal functions only
  return total;
}
const sumArrow = (...nums) => nums.reduce((t, n) => t + n, 0);
console.log(sumOld(1, 2, 3), sumArrow(1, 2, 3));  // 6 6

const Person = (name) => ({ name });
try {
  new Person("Asha");
} catch (e) {
  console.log(e.message);   // Person is not a constructor
}
```

**TypeScript**
```ts
const sumArrow = (...nums: number[]): number => nums.reduce((t, n) => t + n, 0);
console.log(sumArrow(1, 2, 3));     // 6
// const count = () => arguments.length; // ❌ Cannot find name 'arguments'.

const Person = (name: string) => ({ name });
// new Person("Asha");              // ❌ 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.
console.log(Person("Asha"));        // { name: 'Asha' }
```

**What changed:** both mistakes become compile errors; use a typed rest parameter instead of `arguments`.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Syntax | `(n) => n * 2` | `(n: number): number => n * 2` |
| `() => { name: "x" }` | returns `undefined` silently | result is `void` — using it is an error |
| Array callbacks | untyped | params inferred, no annotations needed |
| `this` in arrow | lexical | lexical, typed |
| Detached method | runtime `TypeError` | caught with a `this:` parameter |
| Arrow as object method | `this.name` → `undefined` | compile error |
| `arguments` / `new` | not available / `TypeError` | compile errors — use `...rest` |
