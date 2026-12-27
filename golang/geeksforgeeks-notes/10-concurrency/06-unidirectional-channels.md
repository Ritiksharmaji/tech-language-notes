# Unidirectional Channels
**Source:** https://www.geeksforgeeks.org/go-language/unidirectional-channel-in-golang/

> Notes are in my own words, with my own examples.

A **unidirectional channel** can only send **or** only receive. It is a normal channel with one side taken away.

> **The rule:** look at the arrow. `chan<- int`: data goes **into** the channel (send only). `<-chan int`: data comes **out** (receive only).

```go
package main

import "fmt"

func cook(out chan<- string) { // may only send
	defer close(out)
	out <- "soup"
	out <- "rice"
}

func eat(in <-chan string) { // may only receive
	for dish := range in {
		fmt.Println("eating", dish)
	}
}

func main() {
	table := make(chan string) // both directions
	go cook(table)
	eat(table)
}
```
```text
eating soup
eating rice
```

`main` makes one normal channel. Each function gets only the side that it needs.

```
cook ── out chan<- ──►  ═══ table ═══  ──► in <-chan ── eat
```

## What is allowed?

| Type | Name | Send `ch <- v` | Receive `<-ch`, `range` | `close(ch)` |
|---|---|---|---|---|
| `chan int` | Both directions | Yes | Yes | Yes |
| `chan<- int` | Send only | Yes | **No** | Yes |
| `<-chan int` | Receive only | **No** | Yes | **No** |

A receiver cannot close. This fits the rule "the sender closes".

## The compiler helps you
Without directions, a wrong send is a bug that you find while the program runs. With directions, it does not compile.

```go error
package main

func eat(in <-chan string) {
	in <- "stone"
	close(in)
}

func cook(out chan<- string) {
	<-out
}

func main() {
	table := make(chan string)
	go cook(table)
	eat(table)
}
```
```text
invalid operation: cannot send to receive-only channel <-chan string in (variable of type <-chan string)
invalid operation: cannot close receive-only channel in (variable of type <-chan string)
invalid operation: cannot receive from send-only channel chan<- string out (variable of type chan<- string)
```

## Changing the type

| From → to | Allowed? |
|---|---|
| `chan int` → `chan<- int` | Yes, automatic |
| `chan int` → `<-chan int` | Yes, automatic |
| `chan<- int` → `chan int` | **No** |
| `<-chan int` → `chan int` | **No** |

You can take a right away, but never get it back. This is like giving someone a read-only link.

```go
package main

import "fmt"

func main() {
	both := make(chan int, 1)
	var in chan<- int = both
	var out <-chan int = both

	in <- 5
	fmt.Println(<-out)
	fmt.Printf("%T %T %T\n", both, in, out)
}
```
```text
5
chan int chan<- int <-chan int
```

All three variables are the **same** channel. Only the allowed actions differ.

## Returning a receive-only channel
A very common shape: a function makes the channel, starts the goroutine, closes at the end, and returns only the receiving side. This is called a **generator**.

```go
package main

import "fmt"

func countTo(max int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range max {
			out <- n + 1
		}
	}()
	return out
}

func main() {
	for n := range countTo(3) {
		fmt.Println(n)
	}
}
```
```text
1
2
3
```

The caller cannot send into it or close it by mistake.

You know one already: `time.After(d)` returns a `<-chan time.Time`.

## A pipeline
Join such functions: the output of one is the input of the next.

```go
package main

import "fmt"

func numbers(list ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range list {
			out <- n
		}
	}()
	return out
}

func double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range in {
			out <- n * 2
		}
	}()
	return out
}

func main() {
	for n := range double(double(numbers(1, 2, 3))) {
		fmt.Println(n)
	}
}
```
```text
4
8
12
```

**Read to the end.** If the receiver stops early, the senders wait forever (a goroutine leak). Then you need a stop channel, see [select Statement](02-select-statement.md).

## When to use it
- Function **parameters**: always write the direction if the function uses only one.
- Function **results**: return `<-chan T`.
- `make(chan<- int)` is legal but has no use: nobody could ever receive.

## Common mistakes
- Mixing the two arrows. Read it from left to right: `chan<-` = arrow into chan, `<-chan` = arrow out of chan.
- Closing on the receiver side: does not compile.
- `range` over a send-only channel: `cannot range over out (variable of type chan<- string): receive from send-only channel`.
- Leaving a generator early, so its goroutine never ends.

## Quick practice
1. What may a function do with `jobs <-chan int`?
2. Can you pass a `chan int` where `chan<- int` is needed?
3. Why does `countTo` return `<-chan int` and not `chan int`?

<details><summary>Answers</summary>

1. Only receive (also with `range`).
2. Yes, Go changes it for you.
3. So the caller cannot send into it or close it.

</details>

**One line to remember:** the arrow shows the way of the data: `chan<-` in, `<-chan` out.

---
← [Channels](05-channels.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
