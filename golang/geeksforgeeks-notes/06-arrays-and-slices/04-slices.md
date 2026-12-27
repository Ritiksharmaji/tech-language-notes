# Slices
**Source:** https://www.geeksforgeeks.org/go-language/slices-in-golang/

> Notes are in my own words, with my own examples.

A **slice** is a list that can grow. It does not hold the values itself: it is a small **window** onto an array.

> **The rule:** a slice = where it starts + its length + its capacity. The values live in the array underneath.

```go
package main

import "fmt"

func main() {
	fruits := []string{"apple", "mango"}
	fruits = append(fruits, "banana") // add at the end

	fmt.Println(fruits, len(fruits))
	fmt.Println(fruits[0], fruits[2])
}
```

```text
[apple mango banana] 3
apple banana
```

`[]string` with **empty brackets** is a slice. `[2]string` with a number is an [array](01-arrays.md).

## Length and capacity

| Word | Meaning | How to get it |
|---|---|---|
| **Length** | How many elements you can use now | `len(s)` |
| **Capacity** | How many places exist from the start of the slice to the end of the array underneath | `cap(s)` |

```go
package main

import "fmt"

func main() {
	nums := [6]int{10, 20, 30, 40, 50, 60}
	s := nums[1:4] // from index 1, up to but not including 4

	fmt.Println(s, len(s), cap(s))
}
```

```text
[20 30 40] 3 5
```

```
index      0    1    2    3    4    5
        +----+----+----+----+----+----+
nums    | 10 | 20 | 30 | 40 | 50 | 60 |
        +----+----+----+----+----+----+
               ^              
               s starts here
               |-- len = 3 --|
               |------- cap = 5 -------|
```

## Cutting: `s[low:high]`
`low` is included, `high` is not. The length is `high - low`.

| Code on `[10 20 30 40]` | Result |
|---|---|
| `s[1:3]` | `[20 30]` |
| `s[:2]` | `[10 20]` |
| `s[2:]` | `[30 40]` |
| `s[:]` | everything |

This looks like `slice(1, 3)` in JavaScript, but there you get a copy. In Go you get a **window onto the same values**. Negative numbers like `s[-1]` don't work; the last element is `s[len(s)-1]`.

## The array underneath is shared

```go
package main

import "fmt"

func main() {
	all := []int{10, 20, 30, 40}
	firstTwo := all[:2]
	firstTwo[0] = 99

	fmt.Println(firstTwo)
	fmt.Println(all) // changed too
}
```

```text
[99 20]
[99 20 30 40]
```

## What `append` does
There are two cases:

| Is there a free place (`len < cap`)? | What `append` does |
|---|---|
| Yes | Writes into the **same** array |
| No | Makes a **bigger array**, copies the values, then adds the new one |

```go
package main

import "fmt"

func main() {
	s := make([]int, 0, 1) // length 0, capacity 1
	old := cap(s)

	for i := range 1000 {
		s = append(s, i)
		if cap(s) != old {
			fmt.Println("length", len(s), "capacity", old, "->", cap(s))
			old = cap(s)
		}
	}
}
```

```text
length 2 capacity 1 -> 2
length 3 capacity 2 -> 4
length 5 capacity 4 -> 8
length 9 capacity 8 -> 16
length 17 capacity 16 -> 32
length 33 capacity 32 -> 64
length 65 capacity 64 -> 128
length 129 capacity 128 -> 256
length 257 capacity 256 -> 512
length 513 capacity 512 -> 848
length 849 capacity 848 -> 1280
```

```
[1|2]            full: len 2, cap 2
append 3  ->     new array, old values copied
[1|2|3| ]        len 3, cap 4   (one free place)
append 4  ->     no new array needed
[1|2|3|4]        len 4, cap 4
```

Small slices double. Later the steps get smaller than double. These numbers are from Go 1.27. **The steps may change between Go versions**, and they also depend on the element type, so never build on exact numbers.

Growing costs a copy each time. If you know the size, ask for it at the start: `make([]int, 0, 1000)`.

## The surprise: `append` can overwrite

```go
package main

import "fmt"

func main() {
	all := []int{1, 2, 3, 4}

	part := all[:2]          // len 2, cap 4: there is room
	part = append(part, 100) // writes over the 3
	fmt.Println(all)

	safe := all[:2:2]        // len 2, cap 2: no room
	safe = append(safe, 555) // goes to a new array
	fmt.Println(all, safe)
}
```

```text
[1 2 100 4]
[1 2 100 4] [1 2 555]
```

The third number in `all[:2:2]` sets where the capacity ends. Or make a real copy with [`slices.Clone`](06-copy-a-slice.md).

## Ways to make a slice

| Code | Length | Is it nil? | Use it when |
|---|---|---|---|
| `var s []int` | 0 | **Yes** | You will append |
| `s := []int{}` | 0 | No | You need "empty", for example `[]` in JSON |
| `s := []int{1, 2}` | 2 | No | You know the values |
| `s := make([]int, 3)` | 3, all zero | No | You will fill `s[0]`, `s[1]`, ... |
| `s := make([]int, 0, 3)` | 0, room for 3 | No | You will append about 3 |

**nil** means "no array underneath yet". `len`, `range` and `append` all work on a nil slice.

## Everyday operations

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	s := []int{5, 1, 4}

	s = append(s, 2, 3)           // add several
	s = append(s, []int{8, 9}...) // add another slice
	fmt.Println(s)

	s = slices.Delete(s, 1, 3) // remove index 1 and 2
	fmt.Println(s, slices.Contains(s, 8), slices.Index(s, 8))

	s = slices.Insert(s, 0, 7) // put 7 at the front
	fmt.Println(s)
}
```

```text
[5 1 4 2 3 8 9]
[5 2 3 8 9] true 3
[7 5 2 3 8 9]
```

## When to use a slice
Use it for nearly every list. Choose an array only when the size is fixed by nature.

## Common mistakes
- Forgetting the result: `append(s, 4)` alone gives `append(s, 4) (value of type []int) is not used`. Write `s = append(s, 4)`.
- `make([]int, 3)` and then `append`. You get three zeros first. Use `make([]int, 0, 3)`.
- `a == b` on slices: `invalid operation: a == b (slice can only be compared to nil)`. Use `slices.Equal(a, b)`.
- Writing to `s[0]` of an empty slice. It panics: `index out of range [0] with length 0`.
- Forgetting that `part := all[:2]` still shares memory with `all`.

## Quick practice
1. `s := []int{1, 2, 3, 4, 5}`. What are `len` and `cap` of `s[2:4]`?
2. When does `append` make a new array?
3. What does `append(make([]int, 2), 5)` give?

<details><summary>Answers</summary>

1. Length 2 (`3` and `4`), capacity 3 (from index 2 to the end).
2. When there is no free place: the new length would be more than the capacity.
3. `[0 0 5]`.

</details>

**One line to remember:** a slice is a window; two slices can look at the same array.

---
← [Passing an Array to a Function](03-pass-an-array-to-a-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [Slice Composite Literal](05-slice-composite-literal.md) →
