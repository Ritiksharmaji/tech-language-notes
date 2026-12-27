# Constants
**Source:** https://www.geeksforgeeks.org/go-language/constants-go-language/

> Notes are in my own words, with my own examples.

A **constant** is a named value that is fixed when you write the program and never changes.

> **The rule:** the compiler must **know the value before the program runs**.

```go
package main

import "fmt"

const gstRate = 18

func main() {
	price := 200
	tax := price * gstRate / 100
	fmt.Println("Tax:", tax)
}
```
```text
Tax: 36
```

Trying to change it is an error:

```go error
package main

import "fmt"

const gstRate = 18

func main() {
	gstRate = 20
	fmt.Println(gstRate)
}
```
```text
cannot assign to gstRate (neither addressable nor a map index expression)
```

The message is long, but it means "you cannot assign to this".

## Not the same as `const` in JavaScript

| | JavaScript `const` | Java `final` | Go `const` |
|---|---|---|---|
| Value from a function call | Yes | Yes | **No** |
| Arrays and objects | Yes | Yes | **No** |
| Value known | While running | While running | **At compile time** |

## What can be a constant?

| Value | OK? | Why |
|---|---|---|
| `const a = 10` | Yes | Number |
| `const b = "hi"` | Yes | Text |
| `const c = true` | Yes | `bool` |
| `const d = 'x'` | Yes | One character (rune) |
| `const e = a * 2` | Yes | Made from constants |
| `const f = len("hi")` | Yes | `len` of a constant text is known early |
| `const g = []int{1, 2}` | **No** | A slice is made while running |
| `const h = math.Sqrt(9)` | **No** | A function runs later |
| `const i` | **No** | A value is needed |

```go error
package main

import (
	"fmt"
	"math"
)

const root = math.Sqrt(9)

func main() {
	fmt.Println(root)
}
```
```text
math.Sqrt(9) (value of type float64) is not constant
```

For such values use `var`.

## Typed and untyped constants
This is new for JavaScript and Java people.

- **Untyped:** `const n = 5`. The value has no fixed type yet. It takes the type that is needed.
- **Typed:** `const n int = 5`. It is an `int` and nothing else.

```go
package main

import "fmt"

const step = 2

func main() {
	var a int32 = 10
	var b float64 = 1.5
	fmt.Println(a*step, b*step)
}
```
```text
20 3
```

`step` works with `int32` **and** `float64`. Now with a type:

```go error
package main

import "fmt"

const step int = 2

func main() {
	var b float64 = 1.5
	fmt.Println(b * step)
}
```
```text
invalid operation: b * step (mismatched types float64 and int)
```

**Normal choice: untyped.** Add a type only when you want the compiler to be strict.

## Groups and `iota`
`iota` is a counter for constant groups. It is **0 on the first line** and grows by 1 on each line. A name without a value repeats the formula from the line above.

```go
package main

import "fmt"

const (
	Small = iota
	Medium
	Large
)

const (
	_  = iota
	KB = 1 << (10 * iota)
	MB
)

func main() {
	fmt.Println(Small, Medium, Large)
	fmt.Println(KB, MB)
}
```
```text
0 1 2
1024 1048576
```

- `Medium` has no value of its own, so it repeats `= iota`, which is now 1.
- `_` skips the 0.
- `1 << 10` means 1 moved left by 10 bits = 1024.

Go has no `enum`. A type with `iota` does this job:

```go
package main

import "fmt"

type status int

const (
	pending status = iota
	paid
	shipped
)

func main() {
	order := paid
	fmt.Println(order, order == shipped)
	fmt.Printf("%T\n", order)
}
```
```text
1 false
main.status
```

## When to use it
- Limits, rates, fixed texts: `maxRetries`, `gstRate`.
- A list of states: `pending`, `paid`, `shipped`.
- Not for settings that are read when the program starts. Those are variables.

## Common mistakes
- Using a function result or a slice as a constant.
- Writing `const x := 5`. Constants use `=`.
- Putting a new line in the middle of an `iota` group. All numbers after it change. This is bad if the numbers are saved in a database.
- Taking its address with `&`: `cannot take address of gstRate`.

An unused constant is **not** an error, unlike a variable.

## Quick practice
1. Is `const now = time.Now()` allowed?
2. What is the third value in a group that starts with `= iota + 1`?
3. Why does `const n = 3` work with a `float64`?

<details><summary>Answers</summary>

1. No. The time is known only while running.
2. 3.
3. It is untyped, so it takes the type that is needed.

</details>

**One line to remember:** a constant is known before the program runs.

---
← [Variables](04-variables.md) | [Section overview](README.md) · [Quick view](notes.md) | [Rune](06-rune.md) →
