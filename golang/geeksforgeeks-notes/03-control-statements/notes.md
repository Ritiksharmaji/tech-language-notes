# Control Statements — quick view
> Source topics: GeeksforGeeks Go tutorial, section 3. Notes are in my own words.

Choose, repeat, stop and skip. Full notes are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Decision Making](01-decision-making.md) | `if` needs a real `bool` and always `{ }` |
| 02 | [Loops](02-loops.md) | Only `for`, in five forms |
| 03 | [Loop Control Statements](03-loop-control-statements.md) | `break` leaves, `continue` skips |
| 04 | [Switch Statement](04-switch-statement.md) | First match runs, then it stops |
| 05 | [Deadlock and Default in select](05-select-deadlock-and-default.md) | `default` = never wait |

## `if`

```
if n, err := f(); err != nil {   // small first step ; condition
	...
} else {                         // } else { on one line
	...
}
```

## The five loops

| Form | Meaning |
|---|---|
| `for i := 0; i < n; i++` | Count |
| `for i := range n` | 0 to n-1 |
| `for x > 0` | "while" |
| `for { }` | Endless, leave with `break` |
| `for i, v := range list` | Each item |

`range` with **one** name gives the position (for a map, the key). The item is a **copy**.

## Everything in one program

```go
package main

import "fmt"

func main() {
	marks := []int{92, -1, 58, 77, 0, 99}

loop:
	for i, m := range marks {
		if m < 0 {
			continue
		}
		switch {
		case m == 0:
			break loop
		case m >= 75:
			fmt.Println(i, "good")
		default:
			fmt.Println(i, "ok")
		}
	}
}
```
```text
0 good
2 ok
3 good
```

## Leave or skip

| Statement | Ends |
|---|---|
| `continue` | This round |
| `break` | The nearest `for`, `switch` or `select` |
| `break label` | The loop with this label |
| `return` | The function |

## Switch

| Type | Looks like |
|---|---|
| Values | `switch day { case "sat", "sun": }` |
| Conditions | `switch { case x > 5: }` |
| Types | `switch v := x.(type) { case int: }` |

`fallthrough` runs the next block **without** a check.

## `switch` and `select`

| | `switch` | `select` |
|---|---|---|
| Cases are | Values, conditions or types | Channel send or receive |
| Which one runs | The first match | One that is ready |
| Nothing fits, no `default` | Goes on | **Waits** |

A `select` that nobody can wake ends with `all goroutines are asleep - deadlock!` when all goroutines wait.

## Not in Go

| Missing | Use |
|---|---|
| `while`, `do while` | `for` |
| `? :` | `if` / `else` |
| `if (count)` | `if count > 0` |

## Mistakes to avoid
- `else` on a new line.
- `break` in a `switch` to end the loop around it.
- The wide condition before the strict one.
- Changing the copy `v` and not `list[i]`.
- An empty `default` in an endless loop: the processor never rests.

## Practice
1. Is `if 1 { }` allowed?
2. How do you write "do this 5 times"?
3. What does `for x := range []string{"a", "b"}` give?
4. How do you end two loops at once?
5. Do you need `break` in a `case`?
6. What runs after `fallthrough`?
7. Is the order of a map in a loop fixed?
8. When does `default` run in a `select`?
9. How do you wait for a channel, but at most one second?

<details><summary>Answers</summary>

1. No. The condition must be a `bool`.
2. `for range 5 { }`.
3. The positions 0 and 1.
4. `break` with a label, or `return`.
5. No.
6. The next block, without a check.
7. No.
8. When no other case is ready at this moment.
9. `case <-time.After(time.Second):`.

</details>
