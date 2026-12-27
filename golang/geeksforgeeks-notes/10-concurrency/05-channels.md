# Channels
**Source:** https://www.geeksforgeeks.org/go-language/channel-in-golang/

> Notes are in my own words, with my own examples.

A **channel** is a pipe between goroutines. One puts a value in, another takes it out.

> **The rule:** a send waits until the value can go in, and a receive waits until there is a value. So a channel passes data **and** makes goroutines wait for each other.

```go
package main

import "fmt"

func main() {
	ch := make(chan string) // a pipe for strings

	go func() {
		ch <- "pizza" // send
	}()

	food := <-ch // receive: waits for the goroutine
	fmt.Println("got", food)
}
```
```text
got pizza
```

No `WaitGroup` and no sleep is needed. The receive waits.

```
goroutine ── ch <- "pizza" ──►  ═══ ch ═══  ──► food := <-ch  ── main
```

The arrow `<-` shows the direction of the data.

| Action | Code |
|---|---|
| Make | `make(chan int)` or `make(chan int, 3)` |
| Send | `ch <- 5` |
| Receive | `v := <-ch` |
| Close | `close(ch)` |
| Receive until closed | `for v := range ch` |

## Unbuffered and buffered

| | Unbuffered `make(chan int)` | Buffered `make(chan int, 2)` |
|---|---|---|
| Room inside | 0 | 2 |
| Send waits | Until somebody receives | Only when the room is **full** |
| Receive waits | Until somebody sends | Only when it is **empty** |
| Like | Giving a parcel hand to hand | A letter box with 2 places |

```go
package main

import "fmt"

func main() {
	box := make(chan int, 2)
	box <- 10
	box <- 20 // nobody receives yet, but there is room
	fmt.Println(len(box), cap(box))
	fmt.Println(<-box, <-box) // first in, first out
}
```
```text
2 2
10 20
```

The same code without the `2` stops at the first send, because nobody can receive:

```go error
package main

import "fmt"

func main() {
	box := make(chan int)
	box <- 10
	fmt.Println(<-box)
}
```
```text
fatal error: all goroutines are asleep - deadlock!
goroutine 1 [chan send]:
```

**Which one?** Start with unbuffered. Use a buffer when you know the number of values, or when a sender must not wait.

## Closing a channel
`close(ch)` means "no more values will come". The receiver first gets what is still inside, and then knows it is over.

```go
package main

import "fmt"

func main() {
	ch := make(chan int)

	go func() {
		defer close(ch)
		for n := range 3 {
			ch <- n * n
		}
	}()

	for v := range ch { // ends when ch is closed and empty
		fmt.Println(v)
	}

	v, ok := <-ch
	fmt.Println(v, ok) // ok is false: closed and empty
}
```
```text
0
1
4
0 false
```

**Only the sender closes**, and only once. If many goroutines send, wait for all of them and then close (see the worker pool in [Multiple Goroutines](03-multiple-goroutines.md)). You do not have to close every channel. Close it when the receiver must know that the end is here.

## What happens in each state?

| Channel is | Send | Receive | `close` |
|---|---|---|---|
| Open | Works or waits | Works or waits | Works |
| Closed | **Panic** `send on closed channel` | Remaining values, then zero value and `ok == false` | **Panic** `close of closed channel` |
| `nil` (`var ch chan int`) | Waits forever | Waits forever | **Panic** `close of nil channel` |

## A channel as a "finished" signal
If only the moment matters and not the value, use `chan struct{}` and `close`. `struct{}` is a type with no data.

```go
package main

import "fmt"

func main() {
	done := make(chan struct{})
	total := 0

	go func() {
		defer close(done)
		for n := range 5 {
			total += n
		}
	}()

	<-done // wait for the close
	fmt.Println(total)
}
```
```text
10
```

Reading `total` is safe here, because it happens after the close.

## Channel or mutex?

| Need | Use |
|---|---|
| Hand data or work to another goroutine | Channel |
| Say "finished" or "stop" | Channel (`close`) |
| Many goroutines update one map or counter | `sync.Mutex` or `atomic` |
| Only wait for a group | `sync.WaitGroup` |

To limit a channel to one direction, see [Unidirectional Channels](06-unidirectional-channels.md). To wait on many, see [select Statement](02-select-statement.md).

## Common mistakes
- Sending and receiving in the same goroutine with an unbuffered channel: deadlock.
- `for v := range ch` on a channel that nobody closes: the loop never ends.
- Closing from the receiver side. A later send then panics.
- `var ch chan int` without `make`. It is `nil`, so it waits forever.
- Sending the wrong type: `cannot use y (variable of type string) as int value in send`.

## Quick practice
1. When does a send on `make(chan int, 3)` wait?
2. What does a receive from a closed, empty `chan int` give?
3. Who should close the channel?

<details><summary>Answers</summary>

1. When 3 values are already inside.
2. `0` at once (and `ok` is `false`).
3. The sender.

</details>

**One line to remember:** send and receive wait for each other; a buffer gives room; the sender closes.

---
← [Goroutine vs Thread](04-goroutine-vs-thread.md) | [Section overview](README.md) · [Quick view](notes.md) | [Unidirectional Channels](06-unidirectional-channels.md) →
