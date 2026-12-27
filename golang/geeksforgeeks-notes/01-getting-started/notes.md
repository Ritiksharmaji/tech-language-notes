# Getting Started — quick view
> Source topics: GeeksforGeeks Go tutorial, section 1. Notes are in my own words.

What Go is, how to install it, and the first program. Full notes are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Introduction to Go](01-introduction.md) | Compiled, fixed types, few features, one program file |
| 02 | [Installing Go on Windows](02-install-on-windows.md) | MSI from go.dev/dl, new terminal, `go version` |
| 03 | [Installing Go on macOS](03-install-on-macos.md) | `.pkg` **or** Homebrew, not both |
| 04 | [Hello World](04-hello-world.md) | `package main` + `func main()` |

## The smallest program

```go
package main

import "fmt"

func main() {
	name := "Isha"
	fmt.Println("Hello,", name)
	fmt.Printf("%s has %d letters\n", name, len(name))
}
```
```text
Hello, Isha
Isha has 4 letters
```

## Which file to download?

| Computer | File ends in |
|---|---|
| Windows, Intel or AMD | `windows-amd64.msi` |
| Windows on ARM | `windows-arm64.msi` |
| Mac, M1 or later | `darwin-arm64.pkg` |
| Mac, Intel | `darwin-amd64.pkg` |

Go 1.27 needs Windows 10+ or macOS 13+.

## Commands

| Command | Job |
|---|---|
| `go version` | Is Go installed? Which version? |
| `go mod init example/hello` | Start a project (makes `go.mod`) |
| `go run .` | Build and run, keep no file |
| `go build` | Make the program file |
| `go env GOPATH` | Where packages and tools are |
| `gofmt -w main.go` | Format the file |

## Printing

| Function | New line? | Use |
|---|---|---|
| `Println` | Yes | Quick output, spaces added |
| `Print` | No | Exact text |
| `Printf` | No, add `\n` | Patterns: `%s` text, `%d` whole number, `%v` any, `%T` type |

## Go is different

| You know | In Go |
|---|---|
| `class` | `struct` + methods |
| `try/catch` | The error is a returned value |
| `while` | `for` |
| Unused variable = warning | Unused variable = **error** |
| `{` on its own line | `{` must stay on the same line |

## Mistakes to avoid
- Checking `go version` in the terminal that was open before the install.
- Setting GOROOT by hand.
- `fmt.println` with a small `p`.
- `'Hello'` with single quotes.
- An import that is not used.

## Practice
1. Is Golang another language than Go?
2. Does the server need Go to run your program?
3. Which file does an Intel Windows PC need?
4. What does `darwin` mean?
5. Which command makes a program file?
6. What is `go.mod` similar to in Node.js?
7. Which print function needs `\n`?
8. What does `%T` print?
9. Why is `func main()` with `{` on the next line an error?

<details><summary>Answers</summary>

1. No. It is the same language.
2. No. The built file is enough.
3. `windows-amd64.msi`.
4. macOS.
5. `go build`.
6. `package.json`.
7. `Printf` (and `Print`).
8. The type of the value.
9. Go adds a hidden semicolon after `main()`.

</details>
