# Mapped Types — JavaScript vs TypeScript

> Companion to [03-mapped-types.md](03-mapped-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

A mapped type loops over keys **at compile time** to build a new type. In JavaScript the same idea is a runtime loop over an object's keys — `Object.keys`, `Object.entries`, `Object.fromEntries`.

| | JavaScript | TypeScript |
|---|---|---|
| Loop over keys | `Object.keys(obj)` / `Object.entries(obj)` | `[K in keyof T]` |
| Build a new object from keys | `Object.fromEntries(...)` | `{ [K in keyof T]: … }` |
| Original value | `obj[key]` | `T[K]` (indexed access) |
| Optional / readonly | leave the key out / `Object.freeze` | `?`, `-?`, `readonly`, `-readonly` |
| Rename keys | build the string: `` `get${…}` `` | `as` + template literal type |
| Drop keys | `.filter(...)` on entries | `as never` |
| Kept in sync with the source | only if you re-run the loop | always — derived from the source type |

## 1. Copying every key (`keyof T` + `T[K]`)

**JavaScript**
```js
const product = { id: 1, name: "Pen", price: 10 };
const copy = Object.fromEntries(Object.entries(product).map(([k, v]) => [k, v]));
console.log(copy);   // { id: 1, name: 'Pen', price: 10 }
```

**TypeScript**
```ts
interface Product { id: number; name: string; price: number }
type Copy<T> = { [K in keyof T]: T[K] };

const copy: Copy<Product> = { id: 1, name: "Pen", price: 10 };
// const bad: Copy<Product> = { id: 1, name: "Pen", price: "10" };   // ❌ Type 'string' is not assignable to type 'number'.
console.log(copy);   // { id: 1, name: 'Pen', price: 10 }
```

**What changed:** JS copies **values** by looping; TS copies the **shape** — each key keeps its own type through `T[K]`.

## 2. Modifiers: `?`, `-?`, `readonly`, `-readonly`

**JavaScript** — "optional" means "might be missing"; readonly means `Object.freeze`; unlocking means making a copy
```js
const draft = { name: "Notebook" };                 // "partial" product — just fewer keys
console.log(draft.price);                           // undefined

const locked = Object.freeze({ id: 1, name: "Pen", price: 10, sku: "P-1" });
locked.price = 12;                                  // ignored silently (sloppy mode)
console.log(locked.price);                          // 10

const editable = { ...locked };                     // "Mutable": copy is not frozen
editable.sku = "P-1-NEW";
console.log(Object.isFrozen(editable), editable.sku);   // false P-1-NEW
```

**TypeScript**
```ts
interface Product { id: number; name: string; price: number; readonly sku: string; discount?: number }

type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyRequired<T> = { [K in keyof T]-?: T[K] };
type Mutable<T> = { -readonly [K in keyof T]: T[K] };

const draft: MyPartial<Product> = { name: "Notebook" };
const locked: MyReadonly<Product> = { id: 1, name: "Pen", price: 10, sku: "P-1" };
// locked.price = 12;          // ❌ Cannot assign to 'price' because it is a read-only property.
// const full: MyRequired<Product> = { id: 2, name: "Bag", price: 500, sku: "B-2" };   // ❌ Property 'discount' is missing in type '{ id: number; name: string; price: number; sku: string; }' but required in type 'MyRequired<Product>'.
const editable: Mutable<Product> = { ...locked };
editable.sku = "P-1-NEW";      // ✅ readonly removed
console.log(draft.price, locked.price, editable.sku);   // undefined 10 P-1-NEW
```

**What changed:** TS changes the modifiers on every key at once, at compile time. Nothing is frozen or unfrozen at runtime — that's still `Object.freeze`'s job.

## 3. Changing every value type

**JavaScript** — build "dirty flags" for a form by looping over the keys
```js
const form = { name: "Lamp", price: 499 };
const dirty = Object.fromEntries(Object.keys(form).map((k) => [k, false]));
dirty.name = true;
dirty.prcie = true;                 // typo — creates a new key, real flag untouched
console.log(dirty);                 // { name: true, price: false, prcie: true }
```

**TypeScript**
```ts
interface Form { name: string; price: number }
type Flags<T> = { [K in keyof T]: boolean };
type Nullable<T> = { [K in keyof T]: T[K] | null };

const dirty: Flags<Form> = { name: false, price: false };
dirty.name = true;
// dirty.prcie = true;             // ❌ Property 'prcie' does not exist on type 'Flags<Form>'. Did you mean 'price'?
const fromForm: Nullable<Form> = { name: "Lamp", price: null };
console.log(dirty, fromForm);      // { name: true, price: false } { name: 'Lamp', price: null }
```

**What changed:** the derived type has exactly the source's keys, so a misspelled key is an error instead of a new property.

## 4. Renaming keys with `as` (getters)

**JavaScript** — build method names as strings
```js
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const asha = { name: "Asha", marks: 92 };
const getters = Object.fromEntries(
  Object.keys(asha).map((k) => [`get${cap(k)}`, () => asha[k]]),
);
console.log(getters.getName(), getters.getMarks());   // Asha 92
try {
  getters.getAge();
} catch (e) {
  console.log(e.message);   // getters.getAge is not a function
}
```

**TypeScript** — the same names, computed as types
```ts
interface Student { name: string; marks: number }
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

const asha: Student = { name: "Asha", marks: 92 };
const getters: Getters<Student> = {
  getName: () => asha.name,
  getMarks: () => asha.marks,
};
// getters.getAge();            // ❌ Property 'getAge' does not exist on type 'Getters<Student>'.
console.log(getters.getName(), getters.getMarks());   // Asha 92
```

**What changed:** TS knows the generated names (`getName`, `getMarks`) and each getter's return type. In JS you'd still need the runtime loop to *create* them — TS only describes them.

## 5. Filtering keys (`as never`)

**JavaScript**
```js
const product = { id: 1, name: "Pen", price: 10, sku: "P-1" };
const numbers = Object.fromEntries(
  Object.entries(product).filter(([, v]) => typeof v === "number"),
);
console.log(numbers);        // { id: 1, price: 10 }
console.log(numbers.name);   // undefined — no warning
```

**TypeScript**
```ts
interface Product { id: number; name: string; price: number; sku: string }
type OnlyNumbers<T> = {
  [K in keyof T as T[K] extends number ? K : never]: T[K];
};

const numbers: OnlyNumbers<Product> = { id: 1, price: 10 };   // { id: number; price: number }
// numbers.name;              // ❌ Property 'name' does not exist on type 'OnlyNumbers<Product>'.
console.log(numbers);         // { id: 1, price: 10 }
```

**What changed:** a key whose `as` result is `never` disappears from the type — the type-level version of `.filter`.

## 6. Mapping over a plain union of keys (`Record`)

**JavaScript**
```js
const langs = ["en", "hi", "ta"];
const welcome = { en: "Welcome", hi: "Swagat" };     // "ta" forgotten
for (const l of langs) console.log(l, welcome[l]);
// en Welcome
// hi Swagat
// ta undefined
```

**TypeScript**
```ts
type Lang = "en" | "hi" | "ta";
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };

// const partial: MyRecord<Lang, string> = { en: "Welcome", hi: "Swagat" };   // ❌ Property 'ta' is missing in type '{ en: string; hi: string; }' but required in type 'MyRecord<Lang, string>'.
const welcome: MyRecord<Lang, string> = { en: "Welcome", hi: "Swagat", ta: "Vanakkam" };
console.log(welcome.ta);   // Vanakkam
```

**What changed:** keys can come from any union, not just `keyof` — and every one of them is required.

## 7. Event handlers from a type

**JavaScript** — the handler names are a convention you must type correctly
```js
const handlers = {
  onNmaeChange: (v) => console.log(v.toUpperCase()),   // typo — never called
  onMarksChange: (v) => console.log(v.toFixed(1)),
};
function change(key, value) {
  const fn = handlers[`on${key[0].toUpperCase()}${key.slice(1)}Change`];
  if (fn) fn(value);
}
change("name", "Ravi");    // (nothing printed)
change("marks", 88);       // 88.0
```

**TypeScript**
```ts
interface Student { name: string; marks: number }
type Handlers<T> = {
  [K in keyof T as `on${Capitalize<string & K>}Change`]?: (value: T[K]) => void;
};

const handlers: Handlers<Student> = {
  onNameChange: (v) => console.log(v.toUpperCase()),   // v: string
  onMarksChange: (v) => console.log(v.toFixed(1)),     // v: number
  // onNmaeChange: () => {},                           // ❌ Object literal may only specify known properties, but 'onNmaeChange' does not exist in type 'Handlers<Student>'. Did you mean to write 'onNameChange'?
};
handlers.onNameChange?.("Ravi");   // RAVI
handlers.onMarksChange?.(88);      // 88.0
```

**What changed:** handler names **and** their parameter types are derived from `Student`, so a typo or a wrong value type is caught.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| loop over keys | `Object.keys` / `Object.entries` | `[K in keyof T]` |
| new object from keys | `Object.fromEntries(...)` | `{ [K in keyof T]: … }` |
| all optional / required | leave keys out / runtime checks | `?` / `-?` |
| read-only / editable | `Object.freeze` / `{ ...copy }` | `readonly` / `-readonly` |
| rename keys | `` `get${cap(k)}` `` at runtime | `as` + template literal type |
| drop keys | `.filter` on entries | `as never` |
| fixed set of keys | array of keys + object | `{ [P in K]: V }` / `Record<K, V>` |
