# Introduction to Go
**Source:** https://www.geeksforgeeks.org/go-language/go-programming-language-introduction/

> Notes are in my own words, with my own examples.

Go is a **compiled** language with **fixed types** and a small set of features. People use it mostly for servers, command-line tools and cloud software.

> **The rule:** you write simple code, the compiler checks it, and you get **one program file** that runs on its own.

"Golang" is the same language. The name is **Go**; "golang" is useful when you search the web.

## A first look

```go
package main

import "fmt"

func main() {
	language := "Go"
	year := 2009
	fmt.Println(language, "became public in", year)
}
```
```text
Go became public in 2009
```

- `package main` = this code is a program, not a library.
- `import "fmt"` = bring in the package for printing.
- `func main()` = the program starts here.
- `:=` = make a new variable. Go finds the type from the value.

Every line is explained in [Hello World](04-hello-world.md).

## A short history

| When | What happened |
|---|---|
| September 2007 | Robert Griesemer, Rob Pike and Ken Thompson start the design at Google |
| November 2009 | Go becomes open source |
| March 2012 | Go 1, the first stable version |
| March 2022 | Go 1.18 adds generics (code that works for many types) |

These notes use Go **1.27**.

## What "compiled" means

```
JavaScript:  app.js  ──► Node.js reads and runs it
Java:        App.java ──► App.class ──► the JVM runs it
Go:          main.go ──► one program file ──► the system runs it
```

The computer that **runs** a Go program does not need Go installed. The computer that **builds** it does.

## Go next to JavaScript and Java

| | JavaScript | Java | Go |
|---|---|---|---|
| Types checked | While running | At compile time | At compile time |
| Needs on the server | Node.js | JVM | Nothing extra |
| Classes | Yes | Yes | **No**: structs + methods |
| Inheritance | Yes | Yes | **No**: put one struct in another |
| Errors | `throw` / `catch` | `throw` / `catch` | Returned as a **value** |
| Many tasks at once | Event loop, `async` | Threads | Goroutines |
| Memory cleanup | Automatic | Automatic | Automatic |
| Formatting | Prettier (added) | Your choice | `gofmt` (comes with Go) |

A **goroutine** is a function that runs at the same time as the others and costs little memory.

## Main features, one example each

### 1. Types are fixed, but short to write
You often do not write the type, yet it never changes.

```go error
package main

import "fmt"

func main() {
	price := 40
	price = "forty"
	fmt.Println(price)
}
```
```text
cannot use "forty" (untyped string constant) as int value in assignment
```

JavaScript allows this. Go stops **before** the program runs.

### 2. A function can return two values
This is how Go reports errors: the second value is the error, or `nil` ("nothing") when all is well.

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	n, err := strconv.Atoi("25")
	fmt.Println(n, err)

	_, err = strconv.Atoi("abc")
	fmt.Println(err)
}
```
```text
25 <nil>
strconv.Atoi: parsing "abc": invalid syntax
```

`strconv.Atoi` changes text to a whole number. `_` means "I do not need this value".

### 3. One loop word
Go has only `for`. There is no `while`. See [Loops](../03-control-statements/02-loops.md).

### 4. Tools come with the language

| Command | Job |
|---|---|
| `go run .` | Build and run |
| `go build` | Make the program file |
| `go test` | Run the tests |
| `go vet` | Find suspicious code |
| `gofmt` | Format the code, one style for everyone |

## When to choose Go

| Work | Good fit? | Why |
|---|---|---|
| Web APIs and servers | Yes | Many requests at once, HTTP is in the standard library |
| Command-line tools | Yes | One file to share |
| Cloud and DevOps tools | Yes | Docker and Kubernetes are written in Go |
| Web pages in the browser | No | JavaScript is the normal choice |
| Data science | Rarely | Python has more libraries |

## Common mistakes
- Looking for classes, `try/catch` or `while`. Go does not have them.
- Thinking `:=` makes a "free" type like `let`. The type is fixed from the first value.
- Leaving a variable or an import unused. In Go this is an **error**, not a warning: `declared and not used: x`.
- Thinking the server needs Go. It only needs the built file, made for its system.

## Quick practice
1. What do you copy to a server to run a Go program?
2. What does Go use in place of classes?
3. How does a Go function report an error?

<details><summary>Answers</summary>

1. The built program file. Go itself is not needed there.
2. Structs with methods.
3. It returns the error as a value, usually the last one.

</details>

**One line to remember:** Go = few features, strict checks, one program file.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Installing Go on Windows](02-install-on-windows.md) →
