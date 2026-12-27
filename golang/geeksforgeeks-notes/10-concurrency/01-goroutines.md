# Goroutines
**Source:** https://www.geeksforgeeks.org/go-language/goroutines-concurrency-in-golang/

> Notes are in my own words, with my own examples.

A **goroutine** is a function that runs at the same time as the rest of your program. You start it with the word `go`.

> **The rule:** `go f()` starts `f` and moves on at once. When `main` ends, all goroutines are stopped, finished or not.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup

	wg.Go(func() {
		fmt.Println("tea is ready")
	})

	wg.Wait() // wait here until the goroutine is done
	fmt.Println("drink tea")
}
```
```text
tea is ready
drink tea
```

A **WaitGroup** counts running goroutines. `wg.Go(f)` starts `f` in a goroutine and counts it. `wg.Wait()` waits until all are done.

`main` itself also runs in a goroutine, the **main goroutine**.

## Normal call or `go` call?

| | `f()` | `go f()` |
|---|---|---|
| Does the caller wait? | Yes | **No** |
| Can you use the result? | Yes | No: `x := go f()` is a syntax error |
| When does it run? | Now | Soon, Go decides |
| Order of output | Fixed | **Not fixed** |

```go unordered
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	for _, name := range []string{"Asha", "Ravi", "Neha"} {
		wg.Go(func() { fmt.Println("hello", name) })
	}
	wg.Wait()
}
```
```text
hello Neha
hello Asha
hello Ravi
```

The three lines can come in **any order**. (Since Go 1.22 each loop round has its own `name`, so this is safe.)

## The first mistake everybody makes: nobody waits

```go varies
package main

import "fmt"

func main() {
	go fmt.Println("from the goroutine")
	fmt.Println("main is done")
}
```
```text
main is done
```

Most runs print only `main is done`, because the program ends before the goroutine starts.

Many beginners add `time.Sleep(time.Second)`. This is **not** a solution: it is only a guess. Too short, and work is lost. Too long, and time is wasted. Use a `WaitGroup` or a [channel](05-channels.md).

## The older way: `Add` and `Done`
`wg.Go` exists since Go 1.25. In older code you will see this:

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup

	wg.Add(1) // before "go"
	go func() {
		defer wg.Done() // runs when the function ends
		fmt.Println("tea is ready")
	}()

	wg.Wait()
}
```
```text
tea is ready
```

| Method | Meaning |
|---|---|
| `wg.Go(f)` | Start `f` and count it (does `Add` and `Done` for you) |
| `wg.Add(1)` | One more to wait for |
| `wg.Done()` | One is finished |
| `wg.Wait()` | Stop here until the count is 0 |

## Compared with JavaScript

| | JavaScript | Go |
|---|---|---|
| Start work | Call an `async` function | `go f()` |
| Wait for all | `await Promise.all([...])` | `wg.Wait()` |
| Get a result | The promise value | A channel, or a variable after `Wait` |
| Two pieces of your code at the same moment | No, one thread | **Yes**, on many CPU cores |

The last line matters. In Go, two goroutines can touch the same variable at the same moment. This is a bug called a **data race**. See [Multiple Goroutines](03-multiple-goroutines.md) for the fix.

**Concurrency** is having many tasks in progress. **Parallelism** is running them at the same moment on different cores. Goroutines give you the first, and the second too when there are free cores.

## Getting a result back
`go f()` has no result. Write to your own variable, and read it only **after** `Wait`.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	var sum, max int
	nums := []int{4, 9, 2}

	wg.Go(func() {
		for _, n := range nums {
			sum += n
		}
	})
	wg.Go(func() {
		for _, n := range nums {
			if n > max {
				max = n
			}
		}
	})
	wg.Wait()
	fmt.Println(sum, max)
}
```
```text
15 9
```

This is safe: each goroutine writes its **own** variable, and both only read `nums`.

## When to use it
- Work that waits: many web requests, files, database calls.
- Big calculations that can be split over CPU cores.
- A server: Go's `net/http` handles each connection in its own goroutine.

Do not use it for small, quick work. A normal loop is simpler and often faster.

## Common mistakes
- `main` ends too early, because nobody waits.
- `time.Sleep` in place of waiting.
- `go fmt.Println` without brackets: `expression in go must be function call`.
- `wg.Add(1)` **inside** the goroutine. `Wait` may run before it and see 0.
- A panic in one goroutine ends the **whole** program. A `recover` in `main` does not catch it.

## Quick practice
1. What happens to running goroutines when `main` returns?
2. Is the output order of three goroutines fixed?
3. What does `wg.Go` do for you?

<details><summary>Answers</summary>

1. They are stopped.
2. No.
3. It adds 1 to the count, starts the goroutine, and takes 1 off when the function ends.

</details>

**One line to remember:** `go` starts it, `Wait` waits for it, and the order is never promised.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [select Statement](02-select-statement.md) →
