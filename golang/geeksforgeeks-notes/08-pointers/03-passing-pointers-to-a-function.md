# Passing Pointers to a Function
**Source:** https://www.geeksforgeeks.org/go-language/passing-pointers-to-a-function-in-go/

> Notes are in my own words, with my own examples.

Passing a pointer means: **you give the function the address, so it can change your variable.**

> **The rule:** Go always copies arguments. Pass `x` and the function works on a copy. Pass `&x` and it can reach the original.

```go
package main

import "fmt"

func addBonusCopy(salary int) { salary += 500 }

func addBonus(salary *int) { *salary += 500 }

func main() {
	pay := 3000

	addBonusCopy(pay)
	fmt.Println(pay)

	addBonus(&pay)
	fmt.Println(pay)
}
```
```text
3000
3500
```

```
addBonusCopy(pay)            addBonus(&pay)

pay [3000]                   pay [3500] ◄──┐
salary [3500]  thrown away   salary [addr]─┘
```

## The three places to write

| Place | Write | Meaning |
|---|---|---|
| Parameter | `func addBonus(salary *int)` | "I want an address" |
| Body | `*salary += 500` | "Change the value at that address" |
| Call | `addBonus(&pay)` | "Here is the address" |

The `&` at the call is a useful sign for the reader: this call may change `pay`.

## Even the pointer is copied
The function gets a copy of the **address**. Both copies lead to the same box, so `*salary = ...` works. But `salary = &other` only changes the function's own copy. More on this in [Pointer to Pointer](02-pointer-to-pointer.md).

## Which types need a pointer?

| You pass | Function changes | Caller sees it? | Why |
|---|---|---|---|
| `int`, `string`, `bool` | the value | No | It is a copy |
| Array | an item | No | The whole array is copied |
| Struct | a field | No | All fields are copied |
| Slice | an existing item | **Yes** | The copy leads to the same items |
| Slice | its length with `append` | No | The length is in the copy |
| Map | a key | **Yes** | The copy leads to the same map |
| Pointer to any of these | anything, with `*` | **Yes** | You reach the original |

```go
package main

import "fmt"

func edit(nums []int, stock map[string]int) {
	nums[0] = 99
	nums = append(nums, 4) // only the local slice gets longer
	stock["pen"] = 10
	fmt.Println("inside: ", nums)
}

func main() {
	nums := []int{1, 2, 3}
	stock := map[string]int{"pen": 1}

	edit(nums, stock)
	fmt.Println("outside:", nums, stock)
}
```
```text
inside:  [99 2 3 4]
outside: [99 2 3] map[pen:10]
```

To let a function add items, return the new slice: `nums = add(nums, 4)`. A `*[]int` also works, but returning is more common.

## An optional value
A pointer parameter can be `nil`. This is a simple way to say "not given". JavaScript would use `undefined` here.

```go
package main

import "fmt"

func bill(total int, discount *int) int {
	if discount == nil {
		return total
	}
	return total - *discount
}

func main() {
	fmt.Println(bill(500, nil))
	fmt.Println(bill(500, new(50))) // new(50) needs Go 1.26 or later
}
```
```text
500
450
```

## Why / when to use it
- The function must **change** the caller's value.
- The struct is **big**, and copying it many times costs time.
- The value may be **missing** (`nil`).

If none of these is true, pass the value. It is easier to read, and nobody can change your data by surprise.

## Common mistakes
- Forgetting `&` at the call: `cannot use pay (variable of type int) as *int value in argument to addBonus`.
- Forgetting `*` in the body: `salary += 500` gives `invalid operation: salary += 500 (mismatched types *int and untyped int)`.
- Not checking for `nil` when callers may pass it.
- Using `*map` or `*[]T` only to edit items. The plain map or slice is enough.

## Quick practice
1. A function gets a `[3]int` and sets item 0. Does the caller see it?
2. Same, but with a `[]int`?
3. Write a function `swap` that swaps two ints of the caller.

<details><summary>Answers</summary>

1. No. An array is copied.
2. Yes. The slice copy leads to the same items.
3. `func swap(a, b *int) { *a, *b = *b, *a }`, called as `swap(&x, &y)`.

</details>

**One line to remember:** send `&x` when the function must change `x`.

---
← [Pointer to Pointer](02-pointer-to-pointer.md) | [Section overview](README.md) · [Quick view](notes.md) | [Returning a Pointer from a Function](04-returning-a-pointer.md) →
