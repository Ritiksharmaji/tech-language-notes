# Decision Making in Java

**Source:** https://www.geeksforgeeks.org/java/decision-making-javaif-else-switch-break-continue-jump/
**Date studied:** 2026-12-08

## Key points
- Decision-making (conditional) statements pick which code runs based on a condition. In Java the condition **must be a `boolean`** — no "truthy" ints/strings like C or JavaScript.
- Forms covered by the article: `if`, `if-else`, nested `if`, `if-else-if` ladder, `switch`, ternary `?:`.

### `if` / `if-else`
- `if (cond) { ... }` runs the block only when `cond` is true; `else { ... }` runs otherwise.
- Without braces, only the **next single statement** belongs to the `if`. Always use braces.

### Nested `if`
- An `if` inside another — the inner check only happens if the outer passed. Deep nesting → consider early `return` / guard clauses (my addition).
- **Dangling else**: an `else` binds to the **nearest** unmatched `if` (my addition).

### `if-else-if` ladder
- Conditions are tested **top to bottom**; the **first** true one runs and the rest are skipped; optional final `else` is the fallback. Order matters — put the most specific/strict conditions first. (The article calls the conditions "independent"; they're really evaluated in order, so later ones assume earlier ones failed.)

### Classic `switch` statement
- Compares one value against constant `case` labels. Works with `byte`, `short`, `char`, `int` (+ their wrappers), `String` (Java 7+), and `enum`. **Not** `long`, `float`, `double`, `boolean` (my addition).
- Without `break`, execution **falls through** into the next case. `default` runs when nothing matches (can be anywhere, conventionally last).
- Multiple labels can share a body by stacking them (fall-through on purpose).
- Case labels must be **compile-time constants** and unique.
- `switch` on a `null` String/enum → `NullPointerException` (my addition).

### Modern `switch` (my addition — the article only shows the old form)
- **Arrow labels** (Java 14+): `case A, B -> ...` — **no fall-through**, no `break` needed, comma-separated labels.
- **Switch expression** (Java 14+): `switch` produces a value: `int days = switch (month) { ... };`
  - Must be **exhaustive** (cover all values or have `default`; for enums, all constants suffice).
  - Use `yield` to return a value from a `{ }` block branch.
- **Pattern matching for switch** (preview in 17, **final in Java 21**): `case Integer i when i > 0 -> ...`, `case null ->`. Not available in plain Java 17 without `--enable-preview`.

| | Old `case X:` | Arrow `case X ->` |
|---|---|---|
| Fall-through | yes (need `break`) | no |
| Multiple labels | stacked cases | `case A, B ->` |
| Can be an expression | only via arrow or `yield` | ✅ |
| Exhaustiveness checked | no (statement) | yes (as expression) |

### Ternary `?:`
- `cond ? valueIfTrue : valueIfFalse` — an expression returning a value. Good for simple two-way choices; nested ternaries hurt readability.

### Choosing (my addition)
- Ranges / complex boolean logic → `if-else-if`.
- One variable against many fixed values → `switch` (prefer the arrow form / switch expression).
- Picking between two values → ternary.

## Example
```java
public class Main {
    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

    public static void main(String[] args) {
        int marks = 72;

        // if / else
        if (marks >= 40) {
            System.out.println("pass");                 // pass
        } else {
            System.out.println("fail");
        }

        // if-else-if ladder: first match wins
        String grade;
        if (marks >= 90) grade = "A";
        else if (marks >= 75) grade = "B";
        else if (marks >= 60) grade = "C";
        else grade = "D";
        System.out.println("grade " + grade);           // grade C

        // nested if
        int age = 20;
        boolean hasId = true;
        if (age >= 18) {
            if (hasId) {
                System.out.println("Asha may vote");    // Asha may vote
            } else {
                System.out.println("bring an ID");
            }
        }

        // classic switch with intentional and accidental fall-through
        int level = 2;
        switch (level) {
            case 1:
                System.out.println("one");
            case 2:
                System.out.println("two");              // two
            case 3:
                System.out.println("three (fell through)"); // three (fell through)
                break;
            default:
                System.out.println("other");
        }

        // switch on String with stacked labels
        String fruit = "mango";
        switch (fruit) {
            case "apple":
            case "mango":
                System.out.println("in stock");         // in stock
                break;
            default:
                System.out.println("sold out");
        }

        // modern arrow switch statement: no fall-through
        Day today = Day.SAT;
        switch (today) {
            case SAT, SUN -> System.out.println("weekend");   // weekend
            default -> System.out.println("weekday");
        }

        // switch expression with yield
        int month = 2;
        int year = 2024;
        int days = switch (month) {
            case 4, 6, 9, 11 -> 30;
            case 2 -> {
                boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
                yield leap ? 29 : 28;
            }
            default -> 31;
        };
        System.out.println("days = " + days);           // days = 29

        // exhaustive enum switch expression: no default needed
        String type = switch (today) {
            case MON, TUE, WED, THU, FRI -> "work";
            case SAT, SUN -> "rest";
        };
        System.out.println(type);                       // rest

        // ternary
        int a = 12, b = 20;
        System.out.println("max = " + (a > b ? a : b)); // max = 20

        // dangling else: binds to the nearest if
        int n = -5;
        if (n > 0)
            if (n > 100) System.out.println("big");
            else System.out.println("small positive");  // (not printed: outer if is false)
        System.out.println("done");                     // done

        // ❌ if (marks) {}            error: incompatible types: int cannot be converted to boolean
        // ❌ switch (3.5) {}          error: patterns in switch statements are a preview feature and are disabled by default.
        //                              (Java 17's confusing way of saying double isn't a valid selector)
    }
}
```

## Common mistakes / gotchas
- Forgetting `break` in a classic switch → falls into the next case. Prefer arrow labels.
- `if (x > 5);` — the stray semicolon is an empty statement; the block below always runs.
- Missing braces: adding a second line under a brace-less `if` doesn't make it conditional.
- Comparing Strings with `==` in an `if` — use `.equals()` (switch on String uses `equals` internally, so it's fine there).
- Ladder in the wrong order (`>= 60` before `>= 90`) → the strict branch is never reached.
- Switch on a `null` String → NPE before any case is checked.
- A switch **expression** without `default` on an `int` → `error: the switch expression does not cover all possible input values`.

## My doubts / to revisit
- [ ] Try Java 21 pattern matching switch with records and `when` guards.
- [ ] Does Java 21+ give a clearer error for `switch` on a `double`?
- [ ] How do sealed interfaces make switch expressions exhaustive without `default`?
