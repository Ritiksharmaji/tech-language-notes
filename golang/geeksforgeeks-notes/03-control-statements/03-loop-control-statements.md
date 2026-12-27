# Loop Control Statements
**Source:** https://www.geeksforgeeks.org/go-language/loop-control-statements-in-go-language/

> Notes are in my own words, with my own examples.

**Loop control statements** change the normal way of a loop: stop it, or skip a part of it.

> **The rule:** `break` = **leave** the loop. `continue` = **next round**. `goto` = **jump** to a marked line.

```go
package main

import "fmt"

func main() {
	for i := 1; i <= 6; i++ {
		if i == 2 {
			continue
		}
		if i == 5 {
			break
		}
		fmt.Println(i)
	}
	fmt.Println("after the loop")
}
```
```text
1
3
4
after the loop
```

2 is skipped. At 5 the loop ends, so 6 never comes.

## The statements

| Statement | What happens | Works in |
|---|---|---|
| `break` | The loop ends | `for`, `switch`, `select` |
| `continue` | The rest of this round is skipped | `for` only |
| `break Name` | The loop with this **label** ends | Loops inside loops |
| `continue Name` | Next round of the loop with this label | Loops inside loops |
| `goto Name` | Jump to the label | The same function |
| `return` | The whole **function** ends | Everywhere |

A **label** is a name with `:` in front of a statement.

## 1. `break`: stop when you have the answer

```go
package main

import "fmt"

func main() {
	seats := []string{"taken", "taken", "free", "taken"}
	found := -1
	for i, s := range seats {
		if s == "free" {
			found = i
			break
		}
	}
	fmt.Println("free seat at", found)
}
```
```text
free seat at 2
```

Without `break` the loop would go on for nothing.

## 2. `continue`: skip what you do not want

```go
package main

import "fmt"

func main() {
	sum := 0
	for _, n := range []int{5, -3, 8, -1} {
		if n < 0 {
			continue
		}
		sum += n
	}
	fmt.Println("sum of positive numbers:", sum)
}
```
```text
sum of positive numbers: 13
```

In a classic `for`, `i++` still runs after `continue`. In the "while" form there is no `i++` for you:

```go
package main

import "fmt"

func main() {
	i := 0
	for i < 4 {
		i++ // must come BEFORE continue
		if i == 2 {
			continue
		}
		fmt.Println(i)
	}
}
```
```text
1
3
4
```

With `i++` at the end, `i` would stay 2 for ever.

## 3. Labels: control the outer loop
Plain `break` leaves only the **inner** loop. With a label you say which loop you mean.

```go
package main

import "fmt"

func main() {
	grid := [][]int{{1, 4}, {7, 9}, {3, 5}}

search:
	for row, line := range grid {
		for col, value := range line {
			if value == 7 {
				fmt.Println("found at", row, col)
				break search
			}
			fmt.Println("checked", value)
		}
	}
}
```
```text
checked 1
checked 4
found at 1 0
```

The label stands **directly above** the loop. `break search` does not jump back to the label; it ends the loop that has this name.

`continue` with a label goes to the next round of the outer loop:

```go
package main

import "fmt"

func main() {
	teams := [][]int{{8, 9}, {7, -1, 6}, {5}}

nextTeam:
	for i, scores := range teams {
		for _, s := range scores {
			if s < 0 {
				continue nextTeam
			}
		}
		fmt.Println("team", i, "is valid")
	}
}
```
```text
team 0 is valid
team 2 is valid
```

JavaScript and Java have the same labels.

## The trap: `break` inside `switch`
In a `switch` inside a loop, `break` leaves only the **switch**.

```go
package main

import "fmt"

func main() {
	commands := []string{"go", "stop", "go"}

	for _, c := range commands {
		switch c {
		case "stop":
			break // leaves the switch, not the loop
		default:
			fmt.Println("plain:", c)
		}
	}

loop:
	for _, c := range commands {
		switch c {
		case "stop":
			break loop
		default:
			fmt.Println("label:", c)
		}
	}
}
```
```text
plain: go
plain: go
label: go
```

The same is true for [select](05-select-deadlock-and-default.md).

## 4. `goto`

```go
package main

import "fmt"

func main() {
	tries := 0
again:
	tries++
	if tries < 3 {
		goto again
	}
	fmt.Println("tries:", tries)
}
```
```text
tries: 3
```

A `for` loop is clearer here. Know `goto` for reading, but do not write it. Its limits:

| Jump | OK? | Message |
|---|---|---|
| Back or forward in the function | Yes | |
| Over a new variable | **No** | `goto end jumps over declaration of x` |
| Into another `{ }` | **No** | `goto in jumps into block` |

## A cleaner way: a function with `return`
If you need a label, a small function is often easier:

```go
package main

import "fmt"

func find(grid [][]int, want int) (int, int, bool) {
	for r, line := range grid {
		for c, v := range line {
			if v == want {
				return r, c, true
			}
		}
	}
	return 0, 0, false
}

func main() {
	fmt.Println(find([][]int{{1, 4}, {7, 9}}, 9))
}
```
```text
1 1 true
```

## Common mistakes
- `break` in a `switch` to leave the loop. Use a label or `return`.
- `continue` in a "while" form before the counter changes. The loop never ends.
- A label that nobody uses: `label nextTeam defined and not used`.
- `continue` outside a loop: `continue is not in a loop`.

## Quick practice
1. A loop goes from 1 to 5 and has `if i == 3 { continue }`, then prints `i`. What is printed?
2. Two loops, `break` in the inner one. What ends?
3. How do you end both loops?

<details><summary>Answers</summary>

1. 1, 2, 4, 5.
2. Only the inner loop.
3. A label on the outer loop and `break label`, or `return` from a function.

</details>

**One line to remember:** `break` leaves, `continue` skips, a label says which loop.

---
← [Loops](02-loops.md) | [Section overview](README.md) · [Quick view](notes.md) | [Switch Statement](04-switch-statement.md) →
