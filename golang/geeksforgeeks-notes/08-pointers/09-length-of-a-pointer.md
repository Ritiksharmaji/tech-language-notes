# Length (len) Through a Pointer
**Source:** https://www.geeksforgeeks.org/go-language/how-to-find-the-length-of-the-pointer-in-golang/

> Notes are in my own words, with my own examples.

A pointer has no length of its own. `len(p)` means the number of items in the **array** that `p` points to.

> **The rule:** only a pointer to an **array** can go into `len` directly. For a slice, string or map pointer, open it first: `len(*p)`.

**Length** = how many items are there now.

```go
package main

import "fmt"

func main() {
	week := [7]string{"Mon", "Tue"}
	pw := &week
	fmt.Println(len(pw))

	tasks := []string{"read", "code", "sleep"}
	pt := &tasks
	fmt.Println(len(*pt))
}
```
```text
7
3
```

`len(pw)` is 7, not 2. An array always has all its items; the other five are empty strings.

## Which pointer works with `len`?

| `p` points to | `len(p)` | `len(*p)` gives |
|---|---|---|
| Array `*[7]string` | **Works** | The array size |
| Slice `*[]string` | Does not compile | Number of items |
| String `*string` | Does not compile | Number of **bytes** |
| Map `*map[string]int` | Does not compile | Number of keys |
| `*int` | Does not compile | Does not compile: a number has no length |

```go
package main

import "fmt"

func main() {
	word := "café"
	ages := map[string]int{"Asha": 21, "Ravi": 22}
	pw, pa := &word, &ages

	fmt.Println(len(*pw)) // é needs 2 bytes
	fmt.Println(len(*pa))
}
```
```text
5
2
```

The error when you forget the star:

```go error
package main

import "fmt"

func main() {
	tasks := []string{"read", "code"}
	pt := &tasks
	fmt.Println(len(pt))
}
```
```text
invalid argument: pt (variable of type *[]string) for built-in len
```

## Looping
`range` follows the same rule: an array pointer works directly, a slice pointer needs `*`.

```go
package main

import "fmt"

func main() {
	pa := &[3]int{5, 6, 7}
	for i := 0; i < len(pa); i++ {
		fmt.Print(pa[i], " ")
	}
	fmt.Println()

	ps := &[]int{8, 9}
	for _, n := range *ps {
		fmt.Print(n, " ")
	}
	fmt.Println()
}
```
```text
5 6 7 
8 9
```

| Action | Array pointer `pa` | Slice pointer `ps` |
|---|---|---|
| Length | `len(pa)` | `len(*ps)` |
| Item | `pa[0]` | `(*ps)[0]` |
| Loop | `range pa` | `range *ps` |
| Part | `pa[0:2]` | `(*ps)[0:2]` |

## A `nil` array pointer: `len` works, reading does not
The length is in the type `*[3]int`, so Go does not need to open the pointer. Even a loop with only the index works. Reading an item panics.

```go
package main

import "fmt"

func main() {
	var pa *[3]int // nil
	fmt.Println(len(pa))
	for i := range pa {
		fmt.Print(i, " ")
	}
	fmt.Println()
}
```
```text
3
0 1 2
```

```go error
package main

import "fmt"

func main() {
	var pa *[3]int
	for i, v := range pa { // v must be read from memory
		fmt.Println(i, v)
	}
}
```
```text
panic: runtime error: invalid memory address or nil pointer dereference
```

So `len(pa) > 0` does **not** prove that the pointer is safe. Check `pa != nil`.

For a `nil` **slice** pointer, `len(*ps)` panics at once. But an empty or `nil` **slice** is fine: `len` gives `0`.

## `len` or `cap`?
For arrays both are the same number. For a slice, `len` is "items now" and `cap` is "items that fit". The other half of this topic is in [Capacity (cap) Through a Pointer](08-capacity-of-a-pointer.md).

## When do you need this?
- A function takes a `*[N]T` and loops over it.
- A function takes a `*[]T` because it adds or removes items, and it checks `len(*s) == 0` first.

If a function only reads, take a plain slice. Then `len(s)` works with no stars.

## Common mistakes
- `len(ps)` on a slice pointer. Write `len(*ps)`.
- `*ps[0]`: Go reads it as `*(ps[0])` and says `cannot index ps (variable of type *[]int)`. Write `(*ps)[0]`.
- Using `len(pa) > 0` as a `nil` check for an array pointer.
- Expecting letters from `len(*pw)` of a string. It counts bytes.

## Quick practice
1. `p := &[4]bool{}`. What is `len(p)`?
2. `s := []int{}; p := &s`. What is `len(*p)`?
3. `var p *[9]int`. What do `len(p)` and `p[0]` do?

<details><summary>Answers</summary>

1. `4`.
2. `0`.
3. `len(p)` gives `9`. `p[0]` panics, because `p` is `nil`.

</details>

**One line to remember:** `len(p)` only for array pointers; everything else needs `len(*p)`.

---
← [Capacity (cap) Through a Pointer](08-capacity-of-a-pointer.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
