# Passing a Slice to a Function
**Source:** https://www.geeksforgeeks.org/go-language/how-to-pass-a-slice-to-function-in-golang/

> Notes are in my own words, with my own examples.

A function gets a copy of the **window** (start, length, capacity), but not of the values. Both windows look at the same array.

> **The rule:** the function can change your elements, but not the length of your slice. To add elements, return the new slice.

```go
package main

import "fmt"

func addTax(prices []int) {
	for i := range prices {
		prices[i] += 5 // the caller sees this
	}
}

func main() {
	prices := []int{100, 200}
	addTax(prices)
	fmt.Println(prices)
}
```

```text
[105 205]
```

## What does the caller see?

| Inside the function | Caller sees it? | Why |
|---|---|---|
| `s[0] = 9` | **Yes** | Same array |
| `slices.Sort(s)` | **Yes** | It moves elements in the same array |
| `s = append(s, 9)` | **No** | Only the function's own window gets longer |
| `s = nil` or `s = s[1:]` | **No** | Only the function's own window changes |

```
main:      prices ──►┐
                     ├──► [100 | 200]
function:  prices ──►┘
   two windows          one array
```

An [array](03-pass-an-array-to-a-function.md) is different: there all the values are copied. In JavaScript, `push` inside a function is seen outside. In Go, `append` is not.

## `append` inside is lost

```go
package main

import "fmt"

func add(list []string) {
	list = append(list, "milk")
	fmt.Println("inside: ", list)
}

func main() {
	list := []string{"rice"}
	add(list)
	fmt.Println("outside:", list)
}
```

```text
inside:  [rice milk]
outside: [rice]
```

## The fix: return the slice
This is why the built-in `append` itself returns a slice.

```go
package main

import "fmt"

func add(list []string, item string) []string {
	return append(list, item)
}

func main() {
	list := []string{"rice"}
	list = add(list, "milk")
	fmt.Println(list)
}
```

```text
[rice milk]
```

## The other way: a pointer to the slice
`*[]string` is the address of the caller's window. It works, but returning is easier to read. You will meet it mostly in methods and in functions such as `json.Unmarshal(data, &list)`.

```go
package main

import "fmt"

func add(list *[]string, item string) {
	*list = append(*list, item)
}

func main() {
	list := []string{"rice"}
	add(&list, "milk")
	fmt.Println(list)
}
```

```text
[rice milk]
```

## Append first, then change: be careful
After `append` made a new array, changes no longer reach the caller. Whether it makes one depends on the capacity.

```go
package main

import "fmt"

func f(s []int) {
	s = append(s, 4)
	s[0] = 99
}

func main() {
	full := []int{1, 2, 3} // capacity 3, no room
	f(full)
	fmt.Println(full)

	room := make([]int, 3, 10) // room for 7 more
	f(room)
	fmt.Println(room)
}
```

```text
[1 2 3]
[99 0 0]
```

The same function gave two results. So decide: **either** change the elements in place, **or** return a new slice. Don't mix them.

## Don't want your slice changed?
Go has no "read only" slice. Let the function work on a clone:

```go
package main

import (
	"fmt"
	"slices"
)

func sorted(nums []int) []int {
	out := slices.Clone(nums)
	slices.Sort(out)
	return out
}

func main() {
	nums := []int{3, 1, 2}
	fmt.Println(sorted(nums), nums)
}
```

```text
[1 2 3] [3 1 2]
```

## Which form should I use?

| The function | Signature |
|---|---|
| Only reads | `func f(s []int)` |
| Changes elements in place | `func f(s []int)`, and say so in the comment |
| Adds or removes elements | `func f(s []int) []int` |
| Takes loose values: `f(1, 2, 3)` | `func f(s ...int)`, see [Variadic Functions](../04-functions-and-methods/02-variadic-functions.md) |

## Common mistakes
- Calling `add(list, "milk")` and ignoring the returned slice. The compiler does **not** warn for your own functions.
- Thinking slices are copied like arrays, and changing the caller's data by accident.
- Using `*[]int` everywhere "for speed". The window is small, so passing it is already cheap.

## Quick practice
1. `func f(s []int) { s[1] = 0 }`. Does the caller see the change?
2. `func g(s []int) { s = s[:1] }`. What is the caller's length afterwards?
3. What should a function that removes an element return?

<details><summary>Answers</summary>

1. Yes. The array is shared.
2. The same as before. Only the window in `g` changed.
3. The new slice, so the caller can write `s = remove(s, 2)`.

</details>

**One line to remember:** elements are shared, the length is not; return the slice after `append`.

---
← [Copying a Slice](06-copy-a-slice.md) | [Section overview](README.md) · [Quick view](notes.md) | [Comparing Slices of Bytes](08-compare-slices-of-bytes.md) →
