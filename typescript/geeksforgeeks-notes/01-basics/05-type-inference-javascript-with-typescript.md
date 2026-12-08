# Type Inference — JavaScript vs TypeScript

> Companion to [05-type-inference.md](05-type-inference.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

With inference, **TypeScript code often looks exactly like JavaScript** — no annotations — but TS still works out and enforces a type for each value.

| | JavaScript | TypeScript |
|---|---|---|
| Code you write | `let score = 50` | `let score = 50` (same!) |
| Type of `score` | whatever it currently holds | `number`, fixed |
| Reassign to a string | ✅ allowed | ❌ error |
| See the type | `typeof score` at runtime | hover in the editor |

## 1. Variables

**JavaScript**
```js
let score = 50;
console.log(typeof score);   // number
score = "fifty";
console.log(typeof score);   // string — type changed at runtime
```

**TypeScript**
```ts
let score = 50;              // inferred: number
// score = "fifty";          // ❌ Type 'string' is not assignable to type 'number'
score = 60;
console.log(score);          // 60
```

**What changed:** identical code, but TS remembers the first type and holds you to it.

## 2. `let` vs `const` literals

**JavaScript**
```js
const method = "GET";
let method2 = "GET";
method2 = "DELETE";
console.log(method, method2); // GET DELETE
```

**TypeScript**
```ts
const method = "GET";        // type: "GET" (literal — can never change)
let method2 = "GET";         // type: string
method2 = "DELETE";          // ✅ any string

type Method = "GET" | "POST";
let m: Method = method;      // ✅ "GET" fits
// let m2: Method = method2; // ❌ Type 'string' is not assignable to type 'Method'
console.log(m, method2);     // GET DELETE
```

**What changed:** in TS, `const` gives a narrower literal type than `let` — no difference at all in JS.

## 3. Arrays

**JavaScript**
```js
const names = ["Asha", "Ravi"];
names.push(7);
const mixed = [1, "a", true];
console.log(names, mixed);   // [ 'Asha', 'Ravi', 7 ] [ 1, 'a', true ]
```

**TypeScript**
```ts
const names = ["Asha", "Ravi"];    // string[]
// names.push(7);                  // ❌ Argument of type 'number' is not assignable to parameter of type 'string'
const mixed = [1, "a", true];      // (string | number | boolean)[]
mixed.push(2);                     // ✅ number is in the union
console.log(names, mixed);
```

## 4. Function return types

**JavaScript**
```js
function multiply(a, b) {
  return a * b;
}
const total = multiply(3, 4);
console.log(total.toFixed(1));     // 12.0 — works because it happens to be a number
```

**TypeScript**
```ts
function multiply(a: number, b: number) {   // params need types…
  return a * b;                             // …return is inferred: number
}
const total = multiply(3, 4);               // total: number
console.log(total.toFixed(1));              // 12.0
// total.toUpperCase();                     // ❌ Property 'toUpperCase' does not exist on type 'number'
```

**What changed:** parameters still need annotations (TS can't guess them), but the return type is worked out for you.

## 5. Objects

**JavaScript**
```js
const user = { name: "Ravi", active: true };
user.age = 30;                     // new property added freely
console.log(user);                 // { name: 'Ravi', active: true, age: 30 }
```

**TypeScript**
```ts
const user = { name: "Ravi", active: true };   // { name: string; active: boolean }
// user.age = 30;                              // ❌ Property 'age' does not exist
const user2: { name: string; active: boolean; age?: number } = { name: "Ravi", active: true };
user2.age = 30;                                // ✅ declared up front as optional
console.log(user, user2);
```

## 6. Callbacks (contextual typing)

**JavaScript**
```js
const shouted = ["a", "b"].map((s) => s.toUpperCase());
console.log(shouted);              // [ 'A', 'B' ]
```

**TypeScript**
```ts
const shouted = ["a", "b"].map((s) => s.toUpperCase());  // s inferred as string
// [1, 2].map((n) => n.toUpperCase());                   // ❌ Property 'toUpperCase' does not exist on type 'number'
console.log(shouted);              // [ 'A', 'B' ]
```

**What changed:** same code; TS knows `s` is a string from the array, so mistakes are caught without writing any types.

## 7. Empty array

**JavaScript**
```js
const list = [];
list.push("a", 1);
console.log(list);                 // [ 'a', 1 ]
```

**TypeScript**
```ts
const list: string[] = [];         // annotate — an empty [] tells TS nothing
list.push("a");
// list.push(1);                   // ❌ Argument of type 'number' is not assignable to parameter of type 'string'
console.log(list);                 // [ 'a' ]
```

## Summary

| Code | JavaScript type | TypeScript inferred type |
|---|---|---|
| `let x = 10` | number (for now) | `number` (forever) |
| `const x = "hi"` | string | `"hi"` |
| `let x = "hi"` | string (for now) | `string` |
| `[1, "a"]` | array of anything | `(string \| number)[]` |
| `{ a: 1 }` | can add more props | `{ a: number }` — fixed shape |
| `function f(a, b) { return a * b }` | — | params `any` ⚠️ → annotate them |
| `[]` | array of anything | needs an annotation |
