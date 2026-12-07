# Template Literal Types in TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/what-are-template-literal-types-in-typescript/
**Date studied:** 2026-12-07

## Key points
- Template literal types use the **same backtick syntax as JS template strings**, but at the type level, to build new **string literal types**.

```ts
type Greeting = `hello ${string}`;   // any string starting with "hello "
type Size = "sm" | "lg";
type Btn = `btn-${Size}`;            // "btn-sm" | "btn-lg"
```

- Allowed inside `${}`: `string`, `number`, `bigint`, `boolean`, `null`, `undefined` and literal / union types of those.
- **Unions multiply**: every combination is produced. `` `${"a" | "b"}-${"x" | "y"}` `` → `"a-x" | "a-y" | "b-x" | "b-y"`.
- Typical uses from the article: allowed **message patterns**, **API route strings** built from a list of endpoints, **status messages** limited to known statuses. Mistyped strings fail at compile time.

### Intrinsic string types (my addition — not in the article)
| Type | Result |
|---|---|
| `Uppercase<"hi">` | `"HI"` |
| `Lowercase<"HI">` | `"hi"` |
| `Capitalize<"name">` | `"Name"` |
| `Uncapitalize<"Name">` | `"name"` |

- These are built into the compiler and work on unions too: `Uppercase<"a" | "b">` → `"A" | "B"`.

### Combining with other features (my addition)
| Combined with | Use |
|---|---|
| mapped types `as` | rename keys: `` `get${Capitalize<K>}` `` |
| conditional + `infer` | parse strings: `` T extends `${infer A}/${infer B}` ? … `` |
| `keyof` | event names from object keys: `` `${keyof T & string}Changed` `` |

- Pattern types like `` `#${string}` `` or `` `${number}px` `` accept **infinitely many** strings but still enforce the shape.

## Example
```ts
// 1. union combinations
type Size = "small" | "medium" | "large";
type Color = "red" | "blue";
type TShirt = `${Size}-${Color}`;    // 6 combinations

const order1: TShirt = "medium-blue";
// const order2: TShirt = "huge-red";   // ❌ not assignable to type TShirt

// 2. API routes from a list of endpoints
type Endpoint = "users" | "orders" | "products";
type ApiPath = `/api/v1/${Endpoint}`;

function callApi(path: ApiPath): string {
  return `GET ${path}`;
}
callApi("/api/v1/users");
// callApi("/api/v1/payments");   // ❌ "payments" is not an endpoint

// 3. status messages limited to known statuses
type Status = "success" | "error" | "loading";
type StatusMessage = `Request ${Status}`;
const msg: StatusMessage = "Request loading";

// 4. pattern types (infinite but shaped)
type HexColor = `#${string}`;
type Pixels = `${number}px`;
const brand: HexColor = "#6d28d9";
const gap: Pixels = "16px";
// const bad: Pixels = "16em";      // ❌ must end in "px"
// const bad2: HexColor = "6d28d9"; // ❌ missing '#'

// 5. intrinsic string types
type Method = "get" | "post";
type UpperMethod = Uppercase<Method>;             // "GET" | "POST"
type Handler = `handle${Capitalize<Method>}`;    // "handleGet" | "handlePost"
const m: UpperMethod = "POST";
const h: Handler = "handleGet";

// 6. event names from object keys
interface Profile {
  name: string;
  city: string;
}
type ProfileEvent = `${keyof Profile & string}Changed`;   // "nameChanged" | "cityChanged"

function on(event: ProfileEvent, cb: () => void): void {
  console.log("listening to", event);
  cb();
}
on("cityChanged", () => console.log("Ravi moved"));
// on("ageChanged", () => {});      // ❌ Profile has no 'age'

// 7. parsing strings with infer
type RouteParam<T extends string> =
  T extends `${string}:${infer Param}/${infer Rest}`
    ? Param | RouteParam<`/${Rest}`>
    : T extends `${string}:${infer Param}`
      ? Param
      : never;

type Params = RouteParam<"/users/:userId/posts/:postId">;   // "userId" | "postId"

function buildUrl(params: Record<Params, string>): string {
  return `/users/${params.userId}/posts/${params.postId}`;
}
buildUrl({ userId: "asha", postId: "42" });
// buildUrl({ userId: "asha" });     // ❌ Property 'postId' is missing

console.log(order1, msg, brand, gap, m, h);
```

## Common mistakes / gotchas
- Template literal types exist **only at compile time** — they don't generate or validate strings at runtime. Data from an API or user input is just `string` until you check it.
- Big unions multiply fast: 3 × 10 × 20 = 600 members. TS has a limit (≈100,000 members) and big unions slow the editor down. (my addition)
- `` `${keyof T}` `` errors if `T` may have `symbol` keys — use `keyof T & string`.
- A plain `string` variable is **not** assignable to `` `/api/v1/${Endpoint}` `` even if its value happens to match — build it with a literal, or narrow it with a type guard.
- `` `${number}px` `` accepts `"1e3px"` and `"-0.5px"` too — anything JS would parse as a number. (my addition)
- `Capitalize<string>` is just `string` — intrinsics only do useful work on literal types.

## My doubts / to revisit
- [ ] Write a type guard `isApiPath(s: string): s is ApiPath` to bridge runtime strings to these types
- [ ] How libraries like typed routers use `infer` with template literals to type URL params
