# Jump Statements in Java

**Source:** https://www.geeksforgeeks.org/java/jump-statements-in-java/
**Date studied:** 2026-12-08

## Key points
- Jump statements move control to another place instead of continuing line by line. The article covers `break`, `continue` and `return`. Java has **no `goto`** (reserved but unused).
- Full list of ways to jump (my addition): `break`, `continue`, `return`, `throw`, and `yield` (inside switch expressions).

### `break`
- Exits the **nearest enclosing** loop (`for`, `while`, `do`) or `switch` immediately; execution continues after it.
- Inside a nested loop, plain `break` exits **only the inner** loop.

### `continue`
- Skips the rest of the **current iteration** and starts the next one.
- Where it jumps (more precise than the article): in a `for` loop it goes to the **update** (`i++`) and then the condition; in `while`/`do-while` it goes straight to the condition. That's why `continue` in a `while` loop placed before the increment causes an infinite loop.
- Not allowed in `switch` alone — only inside loops.

### Labeled `break` / `continue`
- Put a label before a loop: `outer: for (...)`. Then `break outer;` exits **both** loops; `continue outer;` jumps to the **next iteration of the outer** loop (my addition: the article only shows labeled break).
- Labeled `break` also works on any labeled **block** `{ }` (not just loops) — rarely used.
- Labels are the "structured goto" replacement. Often a clearer alternative is to move the nested loops into a method and `return`.

### `return`
- Leaves the current method and goes back to the caller.
- In a `void` method: `return;` (optional at the end). In a non-void method: `return value;` is **required on every path**.
- Code directly after an unconditional `return`/`break`/`continue` in the same block is **unreachable** → compile error (my addition).
- `return` inside `try` still runs `finally` first (my addition).

### `throw` and `yield` (my addition)
- `throw new X(...)` jumps to the nearest matching `catch` (possibly in a caller), or ends the thread.
- `yield value;` exits a `{ }` block inside a switch **expression** with that value.

| Statement | Leaves | Goes to |
|---|---|---|
| `break` | innermost loop/switch | statement after it |
| `break label` | labeled loop/block | statement after it |
| `continue` | current iteration | update/condition of innermost loop |
| `continue label` | current iteration of labeled loop | its next iteration |
| `return` | method | caller |
| `throw` | everything up to a matching `catch` | the `catch` |
| `yield` | switch-expression block | the switch's result |

## Example
```java
public class Main {
    public static void main(String[] args) {
        // break: stop at the first negative number
        int[] readings = {4, 7, -1, 9};
        for (int r : readings) {
            if (r < 0) {
                break;
            }
            System.out.print(r + " ");
        }
        System.out.println();                        // 4 7

        // continue: skip odd numbers
        for (int i = 0; i < 6; i++) {
            if (i % 2 != 0) {
                continue;                            // jumps to i++ then the condition
            }
            System.out.print(i + " ");
        }
        System.out.println();                        // 0 2 4

        // plain break inside nested loops only leaves the inner loop
        for (int row = 1; row <= 2; row++) {
            for (int col = 1; col <= 3; col++) {
                if (col == 2) break;
                System.out.print(row + "" + col + " ");
            }
        }
        System.out.println();                        // 11 21

        // labeled break: leave both loops when we find the target
        int[][] grid = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int target = 5;
        String found = "not found";
        search:
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] == target) {
                    found = "at (" + r + "," + c + ")";
                    break search;
                }
            }
        }
        System.out.println(target + " found " + found);  // 5 found at (1,1)

        // labeled continue: skip the rest of a row
        outer:
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[r].length; c++) {
                if (grid[r][c] % 2 == 0) {
                    continue outer;                  // first even number ends this row
                }
                System.out.print(grid[r][c] + " ");
            }
        }
        System.out.println();                        // 1 7

        // return
        System.out.println(firstVowel("Ravi"));      // a
        System.out.println(firstVowel("xyz"));       // none
        greet("");                                   // (prints nothing: early return)
        greet("Asha");                               // Hello, Asha
        System.out.println(withFinally());           // finally runs
                                                     // 1

        // yield inside a switch expression
        int score = 85;
        String band = switch (score / 10) {
            case 10, 9 -> "A";
            case 8 -> {
                String b = score >= 85 ? "B+" : "B";
                yield b;
            }
            default -> "C";
        };
        System.out.println(band);                    // B+

        // throw: jumps straight to the catch
        try {
            checkAge(-3);
            System.out.println("not reached");
        } catch (IllegalArgumentException e) {
            System.out.println("caught " + e.getMessage()); // caught bad age -3
        }
    }

    static String firstVowel(String word) {
        for (char ch : word.toCharArray()) {
            if ("aeiou".indexOf(ch) >= 0) {
                return String.valueOf(ch);           // leaves the loop AND the method
            }
        }
        return "none";                               // required: every path must return
    }

    static void greet(String name) {
        if (name.isEmpty()) {
            return;                                  // early exit from a void method
        }
        System.out.println("Hello, " + name);
    }

    static int withFinally() {
        try {
            return 1;
        } finally {
            System.out.println("finally runs");      // runs before the value is returned
        }
    }

    static void checkAge(int age) {
        if (age < 0) {
            throw new IllegalArgumentException("bad age " + age);
        }
    }

    // ❌ static int noReturn(int x) { if (x > 0) return 1; }
    //    error: missing return statement
    // ❌ return 1; System.out.println("after");
    //    error: unreachable statement
}
```

## Common mistakes / gotchas
- Expecting `break` to exit all nested loops — it only exits the innermost; use a label or a method + `return`.
- `continue` in a `while` loop before the counter update → infinite loop.
- `break` outside a loop/switch → `error: break outside switch or loop`; `continue` outside a loop → `error: continue outside of loop`.
- Missing `return` on some path of a non-void method → `error: missing return statement`.
- Statements after `return`/`break` in the same block → `error: unreachable statement`.
- `return` (or `throw`) inside `finally` overrides the try's return value / swallows exceptions — never do that.
- Overusing labels makes code hard to follow; extract a method instead.

## My doubts / to revisit
- [ ] What happens to a `return` value in `try` if `finally` modifies the returned variable (primitive vs object)?
- [ ] Is labeled `break` on a plain block ever useful in real code?
