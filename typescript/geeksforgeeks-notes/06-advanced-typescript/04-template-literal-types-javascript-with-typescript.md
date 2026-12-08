# Template Literal Types — JavaScript vs TypeScript

> Companion to [04-template-literal-types.md](04-template-literal-types.md). Each point shows how it looks in **plain JavaScript** first, then the same thing in **TypeScript**, and what changed.

## At a glance

JavaScript template strings **build** a string at runtime. TypeScript template literal types use the same backtick syntax to describe **which strings are allowed** — at compile time only. To check a string that arrives at runtime (user input, API data) you still need JS code such as a regex or a list lookup.

| | JavaScript | TypeScript |
|---|---|---|
| `` `btn-${size}` `` | builds one string value | `` `btn-${Size}` `` = a union of allowed strings |
| All combinations | nested loops | automatic: unions multiply |
| Validate a pattern | regex at runtime | `` `#${string}` ``, `` `${number}px` `` at compile time |
| Upper / capitalise | `.toUpperCase()`, `s[0].toUpperCase() + …` | `Uppercase<S>`, `Capitalize<S>` |
| Pull a part out of a string | `str.match(/…/)` | `` T extends `${infer A}/${infer B}` `` |
| Typo in a string | found at runtime (or never) | compile error |

## 1. Union combinations

**JavaScript** — generate every combination with loops, then check membership at runtime
```js
const sizes = ["small", "medium", "large"];
const colors = ["red", "blue"];
const tshirts = sizes.flatMap((s) => colors.map((c) => `${s}-${c}`));
console.log(tshirts.length);                   // 6
console.log(tshirts.includes("medium-blue"));  // true
console.log(tshirts.includes("huge-red"));     // false — only if you remember to check
```

**TypeScript**
```ts
type Size = "small" | "medium" | "large";
type Color = "red" | "blue";
type TShirt = `${Size}-${Color}`;          // 6 combinations, no loop

const order1: TShirt = "medium-blue";
// const order2: TShirt = "huge-red";      // ❌ Type '"huge-red"' is not assignable to type '"small-red" | "small-blue" | "medium-red" | "medium-blue" | "large-red" | "large-blue"'.
console.log(order1);                       // medium-blue
```

**What changed:** TS expands the union for you and rejects any other string before the code runs. The JS list is still needed if you must check strings at runtime.

## 2. API routes from a list of endpoints

**JavaScript** — validate the path when it's called
```js
const endpoints = ["users", "orders", "products"];
function callApi(path) {
  const ok = endpoints.some((e) => path === `/api/v1/${e}`);
  if (!ok) throw new Error(`unknown path ${path}`);
  return `GET ${path}`;
}
console.log(callApi("/api/v1/users"));     // GET /api/v1/users
try {
  callApi("/api/v1/payments");
} catch (e) {
  console.log(e.message);                  // unknown path /api/v1/payments
}
```

**TypeScript** — the bad call doesn't compile; a type guard bridges runtime strings
```ts
const endpoints = ["users", "orders", "products"] as const;
type Endpoint = (typeof endpoints)[number];
type ApiPath = `/api/v1/${Endpoint}`;

function callApi(path: ApiPath): string {
  return `GET ${path}`;
}
console.log(callApi("/api/v1/users"));     // GET /api/v1/users
// callApi("/api/v1/payments");            // ❌ Argument of type '"/api/v1/payments"' is not assignable to parameter of type '"/api/v1/users" | "/api/v1/orders" | "/api/v1/products"'.

// a plain string (e.g. from a URL bar) must be checked first
function isApiPath(s: string): s is ApiPath {
  return endpoints.some((e) => s === `/api/v1/${e}`);
}
const fromUser: string = "/api/v1/orders";
// callApi(fromUser);                      // ❌ Argument of type 'string' is not assignable to parameter of type '"/api/v1/users" | "/api/v1/orders" | "/api/v1/products"'.
if (isApiPath(fromUser)) console.log(callApi(fromUser));   // GET /api/v1/orders
```

**What changed:** literal paths in your code are checked at compile time; strings from outside still need the runtime check (here wrapped in a type guard).

## 3. Status messages from known statuses

**JavaScript**
```js
function statusMessage(status) {
  return `Request ${status}`;
}
console.log(statusMessage("loading"));   // Request loading
console.log(statusMessage("laoding"));   // Request laoding — typo goes straight to the UI
```

**TypeScript**
```ts
type Status = "success" | "error" | "loading";
type StatusMessage = `Request ${Status}`;

function statusMessage<S extends Status>(status: S): `Request ${S}` {
  return `Request ${status}`;
}
const msg: StatusMessage = statusMessage("loading");
// statusMessage("laoding");                 // ❌ Argument of type '"laoding"' is not assignable to parameter of type 'Status'.
// const bad: StatusMessage = "Request ok";  // ❌ Type '"Request ok"' is not assignable to type '"Request error" | "Request loading" | "Request success"'.
console.log(msg);                            // Request loading
```

**What changed:** only messages built from a real status are allowed — and the function's return type is the exact message.

## 4. Pattern types (infinite but shaped)

