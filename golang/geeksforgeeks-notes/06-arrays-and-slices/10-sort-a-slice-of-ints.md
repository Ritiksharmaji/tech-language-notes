# Sorting a Slice of Ints
**Source:** https://www.geeksforgeeks.org/go-language/how-to-sort-a-slice-of-ints-in-golang/

> Notes are in my own words, with my own examples.

Sorting puts the numbers in order. For a slice of ints, one call is enough: `slices.Sort`.

> **The rule:** `slices.Sort(s)` sorts from small to large and changes `s` itself. It returns nothing.

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	marks := []int{70, 9, 100, 35}
	slices.Sort(marks)
	fmt.Println(marks)
}
```

```text
[9 35 70 100]
```

JavaScript's `[70, 9, 100, 35].sort()` compares numbers as text and gives `100, 35, 70, 9`. Go compares them as numbers.

## Which function?

| You want | Code |
|---|---|
| Small to large | `slices.Sort(s)` |
| Large to small | `slices.SortFunc(s, func(a, b int) int { return cmp.Compare(b, a) })` |
| Your own order | `slices.SortFunc(s, yourFunc)` |
| Keep the original | `slices.Sorted(slices.Values(s))` |
| Is it already sorted? | `slices.IsSorted(s)` |
| Only the smallest or largest | `slices.Min(s)`, `slices.Max(s)` |

## Large to small
`slices.SortFunc` takes a function with two values. The function answers with a number:

| Returned | Meaning |
|---|---|
| Negative | `a` goes first |
| 0 | No difference |
| Positive | `b` goes first |

`cmp.Compare(a, b)` gives exactly that: -1, 0 or 1. **Swap a and b** to turn the order around.

```go
package main

import (
	"cmp"
	"fmt"
	"slices"
)

func main() {
	marks := []int{70, 9, 100, 35}

	slices.SortFunc(marks, func(a, b int) int {
		return cmp.Compare(b, a) // swapped
	})
	fmt.Println(marks)
}
```

```text
[100 70 35 9]
```

Sorting first and then calling `slices.Reverse(marks)` gives the same result for ints.

## Your own order
Even numbers first, and inside each group from small to large:

```go
package main

import (
	"cmp"
	"fmt"
	"slices"
)

func main() {
	nums := []int{5, 2, 9, 4, 1, 8}

	slices.SortFunc(nums, func(a, b int) int {
		if c := cmp.Compare(a%2, b%2); c != 0 {
			return c // 0 (even) before 1 (odd)
		}
		return cmp.Compare(a, b)
	})
	fmt.Println(nums)
}
```

```text
[2 4 8 1 5 9]
```

(`a%2` is 0 for even numbers and 1 for odd ones. This works for numbers from 0 up; negative odd numbers give -1.)

## Keep the original order too
`slices.Sort` changes your slice. If you still need the old order, make a new sorted slice:

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	marks := []int{70, 9, 100}

	sorted := slices.Sorted(slices.Values(marks))
	fmt.Println(sorted, marks)
}
```

```text
[9 70 100] [70 9 100]
```

`slices.Values(marks)` hands out the values one by one, and `slices.Sorted` collects them in order. `slices.Clone` followed by `slices.Sort` does the same.

## Why sort? Fast search
In a sorted slice, `slices.BinarySearch` finds a value by halving the list again and again. It returns the index and whether the value was found. If not found, the index says where it would belong.

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	s := []int{10, 20, 30, 40}
	fmt.Println(slices.BinarySearch(s, 30))
	fmt.Println(slices.BinarySearch(s, 25))
}
```

```text
2 true
2 false
```

## Older code
Before Go 1.21 people used the `sort` package. You will still meet it:

| Older | Now |
|---|---|
| `sort.Ints(s)` | `slices.Sort(s)` |
| `sort.Sort(sort.Reverse(sort.IntSlice(s)))` | `slices.SortFunc` with b and a swapped |
| `sort.Slice(s, func(i, j int) bool { return s[i] < s[j] })` | `slices.SortFunc` |

Note the difference: `sort.Slice` gives you two **indexes** and wants a boolean. `slices.SortFunc` gives you two **values** and wants a number.

## Common mistakes
- `s = slices.Sort(s)`. It returns nothing: `slices.Sort(s) (no value) used as value`.
- Passing an array: write `slices.Sort(a[:])`, not `slices.Sort(a)`.
- Returning `a - b` in `SortFunc`. Very large and very small numbers can overflow and give a wrong sign. `cmp.Compare` is safe.
- `slices.BinarySearch` on a slice that is not sorted. No error, but a wrong answer.
- `slices.Max` on an empty slice. It panics.

## Quick practice
1. What does `slices.Sort` return?
2. How do you sort from large to small?
3. `slices.BinarySearch([]int{1, 3, 5}, 4)` gives?

<details><summary>Answers</summary>

1. Nothing. It changes the slice.
2. `slices.SortFunc` with `cmp.Compare(b, a)`.
3. `2 false`. 4 would go to index 2.

</details>

**One line to remember:** `slices.Sort(s)` sorts in place; swap `a` and `b` in `SortFunc` for the other direction.

---
← [Checking Equality of Slices of Bytes](09-equality-of-slices-of-bytes.md) | [Section overview](README.md) · [Quick view](notes.md) | [Trimming a Slice of Bytes](11-trim-a-slice-of-bytes.md) →
