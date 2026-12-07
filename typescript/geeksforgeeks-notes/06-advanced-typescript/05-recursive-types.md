# Recursive Types & Interfaces in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-are-recursive-types-interfaces-in-typescript/
**Date studied:** 2026-12-07

## Key points
- A recursive type **refers to itself** in its own definition. Perfect for data that nests to an unknown depth: linked lists, trees, menus, comments with replies, folders, JSON.
- Every recursive structure needs a **way to stop** — usually an optional property (`next?`), a `null` option, or an empty array of children. Otherwise you could never create a value.

| Form | Example | Good for |
|---|---|---|
| recursive interface | `interface Node { value: number; next?: Node }` | linked lists, object shapes |
| recursive type alias | `type Tree = { value: string; children?: Tree[] }` | trees, unions |
| generic recursive | `interface ListNode<T> { value: T; next?: ListNode<T> }` | reusable structures |
| recursive function type | `type Step = () => Step \| null` | functions that return themselves (chaining) |

### Recursive type aliases in unions (my addition)
- Since TS 3.7 a type alias can refer to itself inside unions / arrays / objects:
  `type Json = string | number | boolean | null | Json[] | { [key: string]: Json };`
- Since TS 4.1 recursive **conditional** types are allowed, which unlocks deep utilities like `DeepReadonly` / `DeepPartial` and string parsing.

### Deep utilities (my addition)
| Type | What it does |
|---|---|
| `DeepPartial<T>` | `Partial` at every level |
| `DeepReadonly<T>` | `Readonly` at every level |
| `Flatten<T>` | unwrap nested arrays: `number[][][]` → `number` |

- TS stops at a **depth limit** (roughly 100 nested instantiations, or 1000 for tail-recursive conditional types) and reports "Type instantiation is excessively deep and possibly infinite".

## Example
```ts
// 1. recursive interface — linked list
interface ListNode {
  value: number;
  next?: ListNode;          // optional = the stopping point
}

const list: ListNode = { value: 1, next: { value: 2, next: { value: 3 } } };

function sumList(node: ListNode | undefined): number {
  return node === undefined ? 0 : node.value + sumList(node.next);
}
sumList(list);   // 6

// 2. recursive type alias — tree (folders)
type Folder = {
  name: string;
  children?: Folder[];
};

const root: Folder = {
  name: "projects",
  children: [
    { name: "web", children: [{ name: "assets" }] },
    { name: "mobile" },
  ],
};

function countFolders(f: Folder): number {
  return 1 + (f.children ?? []).reduce((total, c) => total + countFolders(c), 0);
}
countFolders(root);   // 4

// 3. generic recursive type
interface TreeNode<T> {
  value: T;
  children: TreeNode<T>[];
}

const comments: TreeNode<string> = {
  value: "Asha: Nice post!",
  children: [
    { value: "Ravi: Thanks!", children: [{ value: "Asha: 👍", children: [] }] },
  ],
};

function depth<T>(node: TreeNode<T>): number {
  return 1 + Math.max(0, ...node.children.map(depth));
}
depth(comments);   // 3

// 4. recursive function type — a chainable counter
type Counter = {
  (step: number): Counter;
  total: number;
};

function makeCounter(total = 0): Counter {
  const fn = ((step: number) => makeCounter(total + step)) as Counter;
  fn.total = total;
  return fn;
}
makeCounter()(2)(3)(5).total;   // 10

// 5. recursive union — any valid JSON value
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const config: Json = {
  name: "notes",
  tags: ["ts", "advanced"],
  build: { minify: true, targets: ["es2022", null] },
};
// const badJson: Json = { when: new Date() };   // ❌ Date is not a Json value

// 6. recursive mapped + conditional types — deep utilities
type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

interface Settings {
  theme: { mode: "light" | "dark"; accent: string };
  notifications: { email: boolean; push: boolean };
}

const settings: DeepReadonly<Settings> = {
  theme: { mode: "dark", accent: "violet" },
  notifications: { email: true, push: false },
};
// settings.theme.mode = "light";   // ❌ read-only even at the nested level

const patch: DeepPartial<Settings> = { theme: { accent: "saffron" } };   // nested fields optional too

// 7. recursive conditional type — flatten nested arrays
type Flatten<T> = T extends readonly (infer E)[] ? Flatten<E> : T;
type Inner = Flatten<number[][][]>;   // number
const n: Inner = 7;

console.log(list, root, comments, config, settings, patch, n);
```

## Common mistakes / gotchas
- **No stopping point** = impossible type: `interface Bad { next: Bad }` compiles, but you can't build a finite value of it. Make the self-reference optional, nullable, or an array.
- An alias that refers to itself **directly**, not wrapped in an object, array or tuple (e.g. `type Bad = Bad | string`), errors with "Type alias 'Bad' circularly references itself". (my addition)
- Very deep or infinite recursion → "Type instantiation is excessively deep and possibly infinite". Add a base case, or limit depth.
- The recursion in a **type** doesn't make your **functions** safe — runtime recursion over a huge tree can still overflow the call stack.
- `DeepReadonly` without the function check would turn methods into weird mapped objects — handle functions (and often `Date`, `Map`) as leaves. (my addition)
- `JSON.parse` returns `any`, not `Json` — annotate it yourself (`const data: Json = JSON.parse(text)`) and still validate at runtime.

## My doubts / to revisit
- [ ] Tail-recursive conditional types — how TS 4.5+ raises the depth limit and how to write them
- [ ] `DeepReadonly` for `Map`, `Set`, and arrays (use `ReadonlyMap`, `ReadonlyArray`)
