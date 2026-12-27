# Concurrency — quick view
> Source topics: GeeksforGeeks Go tutorial, section 10. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Goroutines](01-goroutines.md) | `go f()` starts it, `wg.Wait()` waits |
| 02 | [select Statement](02-select-statement.md) | Takes the first ready channel |
| 03 | [Multiple Goroutines](03-multiple-goroutines.md) | Wait for all, lock shared data |
| 04 | [Goroutine vs Thread](04-goroutine-vs-thread.md) | Many goroutines on few OS threads |
| 05 | [Channels](05-channels.md) | A pipe that passes data and makes both sides wait |
| 06 | [Unidirectional Channels](06-unidirectional-channels.md) | `chan<-` send only, `<-chan` receive only |

New to this? Read in this order: 01, 05, 03, 02, 06, 04.

## The parts in one program

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	results := make(chan int)
	var wg sync.WaitGroup

	for n := range 4 {
		wg.Go(func() { results <- n * n })
	}
	go func() {
		wg.Wait()
		close(results) // all senders are done
	}()

	total := 0
	for r := range results {
		total += r
	}
	fmt.Println(total)
}
```
```text
14
```

## Which tool?

| Need | Tool |
|---|---|
| Wait for a group | `sync.WaitGroup` |
| Pass data or work | Channel |
| Many change one map or struct | `sync.Mutex` |
| Many change one number | `atomic.Int64` |
| First answer, timeout, stop | `select` |
| Limit how many run | Worker pool |

## Channel states

| Channel is | Send | Receive | `close` |
|---|---|---|---|
| Open, unbuffered | Waits for a receiver | Waits for a sender | OK |
| Open, buffered | Waits when full | Waits when empty | OK |
| Closed | **Panic** | Rest, then zero value + `false` | **Panic** |
| `nil` | Waits forever | Waits forever | **Panic** |

## Direction

| Type | Send | Receive | Close |
|---|---|---|---|
| `chan T` | Yes | Yes | Yes |
| `chan<- T` | Yes | No | Yes |
| `<-chan T` | No | Yes | No |

## `select`

| You add | Effect |
|---|---|
| nothing | Waits for the first ready case |
| `case <-time.After(d):` | Gives up after `d` |
| `default:` | Never waits |
| `case <-stop:` or `case <-ctx.Done():` | Can be stopped |

Many ready → a random one. None ever ready → [deadlock](../03-control-statements/05-select-deadlock-and-default.md).

## Goroutine and thread

| | Goroutine | OS thread |
|---|---|---|
| Managed by | Go | Operating system |
| First stack | About 2 KB, grows | Often 1 to 8 MB reserved |
| How many | Thousands and more | Far fewer |

## Older and newer

| Older | Now |
|---|---|
| `wg.Add(1); go func() { defer wg.Done(); ... }()` | `wg.Go(func() { ... })` (Go 1.25) |
| `n := n` inside the loop | Not needed (Go 1.22) |
| `for i := 0; i < 5; i++` | `for i := range 5` (Go 1.22) |

## Messages and their meaning

| Message | Usual reason |
|---|---|
| `all goroutines are asleep - deadlock!` | Everybody waits, nobody sends or receives |
| `send on closed channel` | Closed too early, or by the wrong side |
| `concurrent map writes` | A map without a lock |
| `negative WaitGroup counter` | Too many `Done` |
| `WARNING: DATA RACE` (with `-race`) | Shared data without a lock |

## Mistakes to avoid
- `time.Sleep` to wait for goroutines.
- `wg.Add(1)` inside the goroutine.
- Copying a `WaitGroup` or `Mutex`.
- `range ch` when nobody closes `ch`.
- Goroutines that can never end (leaks).

## Practice
1. What happens to goroutines when `main` ends?
2. Is the order of goroutines fixed?
3. What is a data race?
4. Send on a full buffered channel: what happens?
5. Which side closes a channel?
6. `v, ok := <-ch` gives `0, false`. What does it mean?
7. How do you add a 1 second timeout to a receive?
8. Two `select` cases are ready. Which runs?
9. What can you do with a `<-chan int`?
10. Does `go f()` create an OS thread?

<details><summary>Answers</summary>

1. They are stopped.
2. No.
3. Two goroutines use the same variable at the same time, at least one writes, and nothing protects it.
4. It waits until there is room.
5. The sender.
6. The channel is closed and empty.
7. `select` with `case <-time.After(time.Second):`.
8. A random one.
9. Only receive.
10. No, a goroutine. Go puts it on one of its threads.

</details>
