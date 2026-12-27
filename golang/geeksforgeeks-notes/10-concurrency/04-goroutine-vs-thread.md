# Goroutine vs Thread
**Source:** https://www.geeksforgeeks.org/go-language/golang-goroutine-vs-thread/

> Notes are in my own words, with my own examples.

A **thread** is a worker of the operating system (OS). A **goroutine** is a much lighter worker that Go manages itself.

> **The rule:** Go runs **many goroutines** on **few threads**. You make goroutines, and Go takes care of the threads.

```go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var wg sync.WaitGroup
	var done atomic.Int64
	for range 100_000 {
		wg.Go(func() { done.Add(1) })
	}
	wg.Wait()
	fmt.Println(done.Load(), "goroutines finished")
}
```
```text
100000 goroutines finished
```

100,000 goroutines are no problem. 100,000 OS threads would be too many for most computers.

## The big table

| | Goroutine | OS thread |
|---|---|---|
| Managed by | The Go runtime (code inside your program) | The operating system |
| Start | `go f()` | Java: `new Thread(r).start()` |
| Stack memory at the start | Small: 2 KB on most systems, grows when needed | Reserved in a much bigger block, often 1 to 8 MB |
| Largest stack | 1 GB (64-bit) by default | Fixed when the thread starts |
| Cost to create and switch | Low, no OS call needed | Higher, the OS does it |
| Usual number | Thousands, even hundreds of thousands | Tens to a few thousand |
| Has an ID you can use | No, on purpose | Yes |
| Talk to each other | Channels, or shared data with a lock | Shared data with a lock |

The **stack** is the memory for the local variables of running functions.

## How Go puts them together
The Go **scheduler** gives goroutines to threads. Three letters are used in many articles:

| Letter | Means | How many |
|---|---|---|
| **G** | Goroutine | As many as you start |
| **M** | Machine = OS thread | Go makes them when needed |
| **P** | Processor = a permit to run Go code | `GOMAXPROCS`, usually the number of CPU cores |

```
G G G G G G G G G        many goroutines, waiting in line
   │       │
  P1      P2             permits (one per core)
   │       │
  M1      M2             OS threads
   │       │
 core 1  core 2
```

So with 8 cores, up to 8 goroutines run Go code at the same moment. The others wait for their turn or for data.

```go varies
package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("CPU cores:", runtime.NumCPU())
	fmt.Println("GOMAXPROCS:", runtime.GOMAXPROCS(0)) // 0 = only read it
	fmt.Println("goroutines now:", runtime.NumGoroutine())
}
```
```text
CPU cores: 8
GOMAXPROCS: 8
goroutines now: 1
```

Your numbers depend on your computer. In a Linux container with a CPU limit, `GOMAXPROCS` can be lower than the number of cores (since Go 1.25).

## What happens when one waits?

| The goroutine waits for | What Go does |
|---|---|
| A channel, a mutex, `time.Sleep` | Parks it. The thread runs another goroutine |
| The network | Parks it too, and wakes it when data comes |
| A slow system call, such as many file reads | The thread is stuck, so Go can use another thread for the rest |

This is why you can write simple waiting code. There is no `await`, and nothing else is stopped.

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

func main() {
	start := time.Now()
	var wg sync.WaitGroup
	for range 1000 {
		wg.Go(func() { time.Sleep(50 * time.Millisecond) })
	}
	wg.Wait()
	fmt.Println("1000 waits in under a second:", time.Since(start) < time.Second)
}
```
```text
1000 waits in under a second: true
```

One after another this would take 50 seconds.

A goroutine that calculates for a long time does not block the others either. Since Go 1.14 the scheduler can pause it.

## And Java or JavaScript?

| | Model |
|---|---|
| Java platform threads | One Java thread = one OS thread |
| Java virtual threads (Java 21) | Many on few OS threads, **close to goroutines** |
| JavaScript | One main thread with an event loop; workers for more |
| Go | Many goroutines on few OS threads, always |

## When does it matter to you?
- **Waiting work** (network, database): start as many goroutines as the other side can handle.
- **Calculating work**: more goroutines than cores does not make it faster.
- You almost never need to change `GOMAXPROCS`.

## Common mistakes
- Thinking `go f()` makes a new thread. It makes a goroutine.
- "Goroutines are free." They are cheap, but a million that never end still use memory. Give each one a way to stop.
- Thinking light workers cannot have races. Two goroutines on two cores can clash like two threads.
- Looking for a goroutine ID or a "kill" function. Go has neither. Use a stop channel or a `context`.

## Quick practice
1. Who manages goroutines: the OS or Go?
2. You have 4 cores and 1000 goroutines that calculate. How many run at the same moment?
3. A goroutine waits for a channel. Is its thread blocked?

<details><summary>Answers</summary>

1. Go, with its scheduler.
2. At most 4, with the default setting.
3. No. The thread runs another goroutine.

</details>

**One line to remember:** threads belong to the OS and are heavy; goroutines belong to Go and are light, many on few.

---
← [Multiple Goroutines](03-multiple-goroutines.md) | [Section overview](README.md) · [Quick view](notes.md) | [Channels](05-channels.md) →
