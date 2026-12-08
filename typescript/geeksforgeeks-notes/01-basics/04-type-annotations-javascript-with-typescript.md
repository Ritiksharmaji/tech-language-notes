# Type Annotations — JavaScript vs TypeScript

> Companion to [04-type-annotations.md](04-type-annotations.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Annotations are the **only** syntax difference here — remove every `: Type` from the TypeScript and you get the JavaScript back.

| Place | JavaScript | TypeScript |
|---|---|---|
| Variable | `let city = "Pune"` | `let city: string = "Pune"` |
| Parameter | `function f(x)` | `function f(x: number)` |
| Return | `function f(x) {` | `function f(x: number): string {` |
| Arrow | `(n) => n * n` | `(n: number): number => n * n` |
| Object | `{ name, age }` | `{ name: string; age: number }` |
| Optional | check `=== undefined` | `email?: string` |
| Array | `[80, 92]` | `number[]` |
| Class field | assigned in constructor | declared with a type |

## 1. Variables

**JavaScript**
```js
let city = "Pune";
let pin = 411001;
let isMetro = true;
console.log(city, pin, isMetro); // Pune 411001 true
```

**TypeScript**
```ts
let city: string = "Pune";
let pin: number = 411001;
let isMetro: boolean = true;
console.log(city, pin, isMetro); // Pune 411001 true
```

## 2. Functions — parameters and return

**JavaScript**
```js
function greet(name) {
  return `Hello, ${name}`;
}
console.log(greet("Asha"));   // Hello, Asha
console.log(greet(42));       // Hello, 42 — nothing stops a number
```

**TypeScript**
```ts
function greet(name: string): string {
  return `Hello, ${name}`;
}
console.log(greet("Asha"));   // Hello, Asha
// greet(42);                 // ❌ Argument of type 'number' is not assignable to parameter of type 'string'
```

**What changed:** the parameter type is checked at each call, and the return type is checked inside the body.

## 3. Arrow functions

**JavaScript**
```js
const square = (n) => n * n;
console.log(square(4));       // 16
console.log(square("4"));     // 16 — "4" silently converted
```

**TypeScript**
```ts
const square = (n: number): number => n * n;
console.log(square(4));       // 16
// square("4");               // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
```

## 4. Objects and optional properties

**JavaScript**
```js
const student = { name: "Asha", age: 21 };
function contact(s) {
  return s.email !== undefined ? s.email : "no email";
}
console.log(contact(student)); // no email
```

**TypeScript**
```ts
const student: { name: string; age: number; email?: string } = {
  name: "Asha",
  age: 21,
};
function contact(s: { email?: string }): string {
  return s.email ?? "no email";
}
console.log(contact(student)); // no email
```

**What changed:** the shape — including which properties are optional (`?`) — is written down and enforced.

## 5. Arrays

**JavaScript**
```js
const marks = [80, 92];
marks.push("A");
console.log(marks);           // [ 80, 92, 'A' ]
```

**TypeScript**
```ts
const marks: number[] = [80, 92];
// marks.push("A");           // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
const grades: Array<string> = ["A", "B"];   // generic form, same meaning as string[]
console.log(marks, grades);
```

## 6. Classes

**JavaScript**
```js
class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
}
console.log(new Rectangle(5, 10).area()); // 50
```

**TypeScript** — long form
```ts
class Rectangle {
  width: number;
  height: number;
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }
  area(): number {
    return this.width * this.height;
  }
}
console.log(new Rectangle(5, 10).area()); // 50
```

**TypeScript** — short form with parameter properties (TS only)
```ts
class Rectangle {
  constructor(public width: number, public height: number) {}
  area(): number {
    return this.width * this.height;
  }
}
console.log(new Rectangle(5, 10).area()); // 50
```

**What changed:** fields must be declared with types; `public width` in the constructor declares and assigns in one step.

## Bonus: types in plain JavaScript with JSDoc

You can get some of the same checking in a `.js` file by adding `// @ts-check` and JSDoc comments — VS Code will then flag mistakes:
```js
// @ts-check
/**
 * @param {string} name
 * @returns {string}
 */
function greet(name) {
  return `Hello, ${name}`;
}
console.log(greet("Ravi")); // Hello, Ravi
```

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| How to say the type | not possible (or JSDoc comment) | `: Type` |
| Wrong argument | runs, may misbehave | compile error |
| Optional property | manual `undefined` check | `prop?: Type` |
| Class fields | created by assignment | declared with types (or parameter properties) |
