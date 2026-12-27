# Variables
**Source:** https://www.geeksforgeeks.org/go-language/go-variables/

> Notes are in my own words, with my own examples.

A **variable** is a named place that keeps a value. The value can change; the type cannot.

> **The rule:** a variable has a **name**, a **type** and **always a value**, even if you give none.

```go
package main

import "fmt"

func main() {
	score := 10
	fmt.Println(score)

	score = 25
	fmt.Println(score)
}
```
```text
10
25
```

- `:=` **makes** the variable. You do it once.
- `=` **changes** it. You can do it many times.

## All the forms in brief

| Form | Type comes from | First value | Where |
|---|---|---|---|
| `var n int` | You | Zero value | Anywhere |
| `var n int = 5` | You | 5 | Anywhere |
| `var n = 5` | The value | 5 | Anywhere |
| `n := 5` | The value | 5 | Only inside functions |

```go
package main

import "fmt"

func main() {
	var a int
	var b int = 5
	var c = 5
	d := 5
	fmt.Println(a, b, c, d)
}
```
```text
0 5 5 5
```

The details are on their own pages: [var](10-var-keyword.md), [:=](11-short-variable-declaration.md), and [which one to choose](12-var-vs-short-declaration.md).

## Zero value: never empty
In JavaScript, `let x` gives `undefined`. Go has no `undefined`. A variable without a value gets the **zero value** of its type.

| Type | Zero value |
|---|---|
| Numbers | `0` |
| `bool` | `false` |
| `string` | `""` (empty text) |
| Pointer, slice, map, function, channel, interface | `nil` ("nothing") |
| `struct` | Every field has its own zero value |
| Array | Every item has its zero value |

```go
package main

import "fmt"

func main() {
	var stock int
	var price float64
	var name string
	var sold bool
	var tags []string

	fmt.Printf("%d %.1f %q %t %v\n", stock, price, name, sold, tags == nil)
}
```
```text
0 0.0 "" false true
```

`%q` prints text with quotes, so you can see the empty string.

## The type stays

```go error
package main

import "fmt"

func main() {
	level := 3
	level = 3.5
	fmt.Println(level)
}
```
```text
cannot use 3.5 (untyped float constant) as int value in assignment (truncated)
```

`level` is an `int` from its first line. "Truncated" means that `.5` would be lost.

## A copy, not a link
For simple types, `=` **copies** the value.

```go
package main

import "fmt"

func main() {
	first := 7
	second := first
	second = 100
	fmt.Println(first, second)
}
```
```text
7 100
```

Arrays and structs are also copied, unlike objects in JavaScript.

## Several at once, and swap

```go
package main

import "fmt"

func main() {
	home, away := 2, 5
	home, away = away, home
	fmt.Println(home, away)
}
```
```text
5 2
```

Go reads the right side first, then fills the left side. No helper variable is needed.

## Every variable must be used

```go error
package main

import "fmt"

func main() {
	total := 90
	fmt.Println("done")
}
```
```text
declared and not used: total
```

This is only for variables **inside** functions. It finds typing mistakes early. Giving a new value does not count as use; **reading** it does.

## When to use a variable
- The value changes: a counter, a sum.
- You need a result more than once.
- A name makes the code easier to read.

If the value never changes and is known when you write the code, use a [constant](05-constants.md).

## Common mistakes
- `x = 5` for a new variable: `undefined: x`. Use `:=` the first time.
- `x := 5` twice in the same block: `no new variables on left side of :=`.
- Checking an `int` or `string` for `nil`. They are never `nil`; check for `0` or `""`.
- Thinking `0` means "not given". It can also be a real 0.

## Quick practice
1. What is the value of `var ok bool`?
2. `a := 1; b := a; a = 9`. What is `b`?
3. What is wrong with `var n = 4; n = "four"`?

<details><summary>Answers</summary>

1. `false`.
2. 1. It is a copy.
3. `n` is an `int`. It cannot hold text.

</details>

**One line to remember:** make with `:=` or `var`, change with `=`, and there is always a value.

---
← [Data Types](03-data-types.md) | [Section overview](README.md) · [Quick view](notes.md) | [Constants](05-constants.md) →
