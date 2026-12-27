# Pointers
**Source:** https://www.geeksforgeeks.org/go-language/pointers-in-golang/

> Notes are in my own words, with my own examples.

A **pointer** is a variable that holds the **address** of another variable, not its value.

> **The rule:** `&x` gives the address of `x`, and `*p` goes to that address and gives the value there.

```go
package main

import "fmt"

func main() {
	marks := 70
	p := &marks // p holds the address of marks

	fmt.Println(*p) // read marks through p
	*p = 85         // change marks through p
	fmt.Println(marks)
}
```
```text
70
85
```

We never wrote `marks = 85`, but `marks` changed. `p` and `marks` lead to the same box in memory.

```
   p                    marks
┌──────────┐          ┌──────┐
│ address ─┼────────► │  85  │
└──────────┘          └──────┘
```

## The two signs

| Code | Read it as | In the program above |
|---|---|---|
| `&marks` | "address of marks" | something like `0x6426e476c050` |
| `*p` | "the value p points to" | `85` |
| `*int` (in a type) | "pointer to an int" | the type of `p` |

`*` has two jobs. Before a **type** it builds a pointer type. Before a **pointer variable** it opens the box. Opening the box is called **dereferencing**.

```go varies
package main

import "fmt"

func main() {
	city := "Pune"
	var p *string = &city

	fmt.Println(p)
	fmt.Println(*p)
	fmt.Printf("%T\n", p)
}
```
```text
0x6426e476c050
Pune
*string
```

The address is different on each run. You will almost never print it in real code.

## Compared with JavaScript and Java

| | JavaScript / Java | Go |
|---|---|---|
| Numbers | Copied | Copied |
| Objects / structs | You pass a reference, always | **Copied**, unless you use a pointer |
| Can you point to one number? | No | Yes, `&marks` |
| "Nothing" | `null` | `nil` |

So in Go **you choose**: a copy or a pointer.

## Three ways to make a pointer

| Way | Example | What you get |
|---|---|---|
| Address of a variable | `p := &marks` | Points to `marks` |
| `new` with a type | `new(int)` | Points to a new `0` |
| `new` with a value (Go 1.26 and later) | `new(25)` | Points to a new `25` |

`&25` is not allowed, because a plain number has no box. Before Go 1.26 people wrote `n := 25; p := &n`.

```go
package main

import "fmt"

func main() {
	a := new(int)
	b := new(25)
	c := new("Asha")

	*a = 7
	fmt.Println(*a, *b, *c)
	fmt.Printf("%T %T %T\n", a, b, c)
}
```
```text
7 25 Asha
*int *int *string
```

## A pointer with no address: `nil`
A pointer that you declare and do not fill is `nil`. It points to nothing. Opening it stops the program.

```go error
package main

import "fmt"

func main() {
	var p *int
	fmt.Println(p == nil)
	fmt.Println(*p)
}
```
```text
true
panic: runtime error: invalid memory address or nil pointer dereference
```

If a pointer may be `nil`, check first: `if p != nil { ... }`.

## When to use a pointer

| Situation | Pointer? | Why |
|---|---|---|
| A function must change the caller's variable | Yes | A copy would change only the copy |
| A big struct is passed many times | Often | Copies one address, not all fields |
| A value may be missing | Yes | `nil` means "not given" |
| A small number, string or bool to read | No | A copy is simple and safe |
| A slice or map to read or edit items | No | They already lead to shared data |

## Common mistakes
- Using a `nil` pointer: `invalid memory address or nil pointer dereference`.
- Writing `p = 85` in place of `*p = 85`. `p` holds an address, not a number.
- Mixing types. `var f *float64 = &x` with an int `x` gives `cannot use &x (value of type *int) as *float64 value in variable declaration`.
- Moving a pointer with `p++`, as in C. Go says `invalid operation: p++ (non-numeric type *int)`. Go has no pointer arithmetic.

## Quick practice
1. `x := 5; p := &x; *p = *p + 1`. What is `x`?
2. What is the zero value of a `*string`?
3. What does `*new(int)` give?

<details><summary>Answers</summary>

1. `6`. `*p` is the same box as `x`.
2. `nil`.
3. `0`. `new(int)` makes a new zero int and gives its address.

</details>

**One line to remember:** `&` gets the address, `*` opens it.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Pointer to Pointer](02-pointer-to-pointer.md) →
