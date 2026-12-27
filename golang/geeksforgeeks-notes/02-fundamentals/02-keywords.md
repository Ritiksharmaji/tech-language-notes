# Keywords
**Source:** https://www.geeksforgeeks.org/go-language/go-keywords/

> Notes are in my own words, with my own examples.

A **keyword** is a word with a fixed job in the language, like `if` or `func`.

> **The rule:** Go has **25 keywords**, and you can **never** use one as a name.

```go
package main

import (
	"fmt"
	"go/token"
)

func main() {
	for _, word := range []string{"func", "range", "while", "int", "Func"} {
		fmt.Println(word, token.IsKeyword(word))
	}
}
```
```text
func true
range true
while false
int false
Func false
```

`token.IsKeyword` asks Go's own list. `while` is not in it, because Go has no `while`.

## All 25, by job

| Job | Keywords |
|---|---|
| Make names (8) | `package` `import` `var` `const` `type` `func` `struct` `interface` |
| Ready-made kinds of types (2) | `map` `chan` |
| Choose (5) | `if` `else` `switch` `case` `default` |
| Repeat (2) | `for` `range` |
| Jump (5) | `break` `continue` `goto` `fallthrough` `return` |
| Run later or together (3) | `defer` `go` `select` |

## What each one means

| Keyword | In plain words |
|---|---|
| `package` | Which package this file belongs to |
| `import` | Use another package |
| `var` / `const` | A value that can change / cannot change |
| `type` | Give a type a name |
| `func` | A function |
| `struct` | Fields grouped together, like a class with only data |
| `interface` | A list of methods a type must have |
| `map` | Key → value, like `Map` in JavaScript |
| `chan` | A channel: a pipe between goroutines |
| `if` / `else` | Do this, or that |
| `switch` / `case` / `default` | One of many choices |
| `for` | The only loop |
| `range` | Go through every item |
| `break` / `continue` | Stop the loop / go to the next round |
| `goto` | Jump to a label. Rarely used |
| `fallthrough` | Continue into the next `case` |
| `return` | Leave the function |
| `defer` | Run this when the function ends |
| `go` | Start a goroutine (a function that runs at the same time) |
| `select` | Wait for one of many channels |

## Many keywords in one program

```go
package main

import "fmt"

const limit = 3

type task struct {
	name string
	done bool
}

func main() {
	defer fmt.Println("finished")

	tasks := []task{{"wash", true}, {"cook", false}, {"read", false}}
	for i := range limit {
		if tasks[i].done {
			continue
		}
		fmt.Println("to do:", tasks[i].name)
	}
}
```
```text
to do: cook
to do: read
finished
```

`defer` comes first in the code, but its line prints **last**.

## A keyword as a name is an error

```go error
package main

import "fmt"

func main() {
	type := "book"
	fmt.Println(type)
}
```
```text
syntax error: unexpected :=, expected name
```

The message does not say "keyword". Go sees `type`, waits for the name of a new type, and finds `:=`.

The usual fix is another word: `kind`, `bookType`, `typ`.

Because keywords are small letters only, `Type` and `Func` are allowed as names.

## Not keywords: the predeclared names
These look like keywords, but they are ordinary names that exist from the start.

| Group | Names |
|---|---|
| Types | `int` `string` `bool` `float64` `byte` `rune` `error` `any` ... |
| Constants | `true` `false` `nil` `iota` |
| Functions | `len` `cap` `append` `copy` `delete` `clear` `make` `new` `min` `max` `panic` `recover` `close` `print` `println` `complex` `real` `imag` |

| | Keyword | Predeclared name |
|---|---|---|
| Example | `func` | `len` |
| Use as your own name? | **No**, an error | Yes, but it hides the original |

```go
package main

import "fmt"

func main() {
	max := 10 // allowed, but now the function max is hidden here
	fmt.Println(max)
}
```
```text
10
```

## JavaScript and Java words that Go does not have

| You look for | Use in Go |
|---|---|
| `while`, `do` | `for` |
| `class` | `struct` + methods |
| `try`, `catch`, `throw` | Return an `error` |
| `finally` | `defer` |
| `public`, `private` | Capital or small first letter |
| `let` | `var` or `:=` |
| `async`, `await` | `go` + channels |

## Common mistakes
- Naming a variable `type`, `map`, `range` or `func`.
- Calling `int` or `nil` a keyword. They are predeclared.
- Writing `while x < 5`. The error is `unexpected name x at end of statement`. Write `for x < 5`.
- Hiding a built-in by accident, for example `new := 5`.

## Quick practice
1. How many keywords does Go have?
2. Is `true` a keyword?
3. Which keyword is closest to `finally`?

<details><summary>Answers</summary>

1. 25.
2. No. It is a predeclared constant.
3. `defer`.

</details>

**One line to remember:** 25 words, small letters, never a name.

---
← [Identifiers](01-identifiers.md) | [Section overview](README.md) · [Quick view](notes.md) | [Data Types](03-data-types.md) →
