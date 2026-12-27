# Anonymous Functions
**Source:** https://www.geeksforgeeks.org/go-language/anonymous-function-in-go-language/

> Notes are in my own words, with my own examples.

An **anonymous function** is a function without a name. You write it exactly where you need it.

> **The rule:** `func(inputs) result { ... }` with no name. Add `()` at the end to run it at once.

```go
package main

import "fmt"

func main() {
	double := func(n int) int {
		return n * 2
	}
	fmt.Println(double(6))
}
```
```text
12
```

It is the same idea as `const double = (n) => n * 2` in JavaScript. Go has no arrow form. You always write `func` and `return`.

## The ways to use it

| Way | Looks like | Use |
|---|---|---|
| Store it | `f := func() {...}` | A small helper inside one function |
| Run it at once | `func() {...}()` | Mostly after `defer` and `go` |
| Pass it | `apply(5, func(n int) int {...})` | Tell another function what to do |
| Return it | `return func() int {...}` | Make a function that remembers something |

### Run at once

```go
package main

import "fmt"

func main() {
	func(name string) {
		fmt.Println("Hi", name)
	}("Tara")

	total := func(a, b int) int { return a + b }(3, 4)
	fmt.Println(total)
}
```
```text
Hi Tara
7
```

### Pass it to another function
`slices.SortFunc` sorts a slice, and your function decides the order. `cmp.Compare` returns a negative number, zero or a positive number.

```go
package main

import (
	"cmp"
	"fmt"
	"slices"
)

func main() {
	words := []string{"mango", "fig", "banana", "plum"}
	slices.SortFunc(words, func(a, b string) int {
		return cmp.Compare(len(a), len(b)) // short words first
	})
	fmt.Println(words)
}
```
```text
[fig plum mango banana]
```

## Closures: a function that remembers
A **closure** is a function that uses a variable from outside itself. It works on the **real variable**, not on a copy. JavaScript closures do the same.

```go
package main

import "fmt"

func newCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	a := newCounter()
	b := newCounter()
	fmt.Println(a(), a(), a())
	fmt.Println(b())
}
```
```text
1 2 3
1
```

`count` stays alive after `newCounter` ends, because the inner function still uses it. `a` and `b` each have their own `count`.

## Closures in a loop
Since **Go 1.22**, every turn of a `for` loop has its **own** loop variable. This is like `let` in a JavaScript loop.

```go
package main

import "fmt"

func main() {
	var jobs []func()
	for i := 0; i < 3; i++ {
		jobs = append(jobs, func() { fmt.Print(i, " ") })
	}
	for _, job := range jobs {
		job()
	}
	fmt.Println()
}
```
```text
0 1 2 
```

Before 1.22 this printed `3 3 3`. In old code you will see `i := i` inside loops. That line was the fix, and you do not need it now.

A variable made **outside** the loop is still shared by all the functions:

```go
package main

import "fmt"

func main() {
	var jobs []func()
	last := 0
	for i := range 3 {
		last = i
		jobs = append(jobs, func() { fmt.Print(last, " ") })
	}
	for _, job := range jobs {
		job()
	}
	fmt.Println()
}
```
```text
2 2 2 
```

## When to use it
- The function is short and used in one place.
- It needs variables from around it.
- If it is long, or used twice, give it a name.

## Common mistakes
- Making it and not running it. `func() { ... }` alone gives `func() {} (value of type func()) is not used`. Add `()`.
- Storing it and never using it: `declared and not used: f`.
- Writing a name inside a function: `func inner() {}` gives `syntax error: unexpected name inner, expected (`.
- Calling itself too early. In `f := func() { f() }`, `f` does not exist yet. Write `var f func()` first, then `f = func() { f() }`.

## Quick practice
1. What do the last `()` do in `func() { ... }()`?
2. A closure changes `count`. Does the outer `count` change too?
3. What does a loop with closures over `i` print in Go 1.21: `0 1 2` or `3 3 3`?

<details><summary>Answers</summary>

1. They call the function right away.
2. Yes. There is only one `count`.
3. `3 3 3`. All functions shared one `i`.

</details>

**One line to remember:** a function without a name is just a value, and it remembers the variables around it.

---
← [Variadic Functions](02-variadic-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [main and init Functions](04-main-and-init.md) →
