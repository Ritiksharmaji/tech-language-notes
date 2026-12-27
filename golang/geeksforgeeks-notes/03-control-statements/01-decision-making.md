# Decision Making (if, else)
**Source:** https://www.geeksforgeeks.org/c-sharp/go-decision-making-if-if-else-nested-if-if-else-if/

> Notes are in my own words, with my own examples.

`if` runs a block of code only when a condition is true. `else` is the block for "otherwise".

> **The rule:** the condition must be a **`bool`**, it needs **no `( )`**, and `{ }` are **always** needed.

```go
package main

import "fmt"

func main() {
	battery := 15
	if battery < 20 {
		fmt.Println("Charge the phone")
	}
	fmt.Println("Battery:", battery)
}
```
```text
Charge the phone
Battery: 15
```

## The four forms

| Form | Use it for |
|---|---|
| `if` | Do something, or nothing |
| `if` ... `else` | One of two |
| `if` ... `else if` ... `else` | One of many |
| `if` inside `if` | A second question after the first |

### 1. `if` ... `else`

```go
package main

import "fmt"

func main() {
	number := 7
	if number%2 == 0 {
		fmt.Println(number, "is even")
	} else {
		fmt.Println(number, "is odd")
	}
}
```
```text
7 is odd
```

### 2. `else if`: the first match wins

```go
package main

import "fmt"

func main() {
	marks := 82
	if marks >= 90 {
		fmt.Println("Grade A")
	} else if marks >= 75 {
		fmt.Println("Grade B")
	} else if marks >= 50 {
		fmt.Println("Grade C")
	} else {
		fmt.Println("Try again")
	}
}
```
```text
Grade B
```

82 is also more than 50, but Go stops at the first true condition. So put the **strictest** condition first. For many choices a [switch](04-switch-statement.md) is easier to read.

### 3. `if` inside `if`

```go
package main

import "fmt"

func main() {
	age, hasTicket := 20, false
	if age >= 18 {
		if hasTicket {
			fmt.Println("Come in")
		} else {
			fmt.Println("Buy a ticket first")
		}
	} else {
		fmt.Println("Too young")
	}
}
```
```text
Buy a ticket first
```

If you do not need a separate message, join the conditions: `if age >= 18 && hasTicket`.

## `if` with a small first step
You can make a variable in the `if` line. Then comes `;` and the condition.

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	if n, err := strconv.Atoi("12a"); err != nil {
		fmt.Println("Problem:", err)
	} else {
		fmt.Println("Number:", n)
	}
}
```
```text
Problem: strconv.Atoi: parsing "12a": invalid syntax
```

- `n` and `err` exist only in the `if` and the `else`.
- You will see `if err := ...; err != nil` in almost every Go program.

## Leave early
Go people do not like deep nesting. Handle the problem, `return`, and go on without `else`.

```go
package main

import "fmt"

func ticketPrice(age int) string {
	if age < 0 {
		return "wrong age"
	}
	if age < 5 {
		return "free"
	}
	return "100 rupees"
}

func main() {
	fmt.Println(ticketPrice(-1), "|", ticketPrice(3), "|", ticketPrice(30))
}
```
```text
wrong age | free | 100 rupees
```

The normal case stays at the left side of the code.

## Different from JavaScript and Java

| | JavaScript | Go |
|---|---|---|
| `if (x > 1)` | Brackets needed | Brackets not needed. `gofmt` removes them |
| `if (x) y()` without `{ }` | Allowed | **Error** |
| `if (count)` | Allowed | **Error**: write `count != 0` |
| `if (name)` | Allowed | **Error**: write `name != ""` |
| `a ? b : c` | Allowed | **Does not exist** |

For a simple "smaller or bigger" you need no `if`: `min(a, b)` and `max(a, b)` are built in.

## `else` must stand next to `}`

```go error
package main

import "fmt"

func main() {
	rain := true
	if rain {
		fmt.Println("umbrella")
	}
	else {
		fmt.Println("sunglasses")
	}
}
```
```text
syntax error: unexpected keyword else, expected }
```

Go puts a hidden semicolon after a `}` at the end of a line. The `if` is then finished, and `else` stands alone. Write `} else {`.

## Common mistakes
- A number or text as the condition: `non-boolean condition in if statement`.
- `if x = 5`: `cannot use assignment x = 5 as value`. Compare with `==`.
- The wide condition first: `marks >= 50` before `marks >= 90`. Then nobody gets an A.
- `:=` inside the block, when you want to change a variable outside. See [Scope](../02-fundamentals/08-scope-of-variables.md).

## Quick practice
1. What is wrong with `if (len(name)) { }`?
2. Can you use `n` from `if n := 5; n > 3 { }` after the `if`?
3. How do you write `x > 0 ? "yes" : "no"` in Go?

<details><summary>Answers</summary>

1. `len` gives a number. Write `if len(name) > 0`.
2. No. It exists only in the `if` and its `else`.
3. With `if` / `else`, for example set `answer := "no"` and change it in `if x > 0`.

</details>

**One line to remember:** a real `bool`, always `{ }`, and `} else {` on one line.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Loops](02-loops.md) →
