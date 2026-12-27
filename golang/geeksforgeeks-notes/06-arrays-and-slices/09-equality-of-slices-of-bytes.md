# Checking Equality of Slices of Bytes
**Source:** https://www.geeksforgeeks.org/go-language/how-to-check-equality-of-slices-of-bytes-in-golang/

> Notes are in my own words, with my own examples.

Two slices of bytes are **equal** when they have the same length and the same bytes in the same places. The answer is only `true` or `false`.

> **The rule:** use `bytes.Equal(a, b)`. The `==` sign does not work on slices.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	a := []byte("hello")
	b := []byte{'h', 'e', 'l', 'l', 'o'}
	c := []byte("Hello")

	fmt.Println(bytes.Equal(a, b))
	fmt.Println(bytes.Equal(a, c))
}
```

```text
true
false
```

Need to know which one comes **first**? That is order, not equality: [Comparing Slices of Bytes](08-compare-slices-of-bytes.md).

## Equal or not?

| a | b | Equal? | Why |
|---|---|---|---|
| `{1, 2}` | `{1, 2}` | Yes | Same bytes, even in different arrays |
| `{1, 2}` | `{2, 1}` | **No** | The order counts |
| `{1, 2}` | `{1, 2, 0}` | **No** | Different length |
| `"go"` | `"Go"` | **No** | `g` is 103, `G` is 71 |
| `nil` | `{}` | Yes | Both have no bytes |
| `len 2, cap 2` | `len 2, cap 10` | Yes | Capacity is ignored |

## Why not `==`?

```go error
package main

import "fmt"

func main() {
	a := []byte("hi")
	b := []byte("hi")
	fmt.Println(a == b)
}
```

```text
invalid operation: a == b (slice can only be compared to nil)
```

A slice is only a window onto an array, so Go would have to choose: compare the windows or the bytes? It refuses, and you say what you mean with a function. Only `a == nil` is allowed.

In JavaScript, `===` on two arrays does run, and gives `false` for two separate arrays. Go stops you earlier.

## Nil and empty

```go
package main

import (
	"bytes"
	"fmt"
	"reflect"
	"slices"
)

func main() {
	var none []byte   // nil: no array underneath
	empty := []byte{} // empty, but not nil

	fmt.Println(none == nil, empty == nil)
	fmt.Println(bytes.Equal(none, empty))
	fmt.Println(slices.Equal(none, empty))
	fmt.Println(reflect.DeepEqual(none, empty))
}
```

```text
true false
true
true
false
```

`reflect.DeepEqual` is the odd one: for it, nil and empty are **different**.

## Ways to check

| Way | Works on | nil = empty? | Use it? |
|---|---|---|---|
| `bytes.Equal(a, b)` | `[]byte` | Yes | **Yes**, for bytes |
| `slices.Equal(a, b)` | Any slice whose elements allow `==` | Yes | **Yes**, for `[]int`, `[]string` |
| `string(a) == string(b)` | `[]byte` | Yes | Correct, but `bytes.Equal` is clearer |
| `bytes.EqualFold(a, b)` | `[]byte` with text | Yes | When capital and small letters don't matter |
| `reflect.DeepEqual(a, b)` | Everything | **No** | Older way, slower. Mostly in old tests |

```go
package main

import (
	"bytes"
	"fmt"
	"slices"
)

func main() {
	fmt.Println(slices.Equal([]int{1, 2}, []int{1, 2}))
	fmt.Println(bytes.EqualFold([]byte("CAFÉ"), []byte("café")))
}
```

```text
true
true
```

## Equal bytes, not "looks equal"
Some letters can be stored in two ways. They look the same on the screen, but the bytes differ. `\u0301` is an accent that is placed on the letter before it.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	one := []byte("\u00e9")  // é as one character
	two := []byte("e\u0301") // e + accent

	fmt.Println(one, two)
	fmt.Println(bytes.Equal(one, two))
}
```

```text
[195 169] [101 204 129]
false
```

## When to use it
- Has this file changed? Compare old and new content.
- Does a file start with the right bytes? `bytes.HasPrefix(data, []byte("%PDF"))` checks only the start.
- In a test: is the output what I expected?

**One exception:** for secrets (password hashes, tokens, signatures) use `subtle.ConstantTimeCompare` from `crypto/subtle`. A normal check can stop at the first difference, and the time it takes can give an attacker a hint.

## Common mistakes
- `a == b`: does not compile, see above.
- Using `reflect.DeepEqual` and being surprised by nil against empty.
- Using `bytes.Compare(a, b) == 0`. Correct, but `bytes.Equal` is the clear way.
- `bytes.Equal` with a string: `cannot use "hi" (untyped string constant) as []byte value in argument to bytes.Equal`. Write `[]byte("hi")`.

## Quick practice
1. `bytes.Equal(nil, []byte{})`?
2. Which function checks two `[]string`?
3. Are `[]byte{1, 2}` and `[]byte{1, 2, 0}` equal?

<details><summary>Answers</summary>

1. `true`. Both are empty.
2. `slices.Equal`.
3. No. The lengths are different.

</details>

**One line to remember:** `bytes.Equal` for bytes, `slices.Equal` for other slices, and nil equals empty in both.

---
← [Comparing Slices of Bytes](08-compare-slices-of-bytes.md) | [Section overview](README.md) · [Quick view](notes.md) | [Sorting a Slice of Ints](10-sort-a-slice-of-ints.md) →
