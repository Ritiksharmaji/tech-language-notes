# Mapped Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/typescript-mapped-types/
**Date studied:** 2026-12-07

## Key points
- A mapped type **loops over a set of keys** and builds a new object type, one property per key — like `Array.map`, but for types.
- Basic shape:

```ts
type NewType = { [K in Keys]: ValueType };
//               ^ K takes each member of the union Keys in turn
```

- Most often the keys come from `keyof T`, and the value is `T[K]` (an **indexed access** — the original property's type):
  `{ [K in keyof T]: T[K] }` is a copy of `T`.
- Benefit: **one source type**, many derived shapes that stay in sync automatically.

### Modifiers
| Syntax | Effect | Built-in equivalent |
|---|---|---|
| `[K in keyof T]?: T[K]` | make optional | `Partial<T>` |
| `-?` (my addition) | remove optional | `Required<T>` |
| `readonly [K in keyof T]: T[K]` | make readonly | `Readonly<T>` |
| `-readonly` (my addition) | remove readonly ("Mutable") | — (write it yourself) |
| `[K in keyof T]: T[K] \| null` | change the value type | — |

- `+?` / `+readonly` also exist; `+` is just the default and rarely written.
- Mapped types over `keyof T` are **homomorphic**: they keep the original's `?` and `readonly` unless you change them (my addition).

### Key remapping with `as` (TS 4.1+)
- `[K in keyof T as NewKey]` renames each key. Usually combined with **template literal types** and `Capitalize`:
  `` [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] ``
- If the `as` clause produces **`never`**, that key is **dropped** — a way to filter properties (my addition).
- `string & K` is needed because `keyof T` can include `number | symbol`, and template literals only accept string-like types.

### Mapping over a plain union (my addition)
- Keys don't have to come from `keyof`: `{ [L in "en" | "hi"]: string }` → `{ en: string; hi: string }` — that's what `Record` does.

## Example
```ts
interface Product {
  id: number;
  name: string;
  price: number;
  readonly sku: string;
  discount?: number;
}

// 1. re-creating built-ins
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyRequired<T> = { [K in keyof T]-?: T[K] };
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };

const draft: MyPartial<Product> = { name: "Notebook" };

const locked: MyReadonly<Product> = { id: 1, name: "Pen", price: 10, sku: "P-1" };
// locked.price = 12;          // ❌ Cannot assign to 'price' because it is a read-only property

const full: MyRequired<Product> = { id: 2, name: "Bag", price: 500, sku: "B-2", discount: 5 };
// const noDiscount: MyRequired<Product> = { id: 3, name: "Cap", price: 99, sku: "C-3" }; // ❌ 'discount' is missing

const editable: Mutable<Product> = { ...full };
editable.sku = "B-2-NEW";      // allowed — readonly removed

// 2. change every value type
type Nullable<T> = { [K in keyof T]: T[K] | null };
const fromForm: Nullable<Pick<Product, "name" | "price">> = { name: "Lamp", price: null };

type Flags<T> = { [K in keyof T]: boolean };
const dirty: Flags<Pick<Product, "name" | "price">> = { name: true, price: false };

// 3. key remapping with `as` + template literal types
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface Student {
  name: string;
  marks: number;
}

const asha: Student = { name: "Asha", marks: 92 };
const studentGetters: Getters<Student> = {
  getName: () => asha.name,
  getMarks: () => asha.marks,
};
// studentGetters.getAge();   // ❌ Property 'getAge' does not exist

// 4. filtering keys: `as never` drops a key
type OnlyNumbers<T> = {
  [K in keyof T as T[K] extends number ? K : never]: T[K];
};
type ProductNumbers = OnlyNumbers<Product>;   // { id: number; price: number; discount?: number }
const nums: ProductNumbers = { id: 1, price: 10 };

// 5. mapping over a plain union of keys
type Lang = "en" | "hi" | "ta";
type Translations = MyRecord<Lang, string>;
const welcome: Translations = { en: "Welcome", hi: "Swagat", ta: "Vanakkam" };

// 6. event handlers from a type ("on" + Capitalized key)
type Handlers<T> = {
  [K in keyof T as `on${Capitalize<string & K>}Change`]?: (value: T[K]) => void;
};
const handlers: Handlers<Student> = {
  onNameChange: (v) => console.log(v.toUpperCase()),   // v: string
  onMarksChange: (v) => console.log(v.toFixed(1)),     // v: number
};

console.log(draft, locked, editable, fromForm, dirty, studentGetters.getName(), nums, welcome, handlers);
```

## Common mistakes / gotchas
- `keyof T` may include `number` and `symbol` keys — template literals reject `symbol`, so use `string & K` (or `Extract<K, string>`) before `Capitalize`.
- Mapped types are **shallow**: nested objects aren't transformed unless you recurse (see `05-recursive-types.md`).
- Readonly is compile-time only — `Mutable<T>` doesn't "unlock" anything at runtime and `MyReadonly<T>` doesn't freeze anything.
- Inside a mapped type use `T[K]` to keep the property's original type; writing `any` there throws away all the safety.
- Don't hand-write `{ [K in keyof T]?: T[K] }` when `Partial<T>` already exists — reach for built-ins first, custom mapped types when they don't fit.
- `?` and `readonly` are only copied when you map over `keyof T` (homomorphic). Mapping over a separate union like `"id" | "name"` builds fresh, plain properties — the original modifiers are lost. (my addition)

## My doubts / to revisit
- [ ] Mapped types on arrays/tuples — `{ [K in keyof T]: … }` with a tuple `T` keeps it a tuple. Try it.
- [ ] Combining mapped + conditional types into a `DeepPartial` / `DeepReadonly`
