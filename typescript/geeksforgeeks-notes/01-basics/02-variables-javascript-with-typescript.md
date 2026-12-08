# Variables — JavaScript vs TypeScript

> Companion to [02-variables.md](02-variables.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

| | JavaScript | TypeScript |
|---|---|---|
| Keywords | `var`, `let`, `const` | same — `var`, `let`, `const` |
| Scope rules | block / function / global | **exactly the same** |
| Type of a variable | can change any time | fixed once declared (annotated or inferred) |
| Extra syntax | — | `: Type` after the name |

## 1. Three ways to declare

**JavaScript**
```js
let age = 25;        // value
let city;            // no value → undefined, can hold anything later
let active = true;

city = "Pune";
city = 411001;       // fine in JS — now a number
console.log(age, city, active); // 25 411001 true
```

**TypeScript**
```ts
let age: number = 25;   // type + value
let city: string;       // type only — must be a string when assigned
let active = true;      // value only — inferred as boolean

city = "Pune";
// city = 411001;       // ❌ Type 'number' is not assignable to type 'string'
console.log(age, city, active); // 25 Pune true
```

**What changed:** in TS a variable keeps one type for its whole life.

## 2. `let` vs `const` vs `var`

The rules are **identical** — TS doesn't change them, it only reports the mistakes earlier.

**JavaScript**
```js
const appName = "Notes";
let score = 10;
score = 20;
try {
  appName = "Other";              // TypeError at runtime
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
```

**TypeScript**
```ts
const appName: string = "Notes";
let score: number = 10;
score = 20;
// appName = "Other";  // ❌ Cannot assign to 'appName' because it is a constant
console.log(appName, score); // Notes 20
```

**What changed:** the `const` reassignment is caught by the compiler instead of crashing at runtime.

## 3. Scope

**JavaScript**
```js
function scopeDemo() {
  if (true) {
    var a = 1;   // function-scoped
    let b = 2;   // block-scoped
  }
  console.log(a);           // 1
  console.log(typeof b);    // "undefined" — b doesn't exist here
}
scopeDemo();
```

**TypeScript**
```ts
function scopeDemo(): void {
  if (true) {
    var a = 1;
    let b = 2;
    console.log(b); // 2
  }
  console.log(a);   // 1
  // console.log(b); // ❌ Cannot find name 'b'
}
scopeDemo();
```

**What changed:** same scoping; TS flags the out-of-scope use while you type.

## 4. `const` objects can still change

**JavaScript**
```js
const user = { name: "Asha" };
user.name = "Ravi";            // allowed
user.age = 30;                 // allowed — adds a new property
console.log(user);             // { name: 'Ravi', age: 30 }
```

**TypeScript**
```ts
const user = { name: "Asha" };
user.name = "Ravi";            // allowed
// user.age = 30;              // ❌ Property 'age' does not exist on type '{ name: string; }'

const frozen = { name: "Asha" } as const;
// frozen.name = "Ravi";       // ❌ Cannot assign to 'name' because it is a read-only property
console.log(user, frozen);
```

**What changed:** TS fixes the object's shape, and `as const` makes it read-only at compile time.

## 5. Variable with no type and no value

**JavaScript**
```js
let anything;
anything = 1;
anything = "one";
anything = [1];
console.log(anything); // [ 1 ]
```

**TypeScript**
```ts
let anything;           // implicitly 'any' — TS stops checking it
anything = 1;
anything = "one";

let label: string;      // better: say what it will hold
label = "one";
console.log(anything, label);
```

**What changed:** nothing useful — `any` behaves like JS. Always give a type or a value.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Declare | `let x = 1` | `let x: number = 1` or `let x = 1` (inferred) |
| Declare, assign later | `let x;` | `let x: string;` |
| Change type later | ✅ allowed | ❌ error |
| `const` reassign | TypeError at runtime | compile error |
| Scope rules | block / function / global | same |
| Add property to object | ✅ allowed | ❌ error unless in the type |
