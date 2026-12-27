# Functions
**Source:** https://www.geeksforgeeks.org/go-language/functions-in-go-language/

> Notes are in my own words, with my own examples.

A **function** is a named piece of code that takes inputs, does one job, and can give back a result.

> **The rule:** `func name(inputs with types) result type { ... }`. The type comes **after** the name.

```go
package main

import "fmt"

func area(width int, height int) int {
	return width * height
}

func main() {
	a := area(4, 5)
	fmt.Println("Area:", a)
}
```
```text
Area: 20
```

## The parts

| Part | In the example | Meaning |
|---|---|---|
| `func` | `func` | Starts every function |
| Name | `area` | How you call it |
| **Parameters** | `width int, height int` | The inputs, each with a type |
| **Result type** | `int` | The type of the value that comes back |
| Body | `{ ... }` | The code that runs |
| **Arguments** | `4, 5` | The real values in the call |

## The common shapes

| Shape | Example |
|---|---|
| No input, no result | `func hello()` |
| Input, no result | `func greet(name string)` |
| Input and result | `func double(n int) int` |
| Same type written once | `func add(a, b int) int` |
| Many results | `func split(n int) (int, int)`, see [Returning Multiple Values](06-multiple-return-values.md) |
| Any number of inputs | `func sum(nums ...int) int`, see [Variadic Functions](02-variadic-functions.md) |

```go
package main

import "fmt"

func main() {
	greet("Meera")
	fmt.Println(add(2, 3))
	fmt.Println(isEven(7))
}

func greet(name string) {
	fmt.Println("Hello,", name)
}

func add(a, b int) int { // a and b are both int
	return a + b
}

func isEven(n int) bool {
	return n%2 == 0
}
```
```text
Hello, Meera
5
false
```

`main` is written first here, and it still works. The order of functions in a file does not matter.

## A function is a value
You can put a function in a variable or give it to another function, as in JavaScript.

```go
package main

import "fmt"

func double(n int) int { return n * 2 }
func square(n int) int { return n * n }

// apply takes a number and a function.
func apply(n int, f func(int) int) int {
	return f(n)
}

func main() {
	fmt.Println(apply(5, double))
	fmt.Println(apply(5, square))
}
```
```text
10
25
```

`func(int) int` is a **function type**: takes an `int`, gives an `int`. `apply` accepts only functions of this type.

## Go compared with JavaScript and Java

| Question | JavaScript | Java | Go |
|---|---|---|---|
| Can a function live outside a class? | Yes | Usually written as a method in a class | **Yes** |
| Default values for parameters? | Yes | No | **No** |
| Same name, different parameters? | No | Yes (overloading) | **No** |
| Call with too few arguments? | Yes, they are `undefined` | No | **No**, compile error |
| Return two values? | With an array or object | With an object | **Yes**, directly |

## Public or private
Go has no `public` or `private` keyword. The first letter decides:

- `Area` (capital) can be used from other packages.
- `area` (small) can be used only inside its own package.

A **package** is a folder of Go files that belong together.

## Why use functions
- Write the code once, use it many times.
- Give the code a name, so `main` reads like a list of steps.
- Test one small job alone.

## Common mistakes
- **A path without `return`.** If `n` is 0, nothing comes back here:

```go error
package main

func sign(n int) string {
	if n > 0 {
		return "plus"
	}
}

func main() {
	sign(0)
}
```
```text
missing return
```

- Wrong number of arguments: `not enough arguments in call to add`.
- Two functions with one name: `add redeclared in this block`.
- `func inner() {}` inside another function is a syntax error. Use an [anonymous function](03-anonymous-functions.md) there.
- Putting `{` on the next line. It must be on the same line as `func`.

## Quick practice
1. What is a shorter way to write `func f(a string, b string)`?
2. Can `func add(a, b int) int` be called as `add(1)`?
3. Which one can other packages use: `total` or `Total`?

<details><summary>Answers</summary>

1. `func f(a, b string)`.
2. No. Go needs both values. There are no default values.
3. `Total`, because of the capital letter.

</details>

**One line to remember:** name first, type after, and every call must match exactly.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Variadic Functions](02-variadic-functions.md) →
