# Comparing Slices of Bytes
**Source:** https://www.geeksforgeeks.org/go-language/how-to-compare-two-slices-of-bytes-in-golang/

> Notes are in my own words, with my own examples.

Comparing here means asking about **order**: which slice of bytes comes first? `bytes.Compare` answers with a number.

> **The rule:** `bytes.Compare(a, b)` gives **-1** if `a` comes first, **0** if they are the same, **1** if `a` comes after.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	a := []byte("apple")
	b := []byte("banana")

	fmt.Println(bytes.Compare(a, b))
	fmt.Println(bytes.Compare(b, a))
	fmt.Println(bytes.Compare(a, a))
}
```

```text
-1
1
0
```

A **byte** is a number from 0 to 255. `[]byte` is raw data: file content, a network message, or text as bytes.

Only want to know "same or not"? That is the next page: [Checking Equality of Slices of Bytes](09-equality-of-slices-of-bytes.md).

## How it decides
It works like a dictionary:

1. Go from left to right, one byte at a time.
2. At the **first difference**, the smaller byte comes first. The rest does not matter.
3. No difference, but one slice ends earlier? The **shorter** one comes first.

| a | b | Result | Why |
|---|---|---|---|
| `"cat"` | `"car"` | 1 | `t` (116) is bigger than `r` (114) |
| `"car"` | `"cart"` | -1 | Same start, `a` is shorter |
| `"b"` | `"aaaa"` | 1 | The first byte decides, not the length |
| `"Zoo"` | `"apple"` | -1 | Capital letters have smaller numbers |
| `"10"` | `"9"` | -1 | `1` (49) is smaller than `9` (57). It is text, not a number |
| `""` | `"a"` | -1 | Empty comes first |
| `nil` | `""` | 0 | nil counts as empty |

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	pairs := [][2]string{
		{"cat", "car"},
		{"car", "cart"},
		{"b", "aaaa"},
		{"Zoo", "apple"},
		{"10", "9"},
		{"", "a"},
	}
	for _, p := range pairs {
		fmt.Printf("%q %q %d\n", p[0], p[1], bytes.Compare([]byte(p[0]), []byte(p[1])))
	}
	fmt.Println(bytes.Compare(nil, []byte{}))
}
```

```text
"cat" "car" 1
"car" "cart" -1
"b" "aaaa" 1
"Zoo" "apple" -1
"10" "9" -1
"" "a" -1
0
```

## Reading the result
Compare the answer with 0. The sign points the same way as the question:

| Question | Code |
|---|---|
| Is a before b? | `bytes.Compare(a, b) < 0` |
| Is a after b? | `bytes.Compare(a, b) > 0` |
| Is a before b, or the same? | `bytes.Compare(a, b) <= 0` |

This is the same idea as `localeCompare` in JavaScript and `compareTo` in Java.

## Its main use: sorting
`slices.SortFunc` needs a function that returns negative, zero or positive. `bytes.Compare` already has that shape, so pass it without `()`.

```go
package main

import (
	"bytes"
	"fmt"
	"slices"
)

func main() {
	keys := [][]byte{[]byte("user:9"), []byte("order:2"), []byte("user:1")}

	slices.SortFunc(keys, bytes.Compare)
	fmt.Printf("%s\n", keys)

	i, found := slices.BinarySearchFunc(keys, []byte("user:1"), bytes.Compare)
	fmt.Println(i, found)
}
```

```text
[order:2 user:1 user:9]
1 true
```

**Binary search** finds a value in a sorted list fast, by cutting the list in half again and again.

## `slices.Compare`: for other types too
It follows the same three steps for any elements that have an order, such as `int`.

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	v1 := []int{1, 9, 0}
	v2 := []int{1, 10, 0}
	fmt.Println(slices.Compare(v1, v2)) // 9 is less than 10
}
```

```text
-1
```

That is handy for version numbers like 1.9.0 and 1.10.0. For `[]byte`, use `bytes.Compare`.

## When to use which

| You want | Use |
|---|---|
| Order of two `[]byte` | `bytes.Compare` |
| Same or not | `bytes.Equal` |
| Order of `[]int`, `[]string` | `slices.Compare` |
| Order of two strings | `<` and `>` on the strings |

Bytes order is not the alphabet order of a language. `Z` comes before `a`, and `é` comes after `z`.

## Common mistakes
- `if bytes.Compare(a, b) { ... }`. The answer is a number, not a boolean: `non-boolean condition in if statement`.
- `a < b` on slices: `invalid operation: a < b (operator < not defined on slice)`.
- Comparing numbers written as text. `"10"` comes before `"9"`.
- Writing `bytes.Compare(a, b) == 0` for equality. It works, but `bytes.Equal` says what you mean.

## Quick practice
1. `bytes.Compare([]byte("go"), []byte("gopher"))`?
2. `bytes.Compare([]byte{2}, []byte{1, 255})`?
3. How do you check that `a` comes after `b`?

<details><summary>Answers</summary>

1. -1. Same start, and `go` is shorter.
2. 1. The first bytes are 2 and 1, and that decides.
3. `bytes.Compare(a, b) > 0`.

</details>

**One line to remember:** `bytes.Compare` tells the order: -1 before, 0 same, 1 after.

---
← [Passing a Slice to a Function](07-pass-a-slice-to-a-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [Checking Equality of Slices of Bytes](09-equality-of-slices-of-bytes.md) →
