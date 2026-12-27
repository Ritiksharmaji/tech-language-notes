# Pointer to an Array as a Function Argument
**Source:** https://www.geeksforgeeks.org/go-language/golang-pointer-to-an-array-as-function-argument/

> Notes are in my own words, with my own examples.

A function can take the address of an array, so that it changes the **real array** and not a copy.

> **The rule:** an array argument is copied completely. With `*[3]int` only the address is copied, and the function edits the original.

```go
package main

import "fmt"

func resetCopy(a [3]int) { a[0] = 0 }

func reset(a *[3]int) { a[0] = 0 }

func main() {
	marks := [3]int{70, 80, 90}

	resetCopy(marks)
	fmt.Println(marks)

	reset(&marks)
	fmt.Println(marks)
}
```
```text
[70 80 90]
[0 80 90]
```

```
  a (pointer)          marks
┌──────────┐        ┌────┬────┬────┐
│ address ─┼──────► │  0 │ 80 │ 90 │
└──────────┘        └────┴────┴────┘
```

## You do not need to write `(*a)[0]`
Go opens a pointer to an array for you in these places:

| You write | Go reads it as | Works? |
|---|---|---|
| `a[0]` | `(*a)[0]` | Yes |
| `a[0:2]` | `(*a)[0:2]` | Yes, gives a slice |
| `len(a)`, `cap(a)` | length of the array | Yes |
| `for i, v := range a` | loop over the array | Yes |
| `*a[0]` | `*(a[0])` | **No**: `[0]` runs before `*` |

```go
package main

import "fmt"

func double(a *[4]int) {
	for i := range a {
		a[i] *= 2
	}
}

func main() {
	nums := [4]int{1, 2, 3, 4}
	double(&nums)
	fmt.Println(nums)
}
```
```text
[2 4 6 8]
```

## The size is a part of the type
`*[3]int` and `*[4]int` are different types. A function for one does not take the other.

```go error
package main

import "fmt"

func reset(a *[3]int) { a[0] = 0 }

func main() {
	four := [4]int{1, 2, 3, 4}
	reset(&four)
	fmt.Println(four)
}
```
```text
cannot use &four (value of type *[4]int) as *[3]int value in argument to reset
```

This is the weak side of this way: the function works for one size only.

## The usual Go way: a slice
A slice (`[]int`) already leads to shared items, and it works for every length. `nums[:]` makes a slice of the whole array.

```go
package main

import "fmt"

func double(s []int) {
	for i := range s {
		s[i] *= 2
	}
}

func main() {
	three := [3]int{1, 2, 3}
	five := [5]int{1, 2, 3, 4, 5}

	double(three[:])
	double(five[:2]) // only the first two items
	fmt.Println(three)
	fmt.Println(five)
}
```
```text
[2 4 6]
[2 4 3 4 5]
```

## Which one should I use?

| Parameter | Changes the original? | Any length? | Use it when |
|---|---|---|---|
| `[3]int` | No, a full copy | No | Small array, and you want safety |
| `*[3]int` | Yes | No | The size is fixed by the meaning, for example a `*[9][9]int` board |
| `[]int` | Yes | **Yes** | Almost always |

For the by-value and slice ways in more detail, see [Passing an Array to a Function](../06-arrays-and-slices/03-pass-an-array-to-a-function.md).

## Common mistakes
- Writing `*a[0] = 5`: `invalid operation: cannot indirect a[0] (variable of type int)`. Write `a[0] = 5` or `(*a)[0] = 5`.
- Passing the array without `&`: `cannot use marks (variable of type [3]int) as *[3]int value in argument to reset`.
- Expecting the same shortcuts for a pointer to a **slice**. There you must write `(*p)[0]`.
- Passing `nil`: `a[0]` then panics.

## Quick practice
1. Why does `resetCopy` not change `marks`?
2. How do you pass the whole array `m` to a `[]int` parameter?
3. Does `for i := range a` work when `a` is a `*[3]int`?

<details><summary>Answers</summary>

1. It gets a copy of all three items and changes the copy.
2. `f(m[:])`.
3. Yes. Go opens the array pointer for `range`.

</details>

**One line to remember:** `*[3]int` edits the real array but only of size 3; a slice edits any size.

---
← [Returning a Pointer from a Function](04-returning-a-pointer.md) | [Section overview](README.md) · [Quick view](notes.md) | [Pointer to a Struct](06-pointer-to-a-struct.md) →
