# Introduction to TypeScript

**Source:** https://www.geeksforgeeks.org/typescript/introduction-to-typescript/
**Date studied:** 2026-12-07

## Key points
- TypeScript = JavaScript **+ static types**. It's a *superset*: every valid JS file is already valid TS.
- Browsers and Node don't run `.ts` directly — the compiler (`tsc`) **transpiles** it to plain `.js`.
- Types are checked at **compile time**, so many bugs (typos, wrong argument types, missing properties) show up in the editor before the code ever runs.
- After compiling, the types are erased — the output is ordinary JavaScript, so there's no runtime cost.
- Comments work exactly like JS: `// single line` and `/* multi-line */`.
- Where it's used:
  - **Frontend** — DOM and event handling; React, Angular, Vue, Next.js, Remix and Astro all support it.
  - **Backend** — Node.js with Express, NestJS or Fastify for APIs, database and file work.

## Example
```ts
// hello.ts
const greeting: string = "Hello, TypeScript";
console.log(greeting);
```

```bash
npx tsc hello.ts   # creates hello.js
node hello.js      # run in Node
```
To run it in a browser instead, load the generated `hello.js` with a `<script>` tag and check the console.

Quick way to see the benefit:
```ts
let count: number = 5;
count = "five"; // ❌ Error: Type 'string' is not assignable to type 'number'
```
Plain JS would accept this silently and fail later.

## Common mistakes / gotchas
- Type errors **don't stop `tsc` from emitting JS** by default — the `.js` file is still created. Use `"noEmitOnError": true` in `tsconfig.json` if you want it to stop.
- Types only exist at compile time. You can't check a TS type with `typeof` at runtime (e.g. no `if (x is MyInterface)`).
- Running `npx tsc file.ts` ignores `tsconfig.json`; run plain `npx tsc` to use the project config.
- To skip the separate compile step while learning: `npx tsx hello.ts` runs a `.ts` file directly.

## My doubts / to revisit
- [ ] JavaScript vs TypeScript — detailed differences (separate GfG article)
- [ ] Installation topic (global `typescript` install vs `npx`)
- [ ] What `tsconfig.json` options matter most → see `05-modules-and-configuration/`
