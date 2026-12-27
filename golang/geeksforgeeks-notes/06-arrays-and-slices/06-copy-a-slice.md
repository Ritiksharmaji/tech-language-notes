# Copying a Slice
**Source:** https://www.geeksforgeeks.org/go-language/how-to-copy-one-slice-into-another-slice-in-golang/

> Notes are in my own words, with my own examples.

Copying a slice means: put its values into a **new array**, so the two slices no longer affect each other.

> **The rule:** `b := a` copies only the window, not the values. Use `slices.Clone(a)` for a real copy.

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	a := []int{1, 2, 3}

	same := a                // same array underneath
	clone := slices.Clone(a) // new array
	a[0] = 100

	fmt.Println(same)
	fmt.Println(clone)
}
```

```text
[100 2 3]
[1 2 3]
```

```
a     ──►  [100 | 2 | 3]
same  ──►       (the same array)

clone ──►  [1 | 2 | 3]     its own array
```

`slices.Clone(a)` does the job of `[...a]` in JavaScript.

## Ways to copy

| Code | Real copy? | Note |
|---|---|---|
| `b := a` | **No** | Two windows, one array |
| `b := a[:]` | **No** | The same |
| `b := slices.Clone(a)` | Yes | Short and clear. Use this |
| `n := copy(b, a)` | Yes | `b` must already have places |
| `b := append([]int(nil), a...)` | Yes | Older way, before `slices.Clone` (Go 1.21) |

## The built-in `copy`
`copy(destination, source)`. **The destination comes first**, as in `destination = source`.

It copies as many elements as fit: the **smaller of the two lengths**. It returns that number and never grows the destination.

| Destination length | Source length | Copied |
|---|---|---|
| 3 | 3 | 3 |
| 2 | 3 | 2 |
| 5 | 3 | 3, and the last two stay as they were |
| 0 | 3 | **0** |

```go
package main

import "fmt"

func main() {
	src := []int{1, 2, 3}

	full := make([]int, len(src))
	fmt.Println(copy(full, src), full)

	short := make([]int, 2)
	fmt.Println(copy(short, src), short)

	long := []int{9, 9, 9, 9, 9}
	fmt.Println(copy(long, src), long)

	var empty []int
	fmt.Println(copy(empty, src), empty)
}
```

```text
3 [1 2 3]
2 [1 2]
3 [1 2 3 9 9]
0 []
```

The last line is the classic trap: `empty` has no places, so nothing is copied. There is no error either.

## Copy a part

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	week := []string{"Mon", "Tue", "Wed", "Thu", "Fri"}

	middle := slices.Clone(week[1:3])
	middle[0] = "Holiday"

	fmt.Println(middle)
	fmt.Println(week)
}
```

```text
[Holiday Wed]
[Mon Tue Wed Thu Fri]
```

## Copy inside one slice
Source and destination may overlap. `copy` handles that correctly. Here all values move one place to the left:

```go
package main

import "fmt"

func main() {
	s := []int{1, 2, 3, 4}
	copy(s, s[1:])
	fmt.Println(s)
	fmt.Println(s[:len(s)-1]) // drop the extra last one
}
```

```text
[2 3 4 4]
[2 3 4]
```

For removing elements, `slices.Delete` does this for you.

## The copy is shallow
For a slice of slices (or maps, or pointers), only the outer level is copied. Clone each inner slice yourself:

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	board := [][]int{{1, 2}, {3, 4}}

	shallow := slices.Clone(board)
	deep := make([][]int, len(board))
	for i, row := range board {
		deep[i] = slices.Clone(row)
	}

	board[0][0] = 99
	fmt.Println(shallow)
	fmt.Println(deep)
}
```

```text
[[99 2] [3 4]]
[[1 2] [3 4]]
```

## When do you need a copy?
- You want to sort or change a list, but the caller must keep the old order.
- You keep a small part of a very large slice. While your small window exists, the whole big array stays in memory. A clone lets it go.
- You will `append` to a part and must not write over the rest. See [Slices](04-slices.md).

If you only read, no copy is needed.

## Common mistakes
- Copying into a nil or empty slice. Make places first: `make([]int, len(src))`.
- Swapping the arguments. It is `copy(to, from)`.
- `make([]int, 0, len(src))` and then `copy`. The **length** is 0, so 0 are copied. Capacity doesn't count here.
- Thinking `b := a` is a copy because it is one for [arrays](02-copy-an-array.md).

## Quick practice
1. `b := make([]int, 1)`, then `copy(b, []int{7, 8})`. What is `b`?
2. After `b := a` on slices, you set `b[0] = 5`. Does `a` change?
3. Which package has `Clone` for slices?

<details><summary>Answers</summary>

1. `[7]`. Only one place was there.
2. Yes. Both look at the same array.
3. `slices`.

</details>

**One line to remember:** `=` shares, `slices.Clone` copies, `copy` fills places that already exist.

---
← [Slice Composite Literal](05-slice-composite-literal.md) | [Section overview](README.md) · [Quick view](notes.md) | [Passing a Slice to a Function](07-pass-a-slice-to-a-function.md) →
