# Variadic Functions
**Source:** https://www.geeksforgeeks.org/go-language/variadic-functions-in-go/

> Notes are in my own words, with my own examples.

A **variadic function** is a function that accepts **any number** of values of one type.

> **The rule:** write `...` before the type of the **last** parameter. Inside the function it is a **slice**.

A **slice** is Go's list that can grow. It is close to a JavaScript array, but all items have the same type.

```go
package main

import "fmt"

func sum(nums ...int) int {
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func main() {
	fmt.Println(sum(2, 3))
	fmt.Println(sum(2, 3, 5, 10))
	fmt.Println(sum())
}
```
```text
5
20
0
```

You already use one: `fmt.Println` accepts as many values as you like.

## The ways to call it

| Call | Works? | What the function gets |
|---|---|---|
| `sum(1, 2, 3)` | Yes | A new slice with 3 items |
| `sum()` | Yes | `nil`, a slice with nothing in it. Its length is 0 |
| `sum(list...)` | Yes | Your own slice |
| `sum(list)` | **No** | A slice is not an `int` |
| `sum(1, list...)` | **No** | You cannot mix single values and a slice |

## Fixed parameters first
Normal parameters may come before the variadic one.

```go
package main

import "fmt"

func order(customer string, items ...string) {
	fmt.Println(customer, "ordered", len(items), "items:", items)
}

func main() {
	order("Kabir", "tea", "samosa")
	order("Isha")
}
```
```text
Kabir ordered 2 items: [tea samosa]
Isha ordered 0 items: []
```

`customer` is always needed. `items` may be empty.

## Passing a slice with `...`
Put `...` **after** the slice name. This is like spread in JavaScript, but the dots are on the other side.

| | JavaScript | Go |
|---|---|---|
| Collect in the function | `function f(...nums)` | `func f(nums ...int)` |
| Spread in the call | `f(...list)` | `f(list...)` |
| Is a new list made in the call? | Yes | **No**, the same data is used |

The last row can surprise you:

```go
package main

import "fmt"

func clearFirst(nums ...int) {
	nums[0] = 0
}

func main() {
	marks := []int{70, 80, 90}
	clearFirst(marks...)
	fmt.Println(marks)

	a, b := 70, 80
	clearFirst(a, b)
	fmt.Println(a, b)
}
```
```text
[0 80 90]
70 80
```

- `marks...` gives the function your slice, so your data changed.
- `a, b` are copied into a new slice, so `a` is safe.

More about this in [Function Arguments](05-function-arguments.md).

## Any number of any type
`any` means "a value of any type". So `...any` accepts mixed values.

```go
package main

import "fmt"

func show(values ...any) {
	for i, v := range values {
		fmt.Printf("%d: %v (%T)\n", i, v, v)
	}
}

func main() {
	show("Pune", 7, true)
}
```
```text
0: Pune (string)
1: 7 (int)
2: true (bool)
```

Use it only when you need mixed types. With `...int` the compiler can check more for you.

## When to use it
- The values are equal in meaning: numbers to add, names to print.
- The caller usually types them one by one.
- If callers always have a slice ready, a normal `[]int` parameter is simpler.

## Common mistakes
- **Forgetting the dots** when you pass a slice:

```go error
package main

func sum(nums ...int) {}

func main() {
	list := []int{1, 2}
	sum(list)
}
```
```text
cannot use list (variable of type []int) as int value in argument to sum
```

- Variadic parameter not at the end: `can only use ... with final parameter`.
- Reading `nums[0]` without checking `len(nums)`. With no values the program panics (stops with an error).
- Passing `[]string` to `...any` with dots. The types differ: `cannot use s (variable of type []string) as []any value`.

## Quick practice
1. What is the type of `nums` inside `func f(nums ...int)`?
2. Is `func f(names ...string, age int)` allowed?
3. `list` is `[]int{1, 2}`. How do you call `sum` with it?

<details><summary>Answers</summary>

1. `[]int`, a slice.
2. No. The variadic parameter must be last.
3. `sum(list...)`.

</details>

**One line to remember:** `...int` collects values into a slice, and `list...` hands a slice over.

---
← [Functions](01-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [Anonymous Functions](03-anonymous-functions.md) →
