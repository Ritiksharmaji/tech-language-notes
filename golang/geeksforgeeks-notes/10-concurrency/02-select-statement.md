# select Statement
**Source:** https://www.geeksforgeeks.org/go-language/select-statement-in-go-language/

> Notes are in my own words, with my own examples.

`select` waits on **many channels at once** and runs the case that is ready first.

> **The rule:** one ready case runs. If many are ready, Go picks one **at random**. If none is ready, `select` waits, or runs `default` if there is one.

A **channel** is a pipe between goroutines: `ch <- v` sends, `<-ch` receives. Read [Channels](05-channels.md) first if this is new.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	fast := make(chan string)
	slow := make(chan string)

	go func() { time.Sleep(10 * time.Millisecond); fast <- "fast server" }()
	go func() { time.Sleep(200 * time.Millisecond); slow <- "slow server" }()

	for range 2 {
		select {
		case msg := <-fast:
			fmt.Println("got", msg)
		case msg := <-slow:
			fmt.Println("got", msg)
		}
	}
}
```
```text
got fast server
got slow server
```

(`time.Sleep` only plays the role of slow work here. The waiting is done by `select`.)

If you wrote `<-slow` first and `<-fast` after it, the fast answer would have to wait. `select` takes what comes first.

## `select` is not `switch`

| | `switch` | `select` |
|---|---|---|
| Cases are | Values or conditions | **Channel** sends and receives |
| Order | Top to bottom, first match | Any ready case, random if many |
| Nothing fits | Goes on | **Waits** (without `default`) |

In JavaScript the nearest thing is `Promise.race`.

## The forms of a case

| Case | Runs when |
|---|---|
| `case v := <-ch:` | A value arrived, or `ch` is closed (then `v` is the zero value) |
| `case v, ok := <-ch:` | Same, and `ok` is `false` when closed |
| `case ch <- v:` | Somebody can take the value |
| `case <-time.After(d):` | The time `d` is over |
| `default:` | No other case is ready **right now** |

## Timeout
`time.After(d)` gives a channel that gets a value after the time `d`.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	answer := make(chan string, 1) // room for 1: the late sender is not stuck

	go func() {
		time.Sleep(500 * time.Millisecond) // slow work
		answer <- "done"
	}()

	select {
	case a := <-answer:
		fmt.Println(a)
	case <-time.After(20 * time.Millisecond):
		fmt.Println("too slow, I go on")
	}
}
```
```text
too slow, I go on
```

Why the `1` in `make(chan string, 1)`? After the timeout nobody receives. Without room in the channel, the goroutine would wait forever. This is a **goroutine leak**.

## `default`: do not wait
With `default`, `select` never waits. It asks "is something ready now?".

```go
package main

import "fmt"

func tryPut(box chan int, n int) {
	select {
	case box <- n:
		fmt.Println("put", n)
	default:
		fmt.Println("box is full, skip", n)
	}
}

func main() {
	box := make(chan int, 2)
	for n := range 3 {
		tryPut(box, n+1)
	}
}
```
```text
put 1
put 2
box is full, skip 3
```

What happens **without** `default` when no case can ever be ready is a **deadlock**. That story, and more about `default`, is in [Deadlock and Default Case in select](../03-control-statements/05-select-deadlock-and-default.md).

## A stop signal
A very common loop: work until somebody says stop. Closing a channel wakes every goroutine that receives from it.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	stop := make(chan struct{}) // carries no data, only the signal
	var wg sync.WaitGroup

	wg.Go(func() {
		for {
			select {
			case j := <-jobs:
				fmt.Println("job", j)
			case <-stop:
				fmt.Println("stopping")
				return
			}
		}
	})

	jobs <- 1
	jobs <- 2
	close(stop)
	wg.Wait()
}
```
```text
job 1
job 2
stopping
```

In real programs `ctx.Done()` from the `context` package is this stop channel: `case <-ctx.Done():`.

## When to use it

| Need | Use |
|---|---|
| Take the first answer of many | `select` with several receives |
| Give up after some time | `time.After` or a `context` with a timeout |
| Try, but never wait | `default` |
| Stop a loop | A `stop` channel or `ctx.Done()` |
| Only one channel, always wait | No `select`: just `<-ch` |

## Common mistakes
- `break` inside `select` leaves only the `select`, not the `for`. Use `return` or a label.
- A `for` with `select` and an empty `default` runs without pause and burns the CPU.
- Thinking the first case has priority. The choice is random.
- A closed channel is always ready. In a loop its case runs again and again. Check `ok` and set the channel to `nil`; a `nil` channel is never ready.
- A sender with no room after a timeout: goroutine leak.

## Quick practice
1. Two cases are ready. Which one runs?
2. How do you wait at most 2 seconds for `ch`?
3. What does `default` change?

<details><summary>Answers</summary>

1. One of them, at random.
2. `select { case v := <-ch: ... case <-time.After(2 * time.Second): ... }`.
3. `select` does not wait. If nothing is ready now, `default` runs.

</details>

**One line to remember:** `select` takes the first ready channel; add `time.After` to give up and `default` to not wait.

---
← [Goroutines](01-goroutines.md) | [Section overview](README.md) · [Quick view](notes.md) | [Multiple Goroutines](03-multiple-goroutines.md) →
