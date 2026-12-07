// 01 - Basic types
// Run: npx tsx typescript/examples/01-basics.ts

const name: string = "TypeScript";
const version: number = 5;
const isTyped: boolean = true;

const langs: string[] = ["TypeScript", "JavaScript", "Java"];
const pair: [string, number] = ["year", 2026];

function greet(who: string, excited = false): string {
  return `Hello, ${who}${excited ? "!" : "."}`;
}

console.log(greet(name, isTyped), version, langs, pair);
