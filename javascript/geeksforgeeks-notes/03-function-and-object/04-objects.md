# Objects in JavaScript

**Source:** https://www.geeksforgeeks.org/javascript/objects-in-javascript/
**Date studied:** 2026-12-07

## Key points
- An object = a collection of **key → value** pairs (properties). Keys are strings (or Symbols); values can be anything, including functions (= **methods**).
- Objects are **dynamic**: add, change and delete properties at any time.
- Two ways to create a plain object — both give the **same thing** (prototype `Object.prototype`):

| | `{}` literal | `new Object()` |
|---|---|---|
| Syntax | short, can set props inline | verbose, props added after |
| Result | plain object | plain object (identical) |
| Used in practice | ✅ almost always | rarely |

- Other ways (my addition): `Object.create(proto)`, a [constructor function](05-constructors.md) with `new`, or a [class](../04-oop/02-classes-and-objects.md).
- Everyday operations:

| Task | Code |
|---|---|
| Read | `obj.name` or `obj["name"]` (bracket for dynamic keys / spaces) |
| Add / update | `obj.age = 21` |
| Delete | `delete obj.age` |
| Has key (own **or inherited**) | `"age" in obj` |
| Has **own** key | `Object.hasOwn(obj, "age")` (modern) / `obj.hasOwnProperty("age")` |
| Loop | `for (const key in obj)` (includes inherited enumerable keys), or `Object.entries(obj)` |
| Count keys | `Object.keys(obj).length` (objects have no `.length`) |
| Merge (shallow) | `{ ...a, ...b }` or `Object.assign({}, a, b)` — later keys win |
| Deep copy (my addition) | `structuredClone(obj)` |
| Freeze (my addition) | `Object.freeze(obj)` — shallow, read-only |

- Shorthand syntax (my addition): `{ name, age }` when variable names match, method shorthand `greet() {}`, computed keys `{ [key]: value }`, optional chaining `obj.address?.city`.
- **Key order** (the article says "not guaranteed" — outdated): since ES2015, integer-like keys come first in ascending order, then string keys in **insertion order** (my addition).
- **Object vs Map:** use `Map` when keys are not strings, when you add/remove keys a lot, or when you need `.size` and guaranteed insertion order for every key.
- Objects are stored **by reference** — assigning or passing an object doesn't copy it.

## Example
```js
// 1. create
const student = {
  name: "Asha",
  age: 20,
  "favourite subject": "Maths",          // key with a space → needs quotes
  greet() {                              // method shorthand
    return `Hi, I'm ${this.name}`;
  },
};
const empty = new Object();              // same as {}
empty.id = 1;
console.log(empty);                      // { id: 1 }

// 2. read
console.log(student.name);                   // Asha
console.log(student["favourite subject"]);   // Maths
const key = "age";
console.log(student[key]);                   // 20  (dynamic key)
console.log(student.greet());                // Hi, I'm Asha
console.log(student.address?.city);          // undefined (no error thanks to ?.)
// console.log(student.address.city);        // ❌ TypeError: Cannot read properties of undefined (reading 'city')

// 3. add, update, delete
student.city = "Pune";
student.age = 21;
delete student["favourite subject"];
console.log(Object.keys(student));       // [ 'name', 'age', 'greet', 'city' ]

// 4. checking keys: `in` sees inherited, hasOwn doesn't
console.log("city" in student);                 // true
console.log("toString" in student);             // true  (inherited from Object.prototype)
console.log(Object.hasOwn(student, "toString"));// false

// 5. loop + count
for (const [k, v] of Object.entries({ a: 1, b: 2 })) {
  console.log(k, v);                     // a 1, then b 2
}
console.log(Object.keys(student).length);   // 4

// 6. merge (later keys win) — shallow!
const defaults = { theme: "light", lang: "en", prefs: { font: 14 } };
const userPrefs = { theme: "dark" };
const merged = { ...defaults, ...userPrefs };
console.log(merged.theme, merged.lang);  // dark en
merged.prefs.font = 18;
console.log(defaults.prefs.font);        // 18  ← nested object is shared!

const deep = structuredClone(defaults);
deep.prefs.font = 10;
console.log(defaults.prefs.font);        // 18  (deep copy is independent)

// 7. shorthand + computed keys
const name = "Ravi";
const field = "score";
const result = { name, [field]: 88 };
console.log(result);                     // { name: 'Ravi', score: 88 }

// 8. key order: integer-like keys first, then insertion order
console.log(Object.keys({ b: 1, 2: "x", a: 2, 1: "y" }));   // [ '1', '2', 'b', 'a' ]

// 9. reference vs copy
const a = { n: 1 };
const b = a;
b.n = 99;
console.log(a.n);                        // 99
console.log({ n: 1 } === { n: 1 });      // false (different objects)

// 10. is it a plain object?
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
console.log(isObject({}), isObject([]), isObject(null));   // true false false

// 11. Map for non-string keys
const visits = new Map();
visits.set(student, 3);
console.log(visits.get(student), visits.size);   // 3 1
```

## Common mistakes / gotchas
- `obj.key` with a variable: `obj.key` looks for a property literally named `"key"`; use `obj[key]`.
- Spread / `Object.assign` copy only **one level** — nested objects are shared (example 6).
- `const` doesn't freeze an object: `const s = {}` stops re-assigning `s`, not changing `s.x`.
- `typeof null === "object"` and `typeof [] === "object"` — the article's `typeof` check accepts both; add `!== null` and `Array.isArray`.
- `for...in` also walks **inherited** enumerable keys; `Object.keys/entries` give own keys only.
- `===` compares objects by **reference**, never by content.
- The article says `new Object()` adds an "extra layer" of prototype — it doesn't; both forms produce the identical plain object.

## My doubts / to revisit
- [ ] Property descriptors (`writable`, `enumerable`, `configurable`) and `Object.defineProperty`
- [ ] Getters/setters on objects and how prototypes link objects — see [Constructors](05-constructors.md) and [OOP Concepts](../04-oop/01-oop-concepts.md)
