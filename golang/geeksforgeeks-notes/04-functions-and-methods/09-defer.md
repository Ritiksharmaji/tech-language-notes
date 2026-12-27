# defer
**Source:** https://www.geeksforgeeks.org/go-language/defer-keyword-in-golang/

> Notes are in my own words, with my own examples.

`defer` means: "do this call later, when the function **ends**."

> **The rule:** a deferred call runs when the **function** ends, the **last** deferred runs **first**, and its arguments are read **now**.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("3. close the shop")
	fmt.Println("1. open the shop")
	fmt.Println("2. sell tea")
}
```
```text
1. open the shop
2. sell tea
3. close the shop
```

It does the job of `finally` in JavaScript and Java. The difference: you write the clean-up right next to the start, not at the bottom.

## The three rules

### 1. Last in, first out
Deferred calls are like a pile of plates. You take the top one first.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("open the door")
	defer fmt.Println("put on shoes")
	defer fmt.Println("put on socks")
}
```
```text
put on socks
put on shoes
open the door
```

This fits clean-up: what was opened last is closed first.

### 2. Arguments are read immediately
Only the **call** waits. The values are fixed on the `defer` line.

```go
package main

import "fmt"

func main() {
	price := 10
	defer fmt.Println("argument:", price)             // 10 is saved now
	defer func() { fmt.Println("closure:", price) }() // reads price at the end
	price = 99
}
```
```text
closure: 99
argument: 10
```

| Form | Which value? |
|---|---|
| `defer f(x)` | `x` as it is **now** |
| `defer func() { f(x) }()` | `x` as it is **at the end** |

The second form is a [closure](03-anonymous-functions.md). It uses the variable itself.

### 3. It runs after `return`, before the caller goes on
So it can change a [named result](07-named-return-parameters.md), but not an unnamed one.

```go
package main

import "fmt"

func named() (n int) {
	defer func() { n++ }()
	return 5
}

func unnamed() int {
	n := 5
	defer func() { n++ }()
	return n
}

func main() {
	fmt.Println(named(), unnamed())
}
```
```text
6 5
```

In `unnamed`, the result 5 was already copied out. Then only the local `n` changed.

## When does it run?

| The function ends because of | Deferred calls run? |
|---|---|
| Normal end | Yes |
| `return` in the middle | Yes |
| A panic (a crash, such as a wrong index) | **Yes** |
| `os.Exit(1)` or `log.Fatal` | **No** |

A deferred function can also stop a panic with `recover()`:

```go
package main

import "fmt"

func safeGet(list []int, i int) (value int, err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("stopped a panic: %v", r)
		}
	}()
	return list[i], nil
}

func main() {
	fmt.Println(safeGet([]int{7, 8}, 1))
	fmt.Println(safeGet([]int{7, 8}, 5))
}
```
```text
8 <nil>
0 stopped a panic: runtime error: index out of range [5] with length 2
```

This is only to show it. In real code, check the length first.

## Where it is used
Open something, check the error, then `defer` the closing.

```go
f, err := os.Open("list.txt")
if err != nil {
	return err
}
defer f.Close() // only after the check
// read from f here
```

The same pattern fits `mu.Lock()` with `defer mu.Unlock()`.

## Common mistakes
- **`defer` in a loop.** It waits for the end of the **function**, not of one turn. With 1000 files, 1000 stay open. Put the body in its own function.

```go
package main

import "fmt"

func main() {
	for i := range 3 {
		defer fmt.Println("close", i)
	}
	fmt.Println("loop is over")
}
```
```text
loop is over
close 2
close 1
close 0
```

- Forgetting the `()`. `defer func() { ... }` gives `expression in defer must be function call`.
- Writing `defer f.Close()` before checking `err`.
- Calling `os.Exit` in a function that has deferred calls. They are lost.

## Quick practice
1. `defer fmt.Print("a")`, then `defer fmt.Print("b")`. What is printed?
2. `x := 1; defer fmt.Println(x); x = 2`. What is printed?
3. Does a deferred call run after a panic?

<details><summary>Answers</summary>

1. `ba`.
2. `1`. The argument was read on the `defer` line.
3. Yes.

</details>

**One line to remember:** `defer` runs at the end of the function, last one first, with arguments from now.

---
← [Blank Identifier (_)](08-blank-identifier.md) | [Section overview](README.md) · [Quick view](notes.md) | [Methods](10-methods.md) →
