# Copying an Array
**Source:** https://www.geeksforgeeks.org/go-language/how-to-copy-an-array-into-another-array-in-golang/

> Notes are in my own words, with my own examples.

To copy an array you only need `=`. Go copies every value into the new array.

> **The rule:** `b := a` on an array gives a second, separate array.

```go
package main

import "fmt"

func main() {
	a := [3]int{1, 2, 3}
	b := a // full copy
	b[0] = 100

	fmt.Println(a)
	fmt.Println(b)
}
```

```text
[1 2 3]
[100 2 3]
```

Changing `b` did not touch `a`.

```
a  [  1 | 2 | 3 ]
b  [100 | 2 | 3 ]     two separate rows in memory
```

In JavaScript, `const b = a` gives a second name for the **same** array, and you write `[...a]` for a copy. In Go, `=` is already the copy.

## Copy or shared?

| Code | Separate copy? | Why |
|---|---|---|
| `b := a` | Yes | Assigning an array copies its values |
| `var b [3]int; b = a` | Yes | The same thing in two steps |
| `p := &a` | **No** | `p` is a pointer: it holds the address of `a` |
| `s := a[:]` | **No** | `s` is a slice that looks at `a` |
| `copy(b[:], a[:])` | Yes | Copies the elements one by one |

## Sharing on purpose: a pointer
`&a` means "the address of a". Through it you change the original.

```go
package main

import "fmt"

func main() {
	a := [3]int{1, 2, 3}
	p := &a
	p[0] = 100 // short for (*p)[0]

	fmt.Println(a)
}
```

```text
[100 2 3]
```

## Sharing by accident: a slice of the array

```go
package main

import "fmt"

func main() {
	a := [3]int{1, 2, 3}
	s := a[:] // looks at the same memory
	s[1] = 200

	fmt.Println(a)
}
```

```text
[1 200 3]
```

## Copy only a part, or into another size
`b = a` needs the same type, so the same length. For other sizes use the built-in `copy`. It works on **slices**, so write `[:]` after each array. It returns how many elements it copied.

```go
package main

import "fmt"

func main() {
	small := [3]int{1, 2, 3}
	var big [5]int

	n := copy(big[:], small[:])
	fmt.Println(n, big)

	copy(big[3:], small[:2]) // start at place 3
	fmt.Println(big)
}
```

```text
3 [1 2 3 0 0]
[1 2 3 1 2]
```

More about `copy`: [Copying a Slice](06-copy-a-slice.md).

## The copy is shallow
**Shallow** means: only the values in the array itself are copied. If a value is a slice, map or pointer, both arrays still reach the same data behind it.

```go
package main

import "fmt"

func main() {
	a := [2][]int{{1, 2}, {3, 4}} // array of slices
	b := a
	b[0][0] = 99

	fmt.Println(a)

	c := [2][2]int{{1, 2}, {3, 4}} // array of arrays
	d := c
	d[0][0] = 99
	fmt.Println(c)
}
```

```text
[[99 2] [3 4]]
[[1 2] [3 4]]
```

| Inside the array | After `b := a`, is it separate? |
|---|---|
| Numbers, strings, booleans | Yes |
| Arrays | Yes, they are copied too |
| Slices, maps, pointers | **No**, the data behind them is shared |

## When to use which
- **`b := a`**: you want to keep the old state, for example a game board before a move.
- **Pointer**: the array is large, or you want to change the original.
- **`copy`**: the sizes differ, or you need only a part.

## Common mistakes
- Expecting `b := a` to share, as in JavaScript.
- Copying between different lengths with `=`: `cannot use small (variable of type [3]int) as [5]int value in assignment`.
- Calling `copy(b, a)` on arrays without `[:]`. It does not compile, because `copy` wants slices.
- Thinking `a[:]` is a copy. It is a window onto `a`.

## Quick practice
1. `a := [2]int{1, 2}; b := a; a[0] = 9`. What is `b`?
2. What does `copy` return for a source of 5 and a destination of 2 elements?
3. An array holds two maps. Is `b := a` enough to make the maps separate?

<details><summary>Answers</summary>

1. `[1 2]`. The copy was made before the change.
2. 2. It stops at the shorter one.
3. No. Both arrays point to the same maps.

</details>

**One line to remember:** for arrays, `=` copies; `&a` and `a[:]` share.

---
← [Arrays](01-arrays.md) | [Section overview](README.md) · [Quick view](notes.md) | [Passing an Array to a Function](03-pass-an-array-to-a-function.md) →
