# Multiple Goroutines
**Source:** https://www.geeksforgeeks.org/go-language/multiple-goroutines/

> Notes are in my own words, with my own examples.

You can start many goroutines. The hard part is not starting them, it is **waiting** for all and **sharing** data safely.

> **The rule:** if two goroutines use the same variable and at least one writes, protect it with a `Mutex` or send the data through a channel.

```go unordered
package main

import (
	"fmt"
	"sync"
	"time"
)

func download(file string) {
	time.Sleep(20 * time.Millisecond) // plays the role of slow work
	fmt.Println("finished", file)
}

func main() {
	var wg sync.WaitGroup
	for _, f := range []string{"a.jpg", "b.jpg", "c.jpg"} {
		wg.Go(func() { download(f) })
	}
	wg.Wait()
}
```
```text
finished b.jpg
finished a.jpg
finished c.jpg
```

One after another this needs about 60 ms. Together it needs about 20 ms, because all three wait at the same time.

```
one by one   [ a ][ b ][ c ]
together     [ a ]
             [ b ]
             [ c ]
```

## The danger: a data race
`count++` looks like one step, but it is three: read, add, write. Two goroutines can read the same old number, and one update is lost.

```go varies
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	count := 0
	for range 1000 {
		wg.Go(func() { count++ }) // WRONG: a data race
	}
	wg.Wait()
	fmt.Println(count)
}
```
```text
956
```

The number changes on each run. By luck it can even be correct, so one good run proves nothing. Find such bugs with the race detector:

`go run -race main.go` prints `WARNING: DATA RACE` and the two lines of code.

## Fix 1: `sync.Mutex`
A **mutex** is a lock with one key. Between `Lock` and `Unlock` only one goroutine can be inside.

```go
package main

import (
	"fmt"
	"sync"
)

type Counter struct {
	mu sync.Mutex // protects n
	n  int
}

func (c *Counter) Add() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.n++
}

func main() {
	var wg sync.WaitGroup
	var c Counter
	for range 1000 {
		wg.Go(c.Add)
	}
	wg.Wait()
	fmt.Println(c.n)
}
```
```text
1000
```

## Fix 2: `sync/atomic` for one number
An **atomic** value does read, add and write as one step. Good for simple counters.

```go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var wg sync.WaitGroup
	var count atomic.Int64
	for range 1000 {
		wg.Go(func() { count.Add(1) })
	}
	wg.Wait()
	fmt.Println(count.Load())
}
```
```text
1000
```

## Fix 3: do not share
Give each goroutine its own place. Then no lock is needed, and the results keep their order.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	nums := []int{2, 3, 4}
	squares := make([]int, len(nums))

	var wg sync.WaitGroup
	for i, n := range nums {
		wg.Go(func() { squares[i] = n * n }) // each one writes its own item
	}
	wg.Wait()
	fmt.Println(squares)
}
```
```text
[4 9 16]
```

## Which way?

| Situation | Use |
|---|---|
| Each goroutine has its own result | One slice item each |
| One number that many change | `atomic.Int64` |
| A map or struct that many change | `sync.Mutex` |
| Pass work or results along | A channel |

A plain map is not safe for many writers. Go may stop the program with `fatal error: concurrent map writes`.

## Not too many: a worker pool
10,000 web requests at once can hurt the other server. Start a few **workers** that take jobs from one channel.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	results := make(chan int)

	var wg sync.WaitGroup
	for range 3 { // 3 workers
		wg.Go(func() {
			for n := range jobs {
				results <- n * 10
			}
		})
	}

	go func() { // give out the work
		for n := range 5 {
			jobs <- n + 1
		}
		close(jobs) // no more jobs: workers end
	}()

	go func() { // when all workers are done, close results
		wg.Wait()
		close(results)
	}()

	total := 0
	for r := range results {
		total += r
	}
	fmt.Println(total)
}
```
```text
150
```

## Common mistakes
- Changing a shared variable without a lock. Test with `-race`.
- Locking for writing but not for reading. Both need the lock.
- Forgetting `Unlock`. Write `defer mu.Unlock()` right after `Lock`.
- Passing a `WaitGroup` or `Mutex` by value. `go vet` says `passes lock by value: sync.WaitGroup contains sync.noCopy`. Pass a pointer.
- Too many `Done` calls: `panic: sync: negative WaitGroup counter`.

## Quick practice
1. Why is `count++` not safe in many goroutines?
2. Is `squares[i] = ...` safe when each goroutine has its own `i`?
3. Which command finds data races?

<details><summary>Answers</summary>

1. It is read, add, write. Two goroutines can read the same old value.
2. Yes. They write different items.
3. `go run -race main.go` (also `go test -race`).

</details>

**One line to remember:** wait with a `WaitGroup`, and never write shared data without a lock.

---
← [select Statement](02-select-statement.md) | [Section overview](README.md) · [Quick view](notes.md) | [Goroutine vs Thread](04-goroutine-vs-thread.md) →
