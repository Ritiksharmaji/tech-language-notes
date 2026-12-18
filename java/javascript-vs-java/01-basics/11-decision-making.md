# Decision Making — JavaScript vs Java

> Companion to [11-decision-making.md](../../geeksforgeeks-notes/01-basics/11-decision-making.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| `if` condition | any value (truthy / falsy) | must be a `boolean` |
| `if-else-if` ladder | ✅ | ✅ same syntax |
| Classic `switch` with fall-through | ✅ compares with `===` | ✅ on `int`, `char`, `String`, enums |
| `switch` that returns a value | ❌ (use an object map or IIFE) | ✅ switch expression `->` (Java 14+) |
| Ternary `?:` | ✅ branches may have any types | ✅ branches must fit one type |
| Comparing strings | `===` compares content | `.equals()` — `==` compares references |

## 1. `if` / `else` — truthy vs strictly boolean

**JavaScript**
```js
const items = 0;
if (items) {
  console.log("has items");
} else {
  console.log("empty");          // empty   (0 is falsy)
}
const name = "";
if (!name) console.log("no name"); // no name
```

**Java**
```java
int items = 0;
if (items > 0) {
    System.out.println("has items");
} else {
    System.out.println("empty");   // empty
}
// if (items) { }   // ❌ incompatible types: int cannot be converted to boolean
String name = "";
if (name.isEmpty()) System.out.println("no name"); // no name
```

**What changed:** Java has no truthy/falsy — the condition must be a real `boolean`, so you write the comparison yourself.

## 2. `if-else-if` ladder and nested `if`

**JavaScript**
```js
function grade(marks) {
  if (marks >= 90) return "A";
  else if (marks >= 75) return "B";
  else if (marks >= 50) return "C";
  else return "F";
}
console.log(grade(92), grade(60), grade(30)); // A C F

const age = 20, hasId = true;
if (age >= 18) {
  if (hasId) console.log("Asha may enter"); // Asha may enter
}
```

**Java**
```java
String grade(int marks) {
    if (marks >= 90) return "A";
    else if (marks >= 75) return "B";
    else if (marks >= 50) return "C";
    else return "F";
}
System.out.println(grade(92) + " " + grade(60) + " " + grade(30)); // A C F

int age = 20;
boolean hasId = true;
if (age >= 18) {
    if (hasId) System.out.println("Asha may enter"); // Asha may enter
}
```

**What changed:** identical shape; only the typed parameters and return type are new.

## 3. Classic `switch` — fall-through in both

**JavaScript**
```js
function dayType(day) {
  switch (day) {
    case "SAT":
    case "SUN":
      return "weekend";
    case "MON":
      console.log("(start of week)");
      // falls through — no break
    default:
      return "weekday";
  }
}
console.log(dayType("SUN"));   // weekend
console.log(dayType("MON"));   // (start of week)  then  weekday
```

**Java**
```java
String dayType(String day) {
    switch (day) {
        case "SAT":
        case "SUN":
            return "weekend";
        case "MON":
            System.out.println("(start of week)");
            // falls through — no break
        default:
            return "weekday";
    }
}
System.out.println(dayType("SUN")); // weekend
System.out.println(dayType("MON")); // (start of week)  then  weekday
```

**What changed:** the old `switch` is the same, fall-through trap included. Java only allows `int`-like types, `char`, `String` and enums as the selector, and `case` labels must be constants.

## 4. Switch that produces a value

**JavaScript**
```js
// no switch expression — a lookup object is the usual trick
const price = (size) => ({ S: 100, M: 150, L: 200 })[size] ?? 0;
console.log(price("M"), price("XL")); // 150 0
```

**Java**
```java
int price(String size) {
    return switch (size) {
        case "S" -> 100;
        case "M" -> 150;
        case "L" -> 200;
        default -> 0;            // required: the switch must cover every value
    };
}
System.out.println(price("M") + " " + price("XL")); // 150 0

String kind = switch (3) {
    case 1, 2 -> "small";
    default -> {
        String s = "big";
        yield s;                 // yield returns a value from a block
    }
};
System.out.println(kind);        // big
```

**What changed:** Java 14+ has `switch` expressions with `->` arms: no fall-through, comma-separated labels, `yield` for blocks, and the compiler checks every case is covered.

## 5. Ternary `?:`

**JavaScript**
```js
const age = 16;
const label = age >= 18 ? "adult" : "minor";
console.log(label);                         // minor
const mixed = age > 10 ? "ten+" : 10;       // branches can be different types
console.log(typeof mixed);                  // string
```

**Java**
```java
int age = 16;
String label = age >= 18 ? "adult" : "minor";
System.out.println(label);                  // minor
// String mixed = age > 10 ? "ten+" : 10;   // ❌ incompatible types: bad type in conditional expression
Object mixed = age > 10 ? "ten+" : 10;      // only works if the target type fits both
System.out.println(mixed.getClass().getSimpleName()); // String
```

**What changed:** same syntax; Java's result must have a single type that both branches fit into.

## 6. Comparing strings in conditions

**JavaScript**
```js
const a = "ravi";
const b = ["r", "a", "v", "i"].join("");
console.log(a === b);   // true — strings compare by content
```

**Java**
```java
String a = "ravi";
String b = new StringBuilder("ivar").reverse().toString();
System.out.println(a == b);       // false — different objects
System.out.println(a.equals(b));  // true  — same characters
```

**What changed:** in Java `==` on objects checks "same object"; use `.equals()` in `if` conditions for strings (`switch` on `String` already uses `equals`).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Condition type | anything, truthy/falsy | `boolean` only |
| `if` / `else if` / nested | same | same |
| Classic `switch` | `===`, fall-through | constants only, fall-through |
| Value-returning switch | object map | `switch` expression with `->` / `yield` |
| Ternary | any branch types | branches must share a type |
| String equality | `===` | `.equals()` |
