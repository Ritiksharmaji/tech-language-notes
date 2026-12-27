# Pointers — quick view
> Source topics: GeeksforGeeks Go tutorial, section 8. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Pointers](01-pointers.md) | `&x` gets the address, `*p` opens it |
| 02 | [Pointer to Pointer](02-pointer-to-pointer.md) | One star per arrow: `*pp`, `**pp` |
| 03 | [Passing Pointers](03-passing-pointers-to-a-function.md) | Send `&x` so the function can change `x` |
| 04 | [Returning a Pointer](04-returning-a-pointer.md) | `return &local` is safe in Go |
| 05 | [Pointer to an Array](05-pointer-to-an-array-argument.md) | Edits the real array, but only one size |
| 06 | [Pointer to a Struct](06-pointer-to-a-struct.md) | `p.Name` works without a star |
| 07 | [Comparing Pointers](07-comparing-pointers.md) | `p == q` is "same box" |
| 08 | [Capacity](08-capacity-of-a-pointer.md) | `cap(p)` for arrays, `cap(*p)` for slices |
| 09 | [Length](09-length-of-a-pointer.md) | `len(p)` for arrays, `len(*p)` for the rest |

## The picture

```
p := &x          *p = 9

p [ address ] ──────► x [ 9 ]
```

```go
package main

import "fmt"

func main() {
	x := 5
	p := &x
	pp := &p
	*p = 6
	**pp = 7
	fmt.Println(x, *p == x, *pp == p)
}
```
```text
7 true true
```

## Ways to get a pointer

| Code | Points to |
|---|---|
| `&x` | The variable `x` |
| `&User{Name: "Asha"}` | A new struct |
| `new(int)` | A new `0` |
| `new(25)` (Go 1.26 and later) | A new `25` |
| `var p *int` | Nothing: `nil` |

## Does Go open the pointer for you?

| Pointer to | Works without `*` | You must write `*` |
|---|---|---|
| Struct | `p.Name`, `p.Method()` | `*p` to copy the whole struct |
| Array | `p[0]`, `p[1:3]`, `len(p)`, `cap(p)`, `range p` | `*p` to copy the whole array |
| Slice | Nothing | `(*p)[0]`, `len(*p)`, `cap(*p)`, `range *p` |
| Map | Nothing | `(*p)["a"]`, `len(*p)` |
| int, string, bool | Nothing | `*p` |

## Will the caller see the change?

| Argument | Change | Caller sees it? |
|---|---|---|
| `int`, `string`, array, struct | anything | No |
| Slice | an item / `append` | Yes / No |
| Map | a key | Yes |
| Pointer | `*p = ...` | Yes |
| Pointer | `p = &other` | No |

## `nil` pointers

| Code | Result |
|---|---|
| `p == nil` | `true` |
| `*p`, `p.Name`, `p[0]` | Panic: `invalid memory address or nil pointer dereference` |
| `len(p)`, `cap(p)` with `p` a `*[5]int` | `5`, no panic |
| `len(*p)` with `p` a `*[]int` | Panic |

## Compare

| | `p == q` | `*p == *q` |
|---|---|---|
| Question | Same variable? | Same value? |
| Two equal copies | `false` | `true` |
| JavaScript feeling | `a === b` for objects | Compare each field |

## Mistakes to avoid
- Opening a `nil` pointer.
- `p = 5` in place of `*p = 5`.
- `*p.Name` and `*p[0]`: the dot and `[ ]` run before the star.
- Thinking `b := a` shares a struct. It copies.
- `*map` or `*[]T` only to edit items. The plain type is enough.
- `return &item` of a range variable. Use `&list[i]`.

## Practice
1. What does `&` do, and what does `*` do?
2. Zero value of `*int`?
3. `x := 1; p := &x; *p++`. What is `x`?
4. Why does `func f(n int) { n = 9 }` not change the caller?
5. Is `return &local` a bug in Go?
6. `p := &Account{}`. Is `p.Owner` allowed?
7. `new(5) == new(5)`?
8. `p` is a `*[]int`. How do you get the first item?
9. `var p *[4]int`. What is `len(p)`?
10. When is a `**T` useful?

<details><summary>Answers</summary>

1. `&` gives the address of a variable. `*` goes to the address and gives the value.
2. `nil`.
3. `2`. `*p++` means `(*p)++`.
4. `n` is a copy.
5. No. The value stays alive while someone points to it.
6. Yes. Go opens struct pointers for fields.
7. `false`. Two boxes.
8. `(*p)[0]`.
9. `4`. The size is in the type.
10. When a function must make the caller's pointer point to a new place. Returning the new pointer is more common.

</details>
