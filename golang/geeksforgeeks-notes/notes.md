# Go — the whole tutorial on one page
> My own summary of the 10 sections. Full pages: [README.md](README.md).

**Go** is a small, compiled language. You build one program file and run it. It checks types before it runs, and it can do many jobs at the same time.

```go
package main

import "fmt"

func main() {
	name := "Asha"
	marks := []int{80, 75, 90}
	total := 0
	for _, m := range marks {
		total += m
	}
	fmt.Println(name, "has", total)
}
```
```text
Asha has 245
```

## 1. Coming from JavaScript or Java

| | JavaScript | Java | Go |
|---|---|---|---|
| Make a variable | `let x = 5` | `int x = 5;` | `x := 5` |
| Loops | `for`, `while` | `for`, `while` | only `for` |
| Class | `class` | `class` | `struct` + methods |
| Implements an interface | – | `implements` | Automatic, if the methods match |
| Errors | `try / catch` | `try / catch` | Return an `error` value |
| Public | `export` | `public` | Name starts with a **capital letter** |
| Unused variable | Allowed | Allowed | **Compile error** (inside a function) |

## 2. Variables and types

| Need | Write |
|---|---|
| New variable in a function | `age := 20` |
| No value yet, or outside a function | `var age int` |
| Value that never changes | `const Pi = 3.14` |
| Change the type | `float64(age)`: always by hand |

A variable without a value gets its **zero value**: `0`, `""`, `false` or `nil`.

A `string` is bytes. A `rune` is one Unicode character. → [Rune](02-fundamentals/06-rune.md)

## 3. Control

| Need | Write |
|---|---|
| Count | `for i := range 5` |
| Like `while` | `for x < 10 { }` |
| Forever | `for { }` |
| Each item | `for i, v := range list { }` |
| Many choices | `switch`: no `break` needed |

## 4. Functions and methods

| Idea | Example |
|---|---|
| Two results | `func divide(a, b int) (int, error)` |
| Any number of arguments | `func sum(nums ...int) int` |
| Ignore a result | `_, err := divide(4, 2)` |
| Run at the end | `defer file.Close()` |
| Method | `func (s Student) Name() string` |
| Method that changes the value | `func (s *Student) SetAge(a int)` |

**Go always passes a copy.** To change the original, pass a pointer. → [Function arguments](04-functions-and-methods/05-function-arguments.md)

## 5. Structs
`type Student struct { Name string; Age int }` groups fields. Go has no inheritance. Put one struct inside another instead, and its fields and methods are **promoted**. → [Promoted fields](05-structures/05-promoted-fields.md)

## 6. Array or slice?

| | Array | Slice |
|---|---|---|
| Looks like | `[3]int{1, 2, 3}` | `[]int{1, 2, 3}` |
| Size | Fixed, part of the type | Can grow with `append` |
| Assign with `=` | Copies all items | **Shares** the same items |
| Compare with `==` | Yes | No: use `slices.Equal` |

Use a slice almost always. → [Slices](06-arrays-and-slices/04-slices.md)

## 7. Strings

| Need | Use |
|---|---|
| Compare | `==`, or `strings.EqualFold` to ignore case |
| Join many | `strings.Join` or `strings.Builder` |
| Split | `strings.Split`, `strings.Fields` |
| Clean the ends | `strings.TrimSpace` |
| Search | `strings.Contains`, `strings.Index` |
| Count letters | `utf8.RuneCountInString(s)`, not `len(s)` |

## 8. Pointers

| | Meaning |
|---|---|
| `&x` | The address of `x` |
| `*p` | The value at that address |
| `nil` | Points to nothing; `*p` then panics |

## 9. Interfaces
An interface is a list of methods. Any type that has them fits, without saying so. → [Interfaces](09-interfaces/01-interfaces.md)

## 10. Doing many things at once

| Tool | Job |
|---|---|
| `go work()` | Start a goroutine |
| `sync.WaitGroup` | Wait until all are done |
| `chan` | Pass values between goroutines |
| `select` | Wait for several channels |
| `sync.Mutex` | Protect shared data |

→ [Goroutines](10-concurrency/01-goroutines.md), [Channels](10-concurrency/05-channels.md)

## Commands

| Command | Job |
|---|---|
| `go run main.go` | Run it |
| `go build` | Make a program file |
| `gofmt -w main.go` | Format the code |
| `go vet` | Find likely mistakes |
| `go run -race main.go` | Find unsafe shared data |

## Test yourself
1. Where can you not use `:=`?
2. `b := a` where `a` is a slice. You change `b[0]`. Does `a` change?
3. How do you make a name public?
4. A function must change a struct. What do you pass?
5. `main` ends before your goroutine is done. What is missing?

<details><summary>Answers</summary>

1. Outside a function. Use `var` there.
2. Yes. Both share the same items.
3. Start it with a capital letter.
4. A pointer, `*Student`.
5. Something that waits, such as `sync.WaitGroup` or a channel.

</details>

**One line to remember:** Go copies everything, checks types early, and shares data only when you use a pointer, a slice, a map or a channel.
