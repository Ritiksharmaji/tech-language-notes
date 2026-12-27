# Deadlock and Default Case in select
**Source:** https://www.geeksforgeeks.org/go-language/golang-deadlock-and-default-case-in-select-statement/

> Notes are in my own words, with my own examples.

`select` waits for channels. If nothing can ever arrive, the program is stuck: a **deadlock**. A `default` case stops the waiting.

> **The rule:** `select` **without** `default` waits. `select` **with** `default` never waits.

## Two lines you need first
- A **goroutine** is a function that runs at the same time as the others. You start it with `go`.
- A **channel** is a pipe between goroutines: `ch <- 5` sends, `v := <-ch` receives. A plain channel makes both sides **wait for each other**.

This topic comes early in the list. The full story is in [Channels](../10-concurrency/05-channels.md) and [select Statement](../10-concurrency/02-select-statement.md). You can come back after them.

## A `select` that works

```go
package main

import "fmt"

func main() {
	orders := make(chan string)

	go func() {
		orders <- "2 samosas"
	}()

	select {
	case o := <-orders:
		fmt.Println("got:", o)
	}
}
```
```text
got: 2 samosas
```

`select` looks like `switch`, but each case is a **send or receive**. It waits until one case can run. Here the other goroutine sends, so the wait ends.

## Deadlock: nobody will ever send

```go error
package main

import "fmt"

func main() {
	orders := make(chan string)

	select {
	case o := <-orders:
		fmt.Println("got:", o)
	}
}
```
```text
fatal error: all goroutines are asleep - deadlock!
```

`main` waits for an order. There is no other goroutine, so no order can come. Go sees that **everyone** is waiting and stops the program.

- This happens while the program **runs**. The compiler does not find it.
- "Asleep" here means "waiting".

## When does a `select` get stuck?

| `select` | Stuck? | Why |
|---|---|---|
| A case can run now | No | It runs |
| Another goroutine will send later | No | It waits, then runs |
| Nobody sends or receives | **Yes** | It waits for ever |
| `select { }` with no cases | **Yes** | There is nothing to wait for |
| Only `nil` channels | **Yes** | A `nil` channel is never ready |
| It has a `default` | **No** | `default` runs at once |

A `nil` channel is one without `make`: `var ch chan int`.

```go error
package main

import "fmt"

func main() {
	fmt.Println("start")
	select {}
}
```
```text
start
fatal error: all goroutines are asleep - deadlock!
```

## The `default` case
`default` runs when **no other case is ready at this moment**.

```go
package main

import "fmt"

func main() {
	orders := make(chan string)

	select {
	case o := <-orders:
		fmt.Println("got:", o)
	default:
		fmt.Println("no order now, cleaning tables")
	}
}
```
```text
no order now, cleaning tables
```

The same program as before, but no deadlock. If a case **is** ready, `default` does not run:

```go
package main

import "fmt"

func main() {
	orders := make(chan string, 1) // room for one value
	orders <- "tea"

	for range 2 {
		select {
		case o := <-orders:
			fmt.Println("got:", o)
		default:
			fmt.Println("nothing waiting")
		}
	}
}
```
```text
got: tea
nothing waiting
```

`make(chan string, 1)` has a **buffer**: one value can wait inside, so the send does not need a partner.

## `default` when sending
Useful when a queue is full and you do not want to wait:

```go
package main

import "fmt"

func main() {
	queue := make(chan int, 2)
	for id := 1; id <= 3; id++ {
		select {
		case queue <- id:
			fmt.Println("accepted", id)
		default:
			fmt.Println("queue full, refused", id)
		}
	}
}
```
```text
accepted 1
accepted 2
queue full, refused 3
```

## `default` is not a repair for every deadlock
`default` does not wait even a very short time. If the sender needs a moment, you miss the value. Often you want: "wait, but not for ever". For that use a **timeout**:

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	orders := make(chan string)

	select {
	case o := <-orders:
		fmt.Println("got:", o)
	case <-time.After(50 * time.Millisecond):
		fmt.Println("no order in time")
	}
}
```
```text
no order in time
```

`time.After` gives a channel that receives a value after the given time.

| I want | Use |
|---|---|
| Wait until something comes | `select` without `default` |
| Look once and go on | `default` |
| Wait, but only for some time | `case <-time.After(...)` |

## Do not spin
A loop around a `select` with an empty `default` runs millions of times and keeps the processor busy:

```go no-run
package main

func main() {
	ch := make(chan int)
	for {
		select {
		case <-ch:
			return
		default: // BAD: asks again and again
		}
	}
}
```

This program is not run here, because it never ends. Remove `default`, and the `select` waits quietly.

Go also reports **no** deadlock here: the goroutine is busy, not waiting. The deadlock message comes only when **all** goroutines wait. If one is still working, the others can be stuck without any message.

## Common mistakes
- A send and a receive in the same goroutine on a channel without a buffer. The send waits for ever.
- Adding `default` only to silence the deadlock. Then the value is never received. Find out who should send.
- Expecting `default` to run "after some time". It runs at once.
- Two `default` cases: `multiple defaults`.

## Quick practice
1. A `select` has no `default` and no case is ready. What does it do?
2. A case is ready and there is a `default`. Which runs?
3. Is a deadlock a compile error?

<details><summary>Answers</summary>

1. It waits. If nobody can ever wake it, the program can end with the deadlock error.
2. The case.
3. No. It happens while the program runs.

</details>

**One line to remember:** no `default` = wait (maybe for ever); `default` = never wait.

---
← [Switch Statement](04-switch-statement.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
