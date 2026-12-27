# var Keyword
**Source:** https://www.geeksforgeeks.org/go-language/var-keyword-in-go/

> Notes are in my own words, with my own examples.

`var` makes a variable. It is the **full form**: it works everywhere, with or without a type, with or without a value.

> **The rule:** `var name type = value`. You may leave out the **type** or the **value**, but not both.

```go
package main

import "fmt"

var city = "Jaipur"

func main() {
	var visitors int
	var ticket float64 = 50
	visitors = 12
	fmt.Println(city, float64(visitors)*ticket)
}
```
```text
Jaipur 600
```

New to variables? Read [Variables](04-variables.md) first. This page is only about `var`.

## Which parts can you leave out?

| Written | OK? | Type | Value |
|---|---|---|---|
| `var n int = 5` | Yes | `int` | 5 |
| `var n int` | Yes | `int` | 0 (zero value) |
| `var n = 5` | Yes | `int`, from the value | 5 |
| `var n` | **No** | Not known | Not known |
| `var n int := 5` | **No** | | Use `=` with `var` |
| `var n = nil` | **No** | `nil` alone has no type | |

```go error
package main

import "fmt"

func main() {
	var n
	fmt.Println(n)
}
```
```text
syntax error: unexpected newline, expected type
```

Go is not like Java: the type stands **after** the name. "`n` is an `int`" → `var n int`.

## Type and value: when you need both
If you leave out the type, Go takes the default: `int` for whole numbers, `float64` for decimals. Write the type when you want something else.

```go
package main

import "fmt"

func main() {
	var a = 5
	var b float64 = 5
	var c int64 = 5
	var d byte = 5
	fmt.Printf("%T %T %T %T\n", a, b, c, d)
}
```
```text
int float64 int64 uint8
```

`byte` is another name for `uint8`, so `%T` prints `uint8`.

## Only a type: the zero value is ready to use
Often the zero value is exactly the start you want.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	var sum int
	var names []string
	var text strings.Builder

	for _, n := range []int{4, 6} {
		sum += n
	}
	names = append(names, "Ila")
	text.WriteString("ready")

	fmt.Println(sum, names, text.String())
}
```
```text
10 [Ila] ready
```

| Type | Ready with only `var`? |
|---|---|
| Numbers, text, `bool` | Yes |
| Slice | Yes, `append` works on a `nil` slice |
| `strings.Builder` (builds long text) | Yes |
| **Map** | **Reading only.** Writing stops the program |

```go error
package main

import "fmt"

func main() {
	var ages map[string]int
	fmt.Println(ages["Tara"])
	ages["Tara"] = 30
}
```
```text
0
panic: assignment to entry in nil map
```

A map must be made first: `ages := map[string]int{}`.

## Several variables

### Same type, one line

```go
package main

import "fmt"

func main() {
	var x, y int
	var width, height = 80, 24
	var name, ok = "box", true
	fmt.Println(x, y, width, height, name, ok)
}
```
```text
0 0 80 24 box true
```

With one type, all have this type. Without a type, each gets its own. `var a int, b string` on one line is **not** allowed.

### A group with `( )`

```go
package main

import "fmt"

var (
	appName = "notes"
	port    = 8080
	debug   bool
)

func main() {
	fmt.Println(appName, port, debug)
}
```
```text
notes 8080 false
```

This is the common way at the top of a file. `gofmt` lines up the columns.

## `var` at package level
Outside functions, `var` is the **only** way to make a variable. `:=` is not allowed there.

| | Package level | Inside a function |
|---|---|---|
| `var` | Yes | Yes |
| `:=` | **No** | Yes |
| Unused variable | Allowed | **Error** |
| Order of lines | Not important | Important |
| Created | Before `main` starts | When the line runs |

Go sorts package variables by what they need:

```go
package main

import "fmt"

var total = price + delivery // needs the two below
var price = 300
var delivery = 40

func main() {
	fmt.Println(total)
}
```
```text
340
```

## When to use `var`
- At package level.
- When the first value comes later, for example in an `if`.
- When you want another type than the default.
- When the zero value is the right start: `var sum int`.

For everything else inside functions, `:=` is shorter. The full comparison: [var vs :=](12-var-vs-short-declaration.md).

## Common mistakes
- `int n;` as in Java.
- `var n int := 5`: `unexpected :=, expected =`.
- Writing to a map that has only `var`.
- Thinking that `var` is old and bad, as in JavaScript. In Go it is normal and respects blocks.

## Quick practice
1. What is the type of `var r = 2.0`?
2. Which of these fails: `var a, b = 1, "x"` or `var a, b int = 1, "x"`?
3. Can you `append` to `var list []int`?

<details><summary>Answers</summary>

1. `float64`.
2. The second. `"x"` is not an `int`.
3. Yes.

</details>

**One line to remember:** `var` works everywhere; give a type, a value, or both.

---
← [Type Conversion](09-type-conversion.md) | [Section overview](README.md) · [Quick view](notes.md) | [Short Variable Declaration (:=)](11-short-variable-declaration.md) →
