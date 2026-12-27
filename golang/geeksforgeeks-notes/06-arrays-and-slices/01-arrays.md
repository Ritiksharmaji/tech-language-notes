# Arrays
**Source:** https://www.geeksforgeeks.org/go-language/arrays-in-go/

> Notes are in my own words, with my own examples.

An **array** is a row of values of **one type**, with a **fixed number** of places.

> **The rule:** the length is part of the type, so an array can never grow or shrink.

```go
package main

import "fmt"

func main() {
	var marks [3]int // three places, all 0
	marks[0] = 80
	marks[2] = 95

	fmt.Println(marks)
	fmt.Println(marks[2], len(marks))
}
```

```text
[80 0 95]
95 3
```

`marks` in memory. The values sit side by side, and counting starts at 0:

```
index     0     1     2
        +-----+-----+-----+
marks   | 80  |  0  | 95  |
        +-----+-----+-----+
```

## Array in Go vs array in JavaScript

| | Go array | JavaScript array |
|---|---|---|
| Length | Fixed for ever | Grows with `push` |
| Types inside | One type only | Can be mixed |
| Empty places | Zero value (`0`, `""`, `false`) | `undefined` |
| `b = a` | Copies **all** values | Both names share one array |
| `a == b` | Compares the values | Compares the reference |

The thing in Go that feels like a JavaScript array is a [slice](04-slices.md), not an array.

## Ways to make an array

| Code | Result | Use it when |
|---|---|---|
| `var a [3]int` | `[0 0 0]` | You fill it later |
| `[3]int{7, 8, 9}` | `[7 8 9]` | You know all the values |
| `[3]int{7}` | `[7 0 0]` | The rest should be zero |
| `[...]int{7, 8}` | `[7 8]`, length 2 | Let Go count for you |
| `[5]int{1: 10, 4: 40}` | `[0 10 0 0 40]` | You want to set places by index |

```go
package main

import "fmt"

func main() {
	a := [...]string{"tea", "coffee"}
	b := [5]int{1: 10, 4: 40}

	fmt.Printf("%T %v\n", a, a)
	fmt.Printf("%T %v\n", b, b)
}
```

```text
[2]string [tea coffee]
[5]int [0 10 0 0 40]
```

`%T` prints the type. Look at it: the length is **inside** the type.

## Going through an array

```go
package main

import "fmt"

func main() {
	days := [3]string{"Mon", "Tue", "Wed"}

	for i, day := range days {
		fmt.Println(i, day)
	}
}
```

```text
0 Mon
1 Tue
2 Wed
```

Need only the values? Write `for _, day := range days`.

## Array inside an array
`[2][3]int` means: 2 rows, and each row has 3 numbers.

```go
package main

import "fmt"

func main() {
	seats := [2][3]int{
		{1, 0, 1},
		{0, 0, 1},
	}
	seats[1][0] = 1 // row 1, seat 0

	fmt.Println(seats)
	fmt.Println(len(seats), len(seats[0]))
}
```

```text
[[1 0 1] [1 0 1]]
2 3
```

## Comparing arrays
`==` works when both have the **same type** (same length, same element type) and the elements themselves can be compared.

```go
package main

import "fmt"

func main() {
	a := [2]int{1, 2}
	b := [2]int{1, 2}
	c := [2]int{2, 1}

	fmt.Println(a == b, a == c)
}
```

```text
true false
```

## A different length is a different type

```go error
package main

import "fmt"

func main() {
	three := [3]int{1, 2, 3}
	var four [4]int = three
	fmt.Println(four)
}
```

```text
cannot use three (variable of type [3]int) as [4]int value in variable declaration
```

## When to use an array

| Situation | Array? | Why |
|---|---|---|
| 7 days, RGB colour, 8 x 8 chess board | Yes | The size never changes |
| A key of a map, such as `[2]int{x, y}` | Yes | Arrays can be compared, slices cannot |
| Users from a database | **No**, use a slice | You don't know how many |
| Most function parameters | **No**, use a slice | `[3]int` would accept only length 3 |

## Common mistakes
- Using a variable as the length: `[n]int`. The length must be a **constant**. Use `make([]int, n)`, which gives a slice.
- Going past the end with a fixed index, such as `a[5]` on `[3]int`. The compiler stops you: `invalid argument: index 5 out of bounds [0:3]`.
- Going past the end with a variable index. That compiles, then stops the program: `panic: runtime error: index out of range [5] with length 3`.
- Mixing up `[...]int{1, 2}` (array) and `[]int{1, 2}` (slice).

## Quick practice
1. What is the length of `[...]int{9: 1}`?
2. Can you compare a `[2]int` with a `[3]int`?
3. What does `var names [2]string` contain?

<details><summary>Answers</summary>

1. 10. Index 9 is the last place, so there are 10 places.
2. No. They are two different types, so it does not compile.
3. Two empty strings.

</details>

**One line to remember:** an array has a fixed length, and that length is part of its type.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Copying an Array](02-copy-an-array.md) →
