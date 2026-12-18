# Jump Statements — JavaScript vs Java

> Companion to [13-jump-statements.md](../../geeksforgeeks-notes/01-basics/13-jump-statements.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| `break` / `continue` | ✅ | ✅ same |
| Labeled `break` / `continue` | ✅ | ✅ same syntax |
| `break` out of `forEach` callback | ❌ (use `for...of` or `some`) | ❌ (same problem with `forEach` lambdas) |
| `return` | any value, or `undefined` | must match the declared return type |
| Missing `return` | returns `undefined` | compile error |
| `throw` | any value | only `Throwable` objects |
| `yield` | generators | value from a `switch` expression block |

## 1. `break` and `continue`

**JavaScript**
```js
const nums = [4, 7, -1, 9, 2];
for (const n of nums) {
  if (n < 0) break;          // stop at the first negative
  if (n % 2 === 0) continue; // skip evens
  console.log(n);            // 7
}
```

**Java**
```java
int[] nums = {4, 7, -1, 9, 2};
for (int n : nums) {
    if (n < 0) break;
    if (n % 2 == 0) continue;
    System.out.println(n);   // 7
}
```

**What changed:** nothing but the types — `break` leaves the loop (or `switch`), `continue` jumps to the next iteration.

## 2. Labeled `break` — leaving nested loops

**JavaScript**
```js
const grid = [[1, 2], [3, 42], [5, 6]];
let found = null;
search:
for (let r = 0; r < grid.length; r++) {
  for (let c = 0; c < grid[r].length; c++) {
    if (grid[r][c] === 42) { found = [r, c]; break search; }
  }
}
console.log(found); // [ 1, 1 ]
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        int[][] grid = {{1, 2}, {3, 42}, {5, 6}};
        String found = "none";
        search:
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] == 42) { found = r + "," + c; break search; }
            }
        }
        System.out.println(found); // 1,1
    }
}
```

**What changed:** identical syntax — a label before the loop, `break label;`. Java has `goto` as a reserved word but no `goto`; labels are the tool instead.

## 3. Labeled `continue`

**JavaScript**
```js
const rows = [[1, 2, 3], [4, -5, 6], [7, 8, 9]];
const clean = [];
outer:
for (const row of rows) {
  for (const x of row) if (x < 0) continue outer; // skip the whole row
  clean.push(row.join(""));
}
console.log(clean); // [ '123', '789' ]
```

**Java**
```java
public class Main {
    public static void main(String[] args) {
        int[][] rows = {{1, 2, 3}, {4, -5, 6}, {7, 8, 9}};
        java.util.List<String> clean = new java.util.ArrayList<>();
        outer:
        for (int[] row : rows) {
            for (int x : row) if (x < 0) continue outer;
            clean.add(java.util.Arrays.toString(row));
        }
        System.out.println(clean); // [[1, 2, 3], [7, 8, 9]]
    }
}
```

**What changed:** same; `continue outer` jumps to the next iteration of the labeled loop.

## 4. Jumping out of `forEach`

**JavaScript**
```js
const names = ["Asha", "Ravi", "Meera"];
// names.forEach(n => { if (n === "Ravi") break; }); // SyntaxError: Illegal break statement
names.forEach((n) => {
  if (n === "Ravi") return;     // only skips this callback, like continue
  console.log(n);               // Asha, Meera
});
console.log(names.some((n) => n === "Ravi")); // true — `some` stops early
```

**Java**
```java
List<String> names = List.of("Asha", "Ravi", "Meera");
// names.forEach(n -> { if (n.equals("Ravi")) break; }); // ❌ break outside switch or loop
names.forEach(n -> {
    if (n.equals("Ravi")) return;   // only ends this lambda call
    System.out.println(n);          // Asha, Meera
});
System.out.println(names.stream().anyMatch(n -> n.equals("Ravi"))); // true — stops early
```

**What changed:** same trap in both — inside a callback/lambda, `return` acts like `continue`; for an early exit use a plain loop or `anyMatch` / `takeWhile` (JS: `some` / `find`).

## 5. `return` — typed in Java

**JavaScript**
```js
function check(age) {
  if (age >= 18) return "adult";
  // forgot the other branch
}
console.log(check(20), check(10)); // adult undefined
```

**Java**
```java
String check(int age) {
    if (age >= 18) return "adult";
    return "minor";
}
// String check2(int age) { if (age >= 18) return "adult"; }  // ❌ missing return statement
System.out.println(check(20) + " " + check(10)); // adult minor
void log(String m) {
    if (m.isEmpty()) return;     // bare return is only allowed in void methods
    System.out.println(m);
}
log("hi");                        // hi
```

**What changed:** Java checks every path returns a value of the declared type; JS silently returns `undefined`.

## 6. `throw` and `yield`

**JavaScript**
```js
try { throw "plain string"; } catch (e) { console.log(typeof e); } // string — anything can be thrown

function* count() { yield 1; yield 2; }   // yield = generator
console.log([...count()]);                // [ 1, 2 ]
```

**Java**
```java
try {
    throw new IllegalArgumentException("bad input");   // must be a Throwable
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());                // bad input
}
// throw "plain string";   // ❌ incompatible types: String cannot be converted to Throwable

int code = 2;
String msg = switch (code) {
    case 1 -> "ok";
    default -> {
        String s = "error " + code;
        yield s;                    // yield = value of this switch block
    }
};
System.out.println(msg);            // error 2
```

**What changed:** Java can only throw `Throwable` objects; `yield` means something different — it returns a value from a `switch` expression block (Java has no generators).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| `break` / `continue` | same | same |
| Labels | `label: for ...` | same |
| Exit from `forEach` | not possible; use `some` / loop | not possible; use `anyMatch` / loop |
| `return` | untyped, `undefined` default | typed, checked on every path |
| `throw` | any value | `Throwable` only |
| `yield` | generators | `switch` expression blocks |
