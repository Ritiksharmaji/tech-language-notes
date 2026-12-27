# Hello World
**Source:** https://www.geeksforgeeks.org/go-language/hello-world-in-golang/

> Notes are in my own words, with my own examples.

The smallest useful Go program prints one line of text. It shows the parts that **every** Go program has.

> **The rule:** a program needs `package main` **and** `func main()`.

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, World!")
}
```
```text
Hello, World!
```

## Line by line

| Line | Meaning | In JavaScript / Java |
|---|---|---|
| `package main` | This file belongs to a program you can run | Java: `package ...` |
| `import "fmt"` | Use the package `fmt` (short for "format") | `import` |
| `func main()` | Go starts here. Takes nothing, returns nothing | Java: `main` |
| `{ ... }` | The body of the function | Same |
| `fmt.Println(...)` | Print the values, then a new line | `console.log(...)` |

No semicolons are needed. Go adds them itself at the end of a line.

## Run it
1. Make a folder and a project: `go mod init example/hello`
2. Save the code as `main.go`. Any name that ends in `.go` works.
3. Run it.

| Command | What it does | Leaves a program file? |
|---|---|---|
| `go run .` | Builds in a temporary place and runs | No |
| `go run main.go` | The same, for one file | No |
| `go build` | Makes the program, does not run it | **Yes**: `hello` (`hello.exe` on Windows) |

While you learn, use `go run .`. When you want to share the program, use `go build`.

## Three ways to print

| Function | New line at the end? | Spaces between values? |
|---|---|---|
| `fmt.Println` | Yes | Yes, always |
| `fmt.Print` | No | Only when **both** neighbours are not strings |
| `fmt.Printf` | No, write `\n` | You decide, with a pattern |

```go
package main

import "fmt"

func main() {
	name := "Meera"
	age := 21

	fmt.Println("Name:", name, "Age:", age)
	fmt.Print("Name: ", name, "\n")
	fmt.Printf("%s is %d years old\n", name, age)
}
```
```text
Name: Meera Age: 21
Name: Meera
Meera is 21 years old
```

The `%` parts in `Printf` are **verbs**: places for a value.

| Verb | For | Example result |
|---|---|---|
| `%s` | Text | `Meera` |
| `%d` | Whole number | `21` |
| `%.2f` | Decimal, 2 digits after the point | `3.50` |
| `%v` | Any value | `21` |
| `%T` | The **type** of the value | `int` |
| `%q` | Text in quotes | `"Meera"` |

## Comments

```go
package main

import "fmt"

// greet prints one welcome line.
func greet(name string) {
	fmt.Println("Welcome,", name)
}

func main() {
	greet("Kabir") // a comment after code
	/* a comment
	   on two lines */
}
```
```text
Welcome, Kabir
```

A comment directly above a function describes it. Editors and `go doc` show this text.

## What the compiler refuses

### An import you do not use

```go error
package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println("Hi")
}
```
```text
"os" imported and not used
```

### `{` on the next line

```go error
package main

import "fmt"

func main()
{
	fmt.Println("Hi")
}
```
```text
syntax error: unexpected semicolon or newline before {
```

Go puts a hidden semicolon after `main()`, so the function ends too early. In Go `{` stays on the **same line**.

### A small letter in `Println`

```go error
package main

import "fmt"

func main() {
	fmt.println("Hi")
}
```
```text
undefined: fmt.println (but have Println)
```

Names from another package start with a **capital letter**. More in [Identifiers](../02-fundamentals/01-identifiers.md).

## Common mistakes
- Single quotes for text: `'Hi'`. Text needs `"Hi"`. The error is `more than one character in rune literal`.
- `package hello` in a program. `go run` says that it `is not a main package`.
- `func Main()`. The message is `function main is undeclared in the main package`.
- Forgetting `\n` in `Printf`. The next output continues on the same line.

## Quick practice
1. Which two things must every program have?
2. What does `fmt.Printf("%T", 5)` print?
3. After `go run .`, is there a program file in the folder?

<details><summary>Answers</summary>

1. `package main` and `func main()`.
2. `int`.
3. No. `go build` makes one.

</details>

**One line to remember:** `package main` + `func main()` = a program that runs.

---
← [Installing Go on macOS](03-install-on-macos.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
