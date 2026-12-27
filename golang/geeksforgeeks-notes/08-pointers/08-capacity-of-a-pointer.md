# Capacity (cap) Through a Pointer
**Source:** https://www.geeksforgeeks.org/go-language/how-to-find-the-capacity-of-the-pointer-in-golang/

> Notes are in my own words, with my own examples.

A pointer has no capacity of its own. `cap(p)` means the capacity of the **array** that `p` points to.

> **The rule:** `cap(p)` works for a pointer to an **array**. For a pointer to a **slice** write `cap(*p)`.

**Capacity** = how many items fit before Go needs new memory. For an array it is the same as the length. For a slice it can be bigger.

```go
package main

import "fmt"

func main() {
	arr := [5]int{1, 2, 3}
	pa := &arr
	fmt.Println(cap(pa))

	list := make([]int, 2, 8)
	ps := &list
	fmt.Println(cap(*ps))
}
```
```text
5
8
```

## Which pointer works with `cap`?

| `p` points to | `cap(p)` | `cap(*p)` | Why |
|---|---|---|---|
| Array `*[5]int` | **5** | 5 | Go opens array pointers here |
| Slice `*[]int` | Does not compile | **Works** | You must open it yourself |
| Map, string, int | Does not compile | Does not compile | These have no `cap` at all |

The error for a slice pointer:

```go error
package main

import "fmt"

func main() {
	list := make([]int, 2, 8)
	ps := &list
	fmt.Println(cap(ps))
}
```
```text
invalid argument: ps (variable of type *[]int) for built-in cap
```

## Two pictures

```
pa ──► [ 1 | 2 | 3 | 0 | 0 ]          the size 5 is in the type *[5]int

ps ──► list { address, len 2, cap 8 }  the capacity is a number inside the slice
                  │
                  └──► [ 0 | 0 | _ | _ | _ | _ | _ | _ ]
```

- For an array, the answer is in the **type**. Go knows it while compiling.
- For a slice, the answer is a **value** in the slice. It can change, so Go must read the slice.

## Watching capacity through a slice pointer
A function with a `*[]string` can grow the caller's slice. `cap(*s)` shows when Go took new memory.

```go
package main

import "fmt"

func add(s *[]string, name string) {
	before := cap(*s)
	*s = append(*s, name)
	fmt.Println(name, "len", len(*s), "new memory:", cap(*s) != before)
}

func main() {
	guests := make([]string, 0, 2)
	add(&guests, "Asha")
	add(&guests, "Ravi")
	add(&guests, "Neha") // does not fit in 2
}
```
```text
Asha len 1 new memory: false
Ravi len 2 new memory: false
Neha len 3 new memory: true
```

How much bigger the new capacity is depends on the Go version, so do not count on an exact number.

## A slice made from an array pointer
`pa[1:3]` is allowed for an array pointer. The new slice has its own capacity: from its start to the end of the array.

```go
package main

import "fmt"

func main() {
	pa := &[5]int{10, 20, 30, 40, 50}
	part := pa[1:3]
	fmt.Println(part, len(part), cap(part))
	fmt.Println(cap(pa))
}
```
```text
[20 30] 2 4
5
```

## What if the pointer is `nil`?

| Pointer | Result |
|---|---|
| `var pa *[5]int`, `cap(pa)` | `5`. The number is in the type, nothing is opened |
| `var ps *[]int`, `cap(*ps)` | **Panic**: `invalid memory address or nil pointer dereference` |

```go
package main

import "fmt"

func main() {
	var pa *[5]int
	fmt.Println(pa == nil, cap(pa))
}
```
```text
true 5
```

## When do you need this?
Rarely. `cap` through a pointer appears in code that manages buffers, or in a function that takes a `*[]T` and wants to know if there is room. For an array pointer, `len(p)` and `cap(p)` are always equal, so most people write `len`. See [Length (len) Through a Pointer](09-length-of-a-pointer.md).

## Common mistakes
- `cap(ps)` on a slice pointer: `invalid argument: ps (variable of type *[]int) for built-in cap`.
- Expecting the size of the pointer in bytes. `cap` counts items, never bytes.
- Using `cap` on a map: `invalid argument: m (variable of type map[string]int) for built-in cap`.
- Thinking a `nil` array pointer gives `0`. It gives the size from the type.

## Quick practice
1. `p := &[7]string{}`. What is `cap(p)`?
2. `s := make([]int, 3, 10); p := &s`. How do you get `10` from `p`?
3. Why can Go answer `cap(pa)` for a `nil` `*[5]int`?

<details><summary>Answers</summary>

1. `7`.
2. `cap(*p)`.
3. The size is a part of the type, so Go does not open the pointer.

</details>

**One line to remember:** array pointer: `cap(p)`; slice pointer: `cap(*p)`.

---
← [Comparing Pointers](07-comparing-pointers.md) | [Section overview](README.md) · [Quick view](notes.md) | [Length (len) Through a Pointer](09-length-of-a-pointer.md) →
