# Rest Parameters — JavaScript vs TypeScript

> Companion to [04-rest-parameters.md](04-rest-parameters.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

Rest (`...xs` in a parameter list) and spread (`...xs` in a call) are JavaScript (ES2015) features. TypeScript adds an **element type** for the collected array.

| | JavaScript | TypeScript |
|---|---|---|
| Rest parameter | `...nums` — any values | `...nums: number[]` — every extra arg checked |
| No extra args | `[]` | `[]` (type `number[]`, never `undefined`) |
| Rest not last | `SyntaxError` when the code is parsed | compile error |
| Spread into fixed params | works, extra/missing values silently | needs a tuple type |
| Fixed shape | not possible | tuple rest `...xs: [number, number]` |
| `arguments` | array-like, no `.map` | typed `IArguments` — `.map` is an error |

## 1. Collecting arguments into an array

**JavaScript**
```js
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3));    // 6
console.log(sum(5, 10, 15));  // 30
console.log(sum(1, "2", 3));  // 123 — 1 + "2" becomes "12", then "123"
```

**TypeScript**
```ts
function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3));    // 6
console.log(sum(5, 10, 15));  // 30
// sum(1, "2", 3);            // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** the annotation is an **array type** (`number[]`) and each extra argument is checked against its element type.

## 2. No extra arguments → empty array

**JavaScript**
```js
function list(...items) {
  return `${items.length} item(s): ${items.join(", ")}`;
}
console.log(list());              // 0 item(s): 
function collect(...items) {
  return items;
}
console.log(collect());           // [] — an empty array, not undefined
```

**TypeScript**
```ts
function list(...items: string[]): string {
  return `${items.length} item(s): ${items.join(", ")}`;   // no undefined check needed
}
console.log(list());              // 0 item(s): 
console.log(list("pen", "ink"));  // 2 item(s): pen, ink
```

**What changed:** nothing at runtime — a rest param is always an array — and TS types it as one (not `T[] | undefined`).

## 3. Rules — last, only one, array type

**JavaScript** — rest-not-last is already a syntax error in JS
```js
try {
  eval("(function job(...people, title) {})");
} catch (e) {
  console.log(e.name, "-", e.message); // SyntaxError - Rest parameter must be last formal parameter
}
function job(title, ...people) {
  return `${title}: ${people.join(" & ")}`;
}
console.log(job("coders", "Asha", "Ravi")); // coders: Asha & Ravi
```

**TypeScript**
```ts
// function job(...people: string[], title: string) {} // ❌ A rest parameter must be last in a parameter list.
// function total(...nums: number) {}                  // ❌ A rest parameter must be of an array type.
function job(title: string, ...people: string[]): string {
  return `${title}: ${people.join(" & ")}`;
}
console.log(job("coders", "Asha", "Ravi")); // coders: Asha & Ravi
```

**What changed:** JS only finds the bad order when the file is parsed/run; TS reports it in the editor, and also requires the type to be an array.

## 4. Normal params first, rest last

**JavaScript**
```js
function describe(role, ...names) {
  return `${names.join(", ")} ${names.length > 1 ? "are" : "is"} ${role}`;
}
console.log(describe("coders", "Asha", "Ravi")); // Asha, Ravi are coders
console.log(describe("Asha", "coders"));         // coders is Asha — swapped, no error
```

**TypeScript**
```ts
function describe(role: string, ...names: string[]): string {
  return `${names.join(", ")} ${names.length > 1 ? "are" : "is"} ${role}`;
}
console.log(describe("coders", "Asha", "Ravi")); // Asha, Ravi are coders
// describe("coders", 1, 2);                     // ❌ Argument of type 'number' is not assignable to parameter of type 'string'.
```

**What changed:** the leading params and the rest elements are typed separately. (Swapping two strings is still a logic bug neither catches.)

## 5. Spread — the opposite of rest

**JavaScript**
```js
function sum(...numbers) {
  return numbers.reduce((t, n) => t + n, 0);
}
function average(...numbers) {
  if (numbers.length === 0) return 0;
  return sum(...numbers) / numbers.length;  // spread back into sum
}
console.log(average(10, 20, 30, 40, 50));   // 30
console.log(average(1, 10));                // 5.5
const scores = [4, 8, 15];
console.log(sum(...scores));                // 27

function area(w, h) {
  return w * h;
}
console.log(area(...scores));               // 32 — the 15 is silently dropped
```

**TypeScript**
```ts
function sum(...numbers: number[]): number {
  return numbers.reduce((t, n) => t + n, 0);
}
function average(...numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return sum(...numbers) / numbers.length;
}
console.log(average(10, 20, 30, 40, 50));   // 30
console.log(average(1, 10));                // 5.5
const scores = [4, 8, 15];                  // number[] — length unknown
console.log(sum(...scores));                // 27

function area(w: number, h: number): number {
  return w * h;
}
// area(...scores);                         // ❌ A spread argument must either have a tuple type or be passed to a rest parameter.
const size = [4, 8] as const;               // readonly [4, 8] — a tuple
console.log(area(...size));                 // 32
```

**What changed:** spreading into a rest param works the same; spreading into fixed params needs a tuple so TS knows the length.

## 6. Tuple rest parameters (fixed shape)

**JavaScript**
```js
function point(...coords) {
  return `(${coords[0]}, ${coords[1]})`;
}
console.log(point(3, 4));     // (3, 4)
console.log(point(3));        // (3, undefined)
```

**TypeScript**
```ts
function point(...coords: [number, number]): string {
  return `(${coords[0]}, ${coords[1]})`;
}
console.log(point(3, 4));     // (3, 4)
// point(3);                  // ❌ Expected 2 arguments, but got 1.

// labelled tuple — the labels show up in editor hints
function person(...args: [name: string, age: number]): string {
  return `${args[0]} is ${args[1]}`;
}
console.log(person("Asha", 21)); // Asha is 21
```

**What changed:** a tuple type gives a rest param a fixed length and a type per position — impossible to express in JS.

## 7. Rest params vs the old `arguments` object

**JavaScript**
```js
function oldSum() {
  try {
    return arguments.map((n) => n * 2);   // arguments is array-like, not an array
  } catch (e) {
    return e.message;
  }
}
console.log(oldSum(1, 2));                // arguments.map is not a function
const newSum = (...nums) => nums.map((n) => n * 2);
console.log(newSum(1, 2));                // [ 2, 4 ]
```

**TypeScript**
```ts
function oldSum(): number[] {
  // return arguments.map((n) => n * 2);  // ❌ Property 'map' does not exist on type 'IArguments'.
  return Array.from(arguments, (n) => n * 2);  // n is `any` — arguments loses all types
}
console.log(oldSum());                         // []
const newSum = (...nums: number[]): number[] => nums.map((n) => n * 2);
console.log(newSum(1, 2));                     // [ 2, 4 ]
```

**What changed:** TS knows `arguments` is not an array, and it can't type its elements — another reason to prefer typed rest params.

## Summary

| Topic | JavaScript | TypeScript |
|---|---|---|
| Rest param | `...xs` | `...xs: T[]` — each arg checked |
| No extra args | `[]` | `[]`, typed `T[]` |
| Rest not last / non-array type | `SyntaxError` / n.a. | compile errors |
| Spread into fixed params | extra values dropped silently | needs a tuple (`as const`) |
| Fixed count via rest | not possible | `...xs: [number, number]` |
| `arguments` | array-like, untyped | `IArguments` — prefer rest |
