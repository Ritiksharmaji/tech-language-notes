# Loops
**Source:** https://www.geeksforgeeks.org/go-language/loops-in-go-language/

> Notes are in my own words, with my own examples.

A **loop** repeats a block of code. Go has only **one** loop word: `for`.

> **The rule:** `for` does everything: counting, "while", endless loops, and walking through a list.

```go
package main

import "fmt"

func main() {
	for i := 1; i <= 3; i++ {
		fmt.Println("lap", i)
	}
}
```
```text
lap 1
lap 2
lap 3
```

## All forms

| Form | Repeats | In JavaScript |
|---|---|---|
| `for i := 0; i < 5; i++` | While the condition is true | The same `for` |
| `for i := range 5` | 5 times, 0 to 4 | - |
| `for x < 100` | While the condition is true | `while` |
| `for` | For ever | `while (true)` |
| `for i, v := range list` | Once for each item | `for...of` with `entries()` |

## 1. The classic form

```
for  i := 0 ;  i < 3 ;  i++  { ... }
     start     check    after each round
```

The check comes **before** each round. So the loop may run zero times. There are no `( )`, and `{ }` are always needed.

You can count down or in steps:

```go
package main

import "fmt"

func main() {
	for i := 10; i > 0; i -= 4 {
		fmt.Println(i)
	}
}
```
```text
10
6
2
```

## 2. Just count: `range` with a number
The shortest way to repeat something n times (since Go 1.22):

```go
package main

import "fmt"

func main() {
	for i := range 3 {
		fmt.Println("seat", i)
	}
	for range 2 {
		fmt.Println("clap")
	}
}
```
```text
seat 0
seat 1
seat 2
clap
clap
```

It starts at **0** and stops **before** the number.

## 3. The "while" form
Only a condition:

```go
package main

import "fmt"

func main() {
	money, years := 1000, 0
	for money < 2000 {
		money += money / 5
		years++
	}
	fmt.Println(years, "years:", money)
}
```
```text
4 years: 2073
```

Use it when you do not know how many rounds you need.

## 4. The endless form
No condition. You leave with `break` or `return`.

```go
package main

import "fmt"

func main() {
	n := 27
	steps := 0
	for {
		if n%2 != 0 {
			break
		}
		n /= 2
		steps++
	}
	fmt.Println(n, steps)

	n = 40
	for {
		n /= 2
		steps++
		if n%2 != 0 {
			break
		}
	}
	fmt.Println(n, steps)
}
```
```text
27 0
5 3
```

The second loop checks at the **end**, so it runs at least once. This is how you write `do ... while` in Go. More about `break` in [Loop Control Statements](03-loop-control-statements.md).

Servers use the endless form on purpose: wait for a request, answer, repeat.

## 5. `range` over data

| Over | First value | Second value |
|---|---|---|
| Slice, array | Position | Item |
| String | Byte position | Character (rune) |
| Map | Key | Value |
| Channel | Item | - |
| Whole number | Counter | - |

```go
package main

import "fmt"

func main() {
	colors := []string{"red", "blue"}
	for i, c := range colors {
		fmt.Println(i, c)
	}
	for i := range colors {
		fmt.Println("only position", i)
	}
	for _, c := range colors {
		fmt.Println("only item", c)
	}
}
```
```text
0 red
1 blue
only position 0
only position 1
only item red
only item blue
```

With **one** name you get the position, not the item. This is different from `for...of`.

### Maps have no fixed order
A map keeps key → value pairs. The order of the loop can change on each run. If you need an order, sort the keys:

```go
package main

import (
	"fmt"
	"maps"
	"slices"
)

func main() {
	stock := map[string]int{"pen": 12, "cup": 3, "bag": 7}
	for _, name := range slices.Sorted(maps.Keys(stock)) {
		fmt.Println(name, stock[name])
	}
}
```
```text
bag 7
cup 3
pen 12
```

`maps.Keys` gives the keys, `slices.Sorted` puts them in order.

## The item is a copy

```go
package main

import "fmt"

func main() {
	prices := []int{10, 20}
	for _, p := range prices {
		p *= 2 // changes only the copy
	}
	fmt.Println(prices)

	for i := range prices {
		prices[i] *= 2
	}
	fmt.Println(prices)
}
```
```text
[10 20]
[20 40]
```

To change the list, use the position.

## Each round has its own variable
Since Go 1.22, `i` is a **new** variable in every round, like `let` in JavaScript. Functions that you save in a loop keep the right value:

```go
package main

import "fmt"

func main() {
	var jobs []func()
	for i := 0; i < 3; i++ {
		jobs = append(jobs, func() { fmt.Println("job", i) })
	}
	for _, job := range jobs {
		job()
	}
}
```
```text
job 0
job 1
job 2
```

In older Go this printed `job 3` three times. Old code has the line `i := i` in the loop to avoid it. You do not need it now. (The new way needs `go 1.22` or higher in `go.mod`.)

## Which form?

| I want to | Use |
|---|---|
| Repeat n times | `for i := range n` |
| Go through a list | `for i, v := range list` |
| Count in steps or down | Classic `for` |
| Wait for a condition | `for condition` |
| Run until something stops it | `for { }` |

## Common mistakes
- Writing `while`. The error is `unexpected name ... at end of statement`.
- `i <= len(list)`: one round too many. The program stops with `index out of range`. Use `<` or `range`.
- Using `i` after the loop: `undefined: i`.
- `for v := range list` and expecting items. You get positions.

## Quick practice
1. What does `for i := range 4` count?
2. How do you write `while (x > 0)`?
3. Why does `for _, v := range nums { v = 0 }` not empty the numbers?

<details><summary>Answers</summary>

1. 0, 1, 2, 3.
2. `for x > 0 { }`.
3. `v` is a copy. Use `nums[i] = 0`.

</details>

**One line to remember:** one word, `for`: with three parts, one condition, nothing, or `range`.

---
← [Decision Making (if, else)](01-decision-making.md) | [Section overview](README.md) · [Quick view](notes.md) | [Loop Control Statements](03-loop-control-statements.md) →
