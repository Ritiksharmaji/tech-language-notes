# Pointer to Pointer
**Source:** https://www.geeksforgeeks.org/go-language/go-pointer-to-pointer-double-pointer/

> Notes are in my own words, with my own examples.

A **pointer to a pointer** (double pointer) holds the address of another pointer.

> **The rule:** count the stars. `*pp` gives the first pointer, and `**pp` gives the final value.

```go
package main

import "fmt"

func main() {
	price := 100
	p := &price // *int
	pp := &p    // **int

	**pp = 120
	fmt.Println(price, *p, **pp)
	fmt.Printf("%T %T\n", p, pp)
}
```
```text
120 120 120
*int **int
```

```
   pp               p              price
┌────────┐      ┌────────┐       ┌───────┐
│ addr ──┼────► │ addr ──┼─────► │  120  │
└────────┘      └────────┘       └───────┘
  **int           *int              int
```

## What each expression means

| Expression | Type | You get |
|---|---|---|
| `pp` | `**int` | The address of `p` |
| `*pp` | `*int` | The address of `price` (same as `p`) |
| `**pp` | `int` | The value `120` |

Each `*` follows one arrow.

## What can you change through `pp`?

| Code | What changes | Picture |
|---|---|---|
| `**pp = 5` | The number in `price` | The last box gets a new value |
| `*pp = &other` | Where `p` points | The second arrow moves |
| `pp = &q` | Where `pp` points | The first arrow moves |

```go
package main

import "fmt"

func main() {
	price, offer := 100, 80
	p := &price
	pp := &p

	*pp = &offer // move p, do not touch the numbers

	fmt.Println(*p)
	fmt.Println(price, offer)
}
```
```text
80
100 80
```

`p` now points to `offer`. Both numbers are the same as before.

## The real use: a function that moves your pointer
A function gets a **copy** of what you pass. If you pass a pointer, it gets a copy of the pointer. It can change the value, but it cannot make **your** pointer point to a new place. For that it needs the address of your pointer.

```go
package main

import "fmt"

type Song struct{ Title string }

func change1(s *Song)  { s = &Song{"New"} }  // moves only the copy
func change2(s **Song) { *s = &Song{"New"} } // moves the caller's pointer

func main() {
	now := &Song{"Old"}

	change1(now)
	fmt.Println(now.Title)

	change2(&now)
	fmt.Println(now.Title)
}
```
```text
Old
New
```

In `change1` the new value is lost: nobody outside the function can see it.

## The usual Go way: return the new pointer
Most Go code avoids `**`. The function returns the new pointer and the caller stores it. You know this shape from `s = append(s, x)`.

```go
package main

import "fmt"

type Song struct{ Title string }

func next(s *Song) *Song {
	return &Song{Title: s.Title + " (part 2)"}
}

func main() {
	now := &Song{"Old"}
	now = next(now)
	fmt.Println(now.Title)
}
```
```text
Old (part 2)
```

See [Returning a Pointer from a Function](04-returning-a-pointer.md).

## Why / when to use it

| Situation | Use |
|---|---|
| Change the value | `*T` ([Passing Pointers to a Function](03-passing-pointers-to-a-function.md)) |
| Give the caller a new pointer | Return `*T` |
| A function must move the caller's pointer and cannot return it | `**T` |

You will see `**T` rarely: some linked list and tree code, and some libraries. Three stars are legal, but if you need them, change the design.

## Common mistakes
- One star too few: `*pp = 5` gives `cannot use 5 (untyped int constant) as *int value in assignment`.
- Writing `&&price`. It is a syntax error: `&price` is a temporary value with no address of its own. Save it in `p` first.
- Using a field on a `**Song`: `ps.Title undefined (type **Song has no field or method Title)`. Write `(*ps).Title`.
- Opening two levels when the middle one is `nil`. `**pp` then panics.

## Quick practice
With `a := 1; p := &a; pp := &p`:

1. Is `*pp == p` true?
2. What is the type of `&pp`?
3. After `b := 9; *pp = &b`, what are `a` and `*p`?

<details><summary>Answers</summary>

1. Yes. `*pp` opens `pp` and finds the address stored in `p`.
2. `***int`.
3. `a` is still `1`. `*p` is `9`, because `p` now points to `b`.

</details>

**One line to remember:** one star per arrow: `*pp` is the pointer, `**pp` is the value.

---
← [Pointers](01-pointers.md) | [Section overview](README.md) · [Quick view](notes.md) | [Passing Pointers to a Function](03-passing-pointers-to-a-function.md) →
