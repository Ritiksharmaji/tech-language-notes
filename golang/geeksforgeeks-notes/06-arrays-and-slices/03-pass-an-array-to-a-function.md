# Passing an Array to a Function
**Source:** https://www.geeksforgeeks.org/go-language/how-to-pass-an-array-to-a-function-in-golang/

> Notes are in my own words, with my own examples.

When you give an array to a function, the function gets its **own copy** of the whole array.

> **The rule:** a function cannot change your array unless you pass a pointer (`&a`) or a slice (`a[:]`).

```go
package main

import "fmt"

func addBonus(marks [3]int) {
	marks[0] += 10
	fmt.Println("inside: ", marks)
}

func main() {
	marks := [3]int{50, 60, 70}
	addBonus(marks)
	fmt.Println("outside:", marks)
}
```

```text
inside:  [60 60 70]
outside: [50 60 70]
```

The bonus was added to the copy, and the copy is gone when the function ends.

## Three ways to pass it

| Parameter | Call | Changes the original? | Accepts other lengths? |
|---|---|---|---|
| `a [3]int` | `f(a)` | No, it is a copy | No |
| `a *[3]int` | `f(&a)` | **Yes** | No |
| `s []int` | `f(a[:])` | **Yes** | **Yes** |

### 1. By value: read only, or return a new one

```go
package main

import "fmt"

func total(marks [3]int) int {
	sum := 0
	for _, m := range marks {
		sum += m
	}
	return sum
}

func doubled(marks [3]int) [3]int {
	for i := range marks {
		marks[i] *= 2 // changes only the copy
	}
	return marks
}

func main() {
	marks := [3]int{50, 60, 70}
	fmt.Println(total(marks))
	fmt.Println(doubled(marks), marks)
}
```

```text
180
[100 120 140] [50 60 70]
```

### 2. With a pointer: change the original
A **pointer** is an address. `*[3]int` reads "pointer to an array of 3 ints".

```go
package main

import "fmt"

func reset(marks *[3]int) {
	for i := range marks {
		marks[i] = 0
	}
}

func main() {
	marks := [3]int{50, 60, 70}
	reset(&marks)
	fmt.Println(marks)
}
```

```text
[0 0 0]
```

More on this: [Pointer to an Array as a Function Argument](../08-pointers/05-pointer-to-an-array-argument.md).

### 3. As a slice: the usual choice
A slice parameter has no length in its type. One function then works for every size.

```go
package main

import "fmt"

func largest(nums []int) int {
	best := nums[0]
	for _, n := range nums {
		best = max(best, n)
	}
	return best
}

func main() {
	three := [3]int{5, 9, 2}
	five := [5]int{1, 2, 3, 4, 50}

	fmt.Println(largest(three[:]))
	fmt.Println(largest(five[:]))
}
```

```text
9
50
```

(`largest` needs at least one number. On an empty slice, `nums[0]` panics.)

## The length must match

```go error
package main

import "fmt"

func total(marks [3]int) int {
	return marks[0] + marks[1] + marks[2]
}

func main() {
	four := [4]int{1, 2, 3, 4}
	fmt.Println(total(four))
}
```

```text
cannot use four (variable of type [4]int) as [3]int value in argument to total
```

## Compared with JavaScript and Java
There, a function gets a reference to the same array, so `arr[0] = 1` inside is seen outside. In Go this happens only with a pointer or a slice.

## Which one should I choose?
- **Slice**: almost always.
- **Array by value**: small and fixed, such as an RGB colour `[3]uint8`, when the function must not change it.
- **Pointer**: the size is fixed, and the function must change it or it is too big to copy each time.

## Common mistakes
- Changing the parameter and expecting the caller to see it.
- Passing `a` where a slice is wanted: `cannot use a (variable of type [3]int) as []int value in argument to largest`. Write `a[:]`.
- Writing `[]int` and thinking it is an array. No number in the brackets means slice.

## Quick practice
1. `func f(a [2]int) { a[0] = 9 }`. After `f(x)`, did `x` change?
2. Which parameter type accepts arrays of length 3 and of length 100?
3. How do you call `func g(p *[2]int)` with the array `x`?

<details><summary>Answers</summary>

1. No. `f` changed its copy.
2. `[]int`, called with `x[:]`.
3. `g(&x)`.

</details>

**One line to remember:** an array is copied into the function; pass a slice when you want to share it.

---
← [Copying an Array](02-copy-an-array.md) | [Section overview](README.md) · [Quick view](notes.md) | [Slices](04-slices.md) →