**JavaScript** — a regex is the only check
```js
const isHex = (s) => /^#[0-9a-fA-F]{6}$/.test(s);
const isPx = (s) => /^-?\d+(\.\d+)?px$/.test(s);
console.log(isHex("#6d28d9"), isHex("6d28d9"));   // true false
console.log(isPx("16px"), isPx("16em"));          // true false
```

**TypeScript**
```ts
type HexColor = `#${string}`;
type Pixels = `${number}px`;

const brand: HexColor = "#6d28d9";
const gap: Pixels = "16px";
// const bad: Pixels = "16em";        // ❌ Type '"16em"' is not assignable to type '`${number}px`'.
// const bad2: HexColor = "6d28d9";   // ❌ Type '"6d28d9"' is not assignable to type '`#${string}`'.
const loose: HexColor = "#not-a-colour";   // ✅ compiles — `${string}` accepts anything after '#'
console.log(brand, gap, loose);            // #6d28d9 16px #not-a-colour
```

**What changed:** TS enforces the **shape** (`#…`, `…px`) without a regex, but it's looser than a regex — it can't say "exactly 6 hex digits". Use a regex too when that matters.

## 5. Intrinsic string types

**JavaScript** — string methods on values
```js
const method = "post";
const upper = method.toUpperCase();
const handler = `handle${method[0].toUpperCase()}${method.slice(1)}`;
console.log(upper, handler);   // POST handlePost
```

**TypeScript** — the same transforms on string literal types
```ts
type Method = "get" | "post";
type UpperMethod = Uppercase<Method>;            // "GET" | "POST"
type Handler = `handle${Capitalize<Method>}`;   // "handleGet" | "handlePost"

const upper: UpperMethod = "POST";
const handler: Handler = "handlePost";
// const wrong: UpperMethod = "post";           // ❌ Type '"post"' is not assignable to type '"GET" | "POST"'. Did you mean '"POST"'?
console.log(upper, handler);                    // POST handlePost
```

**What changed:** `Uppercase` / `Capitalize` work on **types** and on whole unions at once; they don't transform any runtime string.

## 6. Event names from object keys

**JavaScript**
```js
const profile = { name: "Ravi", city: "Pune" };
const events = Object.keys(profile).map((k) => `${k}Changed`);
function on(event, cb) {
  if (!events.includes(event)) return console.log("never fires:", event);
  console.log("listening to", event);
  cb();
}
on("cityChanged", () => console.log("Ravi moved"));
// listening to cityChanged
// Ravi moved
on("ageChanged", () => {});   // never fires: ageChanged
```

**TypeScript**
```ts
interface Profile { name: string; city: string }
type ProfileEvent = `${keyof Profile & string}Changed`;   // "nameChanged" | "cityChanged"

function on(event: ProfileEvent, cb: () => void): void {
  console.log("listening to", event);
  cb();
}
on("cityChanged", () => console.log("Ravi moved"));
// listening to cityChanged
// Ravi moved
// on("ageChanged", () => {});   // ❌ Argument of type '"ageChanged"' is not assignable to parameter of type '"nameChanged" | "cityChanged"'.
```

**What changed:** the event names are derived from `Profile`'s keys — add a key and a new event name appears; misspell one and it won't compile.

## 7. Parsing strings (`infer`) vs regex

**JavaScript** — extract route params with a regex at runtime
```js
const route = "/users/:userId/posts/:postId";
const params = [...route.matchAll(/:(\w+)/g)].map((m) => m[1]);
console.log(params);   // [ 'userId', 'postId' ]

function buildUrl(p) {
  return `/users/${p.userId}/posts/${p.postId}`;
}
console.log(buildUrl({ userId: "asha" }));   // /users/asha/posts/undefined
```

**TypeScript** — extract the same names at compile time
```ts
type RouteParam<T extends string> =
  T extends `${string}:${infer Param}/${infer Rest}`
    ? Param | RouteParam<`/${Rest}`>
    : T extends `${string}:${infer Param}`
      ? Param
      : never;

type Params = RouteParam<"/users/:userId/posts/:postId">;   // "userId" | "postId"

function buildUrl(p: Record<Params, string>): string {
  return `/users/${p.userId}/posts/${p.postId}`;
}
console.log(buildUrl({ userId: "asha", postId: "42" }));   // /users/asha/posts/42
// buildUrl({ userId: "asha" });                           // ❌ Argument of type '{ userId: string; }' is not assignable to parameter of type 'Record<"userId" | "postId", string>'.
```

**What changed:** TS reads the param names out of the route **type**, so a missing param is a compile error instead of `undefined` in the URL.

## Summary

| Need | JavaScript | TypeScript |
|---|---|---|
| all combinations of options | `flatMap` loops | `` `${A}-${B}` `` |
| only known routes / messages | list + `includes` at runtime | template literal union |
| string shape (`#…`, `…px`) | regex | `` `#${string}` ``, `` `${number}px` `` (looser than regex) |
| upper / capitalise | `.toUpperCase()` | `Uppercase<S>` / `Capitalize<S>` |
| names from object keys | `Object.keys(o).map(...)` | `` `${keyof T & string}Changed` `` |
| extract parts of a string | `match` / `matchAll` | conditional type + `infer` |
| string from outside the program | check at runtime | still check at runtime (type guard) |
