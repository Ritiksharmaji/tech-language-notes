# Recursive Types — JavaScript vs TypeScript

> Companion to [05-recursive-types.md](05-recursive-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript already has recursive **data** (objects inside objects) and recursive **functions**. What it can't do is describe the shape of that nested data. TypeScript's recursive types describe it once, at every depth — and then disappear at runtime.

| | JavaScript | TypeScript |
|---|---|---|
| Nested data (lists, trees, JSON) | ✅ just objects / arrays | ✅ same values + a type that refers to itself |
| Recursive function over it | ✅ | ✅ same code, typed |
| Wrong shape deep inside | found when the function hits it | compile error at the exact spot |
| Deep readonly / deep partial | deep-freeze / deep-merge **functions** | `DeepReadonly<T>` / `DeepPartial<T>` **types** |
| Flatten nested arrays | `arr.flat(Infinity)` | `Flatten<T>` for the element type |
| No stopping point | stack overflow at runtime | circular-type error / impossible type |

## 1. Recursive interface — linked list

**JavaScript**
```js
function sumList(node) {
  return node === undefined ? 0 : node.value + sumList(node.next);
}
const list = { value: 1, next: { value: 2, next: { value: 3 } } };
console.log(sumList(list));                    // 6
console.log(sumList({ value: 1, next: 2 }));   // NaN — next should be a node, not a number
```

**TypeScript**
```ts
interface ListNode {
  value: number;
  next?: ListNode;          // optional = the stopping point
}

function sumList(node: ListNode | undefined): number {
  return node === undefined ? 0 : node.value + sumList(node.next);
}
const list: ListNode = { value: 1, next: { value: 2, next: { value: 3 } } };
console.log(sumList(list));                    // 6
// sumList({ value: 1, next: 2 });             // ❌ Type 'number' is not assignable to type 'ListNode'.
```

**What changed:** the same function, but every level of the list is checked against `ListNode`, so a bad `next` is caught at compile time instead of producing `NaN`.

## 2. Recursive type alias — folder tree

**JavaScript**
```js
function countFolders(f) {
  return 1 + (f.children ?? []).reduce((total, c) => total + countFolders(c), 0);
}
const root = {
  name: "projects",
  children: [{ name: "web", children: [{ name: "assets" }] }, { name: "mobile" }],
};
console.log(countFolders(root));   // 4
try {
  countFolders({ name: "docs", children: { name: "notes" } });   // object, not an array
} catch (e) {
  console.log(e.message);          // (f.children ?? []).reduce is not a function
}
```

**TypeScript**
```ts
type Folder = {
  name: string;
  children?: Folder[];
};

function countFolders(f: Folder): number {
  return 1 + (f.children ?? []).reduce((total, c) => total + countFolders(c), 0);
}
const root: Folder = {
  name: "projects",
  children: [{ name: "web", children: [{ name: "assets" }] }, { name: "mobile" }],
};
console.log(countFolders(root));   // 4
// countFolders({ name: "docs", children: { name: "notes" } });   // ❌ Object literal may only specify known properties, and 'name' does not exist in type 'Folder[]'.
```

**What changed:** `children?: Folder[]` says "an array of the same shape, any depth" — the wrong shape fails before it runs.

## 3. Generic recursive type — comment thread

**JavaScript**
```js
function depth(node) {
  return 1 + Math.max(0, ...node.children.map(depth));
}
const comments = {
  value: "Asha: Nice post!",
  children: [{ value: "Ravi: Thanks!", children: [{ value: "Asha: 👍", children: [] }] }],
};
console.log(depth(comments));   // 3
try {
  depth({ value: "Ravi: hi" });   // children forgotten
} catch (e) {
  console.log(e.constructor.name);   // TypeError
}
```

**TypeScript**
```ts
interface TreeNode<T> {
  value: T;
  children: TreeNode<T>[];
}

function depth<T>(node: TreeNode<T>): number {
  return 1 + Math.max(0, ...node.children.map(depth));
}
const comments: TreeNode<string> = {
  value: "Asha: Nice post!",
  children: [{ value: "Ravi: Thanks!", children: [{ value: "Asha: 👍", children: [] }] }],
};
console.log(depth(comments));   // 3
// depth({ value: "Ravi: hi" });   // ❌ Argument of type '{ value: string; }' is not assignable to parameter of type 'TreeNode<string>'.
// const mixed: TreeNode<string> = { value: "a", children: [{ value: 1, children: [] }] };   // ❌ Type 'number' is not assignable to type 'string'.
```

**What changed:** one generic type works for a tree of any value type, and keeps that value type the same at every level.

## 4. Recursive function type — chainable counter

**JavaScript**
```js
function makeCounter(total = 0) {
  const fn = (step) => makeCounter(total + step);
  fn.total = total;
  return fn;
}
console.log(makeCounter()(2)(3)(5).total);     // 10
console.log(makeCounter()(2)("3")(5).total);   // 235 — "3" turned it into string concatenation
```

**TypeScript**
```ts
type Counter = {
  (step: number): Counter;   // calling a Counter returns a Counter
  total: number;
};

function makeCounter(total = 0): Counter {
  const fn = ((step: number) => makeCounter(total + step)) as Counter;
  fn.total = total;
  return fn;
}
console.log(makeCounter()(2)(3)(5).total);     // 10
// makeCounter()(2)("3")(5);                   // ❌ Argument of type 'string' is not assignable to parameter of type 'number'.
```

**What changed:** the type says "this returns itself", so every call in the chain is checked.

## 5. Recursive union — any JSON value

**JavaScript** — anything can go in; `JSON.stringify` quietly changes or drops what isn't JSON
```js
const config = {
  name: "notes",
  when: new Date(0),          // becomes a string
  build: () => "x",           // dropped
  skip: undefined,            // dropped
};
console.log(JSON.stringify(config));   // {"name":"notes","when":"1970-01-01T00:00:00.000Z"}
const back = JSON.parse(JSON.stringify(config));
console.log(typeof back.when);         // string — not a Date any more
```

**TypeScript**
```ts
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const config: Json = {
  name: "notes",
  tags: ["ts", "advanced"],
  build: { minify: true, targets: ["es2022", null] },
};
// const bad: Json = { when: new Date(0) };   // ❌ Type '{ when: Date; }' is not assignable to type 'Json'.
const back: Json = JSON.parse(JSON.stringify(config));   // JSON.parse returns any — still validate real input
console.log(JSON.stringify(back));   // {"name":"notes","tags":["ts","advanced"],"build":{"minify":true,"targets":["es2022",null]}}
```

**What changed:** `Json` refers to itself inside arrays and objects, so non-JSON values (like `Date`) are rejected at any depth. `JSON.parse` still returns `any`, so runtime validation is still on you.

## 6. Deep readonly / deep partial

**JavaScript** — functions that walk the object
```js
function deepFreeze(obj) {
  for (const v of Object.values(obj)) {
    if (typeof v === "object" && v !== null) deepFreeze(v);
  }
  return Object.freeze(obj);
}
function deepMerge(target, patch) {
  const out = { ...target };
  for (const [k, v] of Object.entries(patch)) {
    out[k] = typeof v === "object" && v !== null ? deepMerge(target[k] ?? {}, v) : v;
  }
  return out;
}
const settings = deepFreeze({
  theme: { mode: "dark", accent: "violet" },
  notifications: { email: true, push: false },
});
settings.theme.mode = "light";   // ignored silently (sloppy mode)
const updated = deepMerge(settings, { theme: { acent: "saffron" } });   // typo slips in
console.log(settings.theme.mode, updated.theme);
// dark { mode: 'dark', accent: 'violet', acent: 'saffron' }
```

**TypeScript** — types that walk the type
```ts
type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

interface Settings {
  theme: { mode: "light" | "dark"; accent: string };
  notifications: { email: boolean; push: boolean };
}

const settings: DeepReadonly<Settings> = {
  theme: { mode: "dark", accent: "violet" },
  notifications: { email: true, push: false },
};
// settings.theme.mode = "light";                        // ❌ Cannot assign to 'mode' because it is a read-only property.
const patch: DeepPartial<Settings> = { theme: { accent: "saffron" } };
// const typo: DeepPartial<Settings> = { theme: { acent: "saffron" } };   // ❌ Object literal may only specify known properties, but 'acent' does not exist in type '{ mode?: "light" | "dark" | undefined; accent?: string | undefined; }'. Did you mean to write 'accent'?
console.log(settings.theme.mode, patch.theme?.accent);   // dark saffron
```

**What changed:** the types check every nested level at compile time but do nothing at runtime — use `deepFreeze` too if you need the object actually frozen.

## 7. Flatten nested arrays

**JavaScript**
```js
const nested = [[[1, 2]], [[3]]];
const flat = nested.flat(Infinity);
console.log(flat);   // [ 1, 2, 3 ]
```

**TypeScript**
```ts
type Flatten<T> = T extends readonly (infer E)[] ? Flatten<E> : T;
type Inner = Flatten<number[][][]>;   // number

const nested: number[][][] = [[[1, 2]], [[3]]];
const flat: Inner[] = nested.flat(Infinity) as Inner[];
// const wrong: Inner = "7";          // ❌ Type 'string' is not assignable to type 'number'.
console.log(flat);   // [ 1, 2, 3 ]
```

**What changed:** the recursive conditional type unwraps arrays until it reaches the element type; the runtime work is still `.flat`.

## 8. The stopping point

**JavaScript** — no base case means a runtime crash
```js
function countDown(n) {
  return countDown(n - 1);       // no stopping point
}
try {
  countDown(3);
} catch (e) {
  console.log(e.message);        // Maximum call stack size exceeded
}
```

**TypeScript** — a type with no wrapping or no base case is rejected or unusable
```ts
// type Bad = Bad | string;           // ❌ Type alias 'Bad' circularly references itself.
interface Endless { next: Endless }   // compiles, but no finite value can ever satisfy it
type Good = { value: number; next: Good | null };   // null = stopping point
const g: Good = { value: 1, next: { value: 2, next: null } };
const e: Endless | null = null;
console.log(g.next?.value, e);        // 2 null
```

**What changed:** TS catches some missing base cases at compile time; a recursive **type** never makes a recursive **function** safe — a huge tree can still overflow the stack.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| linked list / tree | nested objects | `interface Node { next?: Node }` / `type Tree = { children?: Tree[] }` |
| reusable tree | same code, any values mixed | `TreeNode<T>` |
| function returning itself | works, unchecked | `type Counter = { (n: number): Counter }` |
| JSON data | anything, stringify drops the rest | `type Json = … \| Json[] \| { [k: string]: Json }` |
| deep freeze / deep patch | recursive functions | `DeepReadonly<T>` / `DeepPartial<T>` |
| flatten arrays | `.flat(Infinity)` | `Flatten<T>` |
| stopping point | `if` base case | `?`, `\| null`, or `[]` |
