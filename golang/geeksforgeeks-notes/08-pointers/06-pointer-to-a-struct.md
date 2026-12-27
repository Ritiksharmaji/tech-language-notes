# Pointer to a Struct
**Source:** https://www.geeksforgeeks.org/go-language/pointer-to-a-struct-in-golang/

> Notes are in my own words, with my own examples.

A **pointer to a struct** holds the address of a struct, so you can read and change its fields from another place.

> **The rule:** write `p.Name`, not `(*p).Name`. Go opens a struct pointer for you when you use a field.

```go
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func main() {
	acc := Account{Owner: "Neha", Balance: 100}
	p := &acc

	p.Balance += 50 // short form
	(*p).Balance++  // long form, same thing
	fmt.Println(acc.Balance)
}
```
```text
151
```

```
    p                  acc
┌─────────┐        ┌─────────────────┐
│ address ┼──────► │ Owner   "Neha"  │
└─────────┘        │ Balance  151    │
                   └─────────────────┘
```

## Ways to create one

| Way | Fields | Used for |
|---|---|---|
| `&Account{Owner: "Neha"}` | You set them, the rest are zero | **Most common** |
| `p := &acc` | Points to an existing struct | Sharing it |
| `new(Account)` | All zero | Same as `&Account{}` |
| `var p *Account` | **No struct at all**, `p` is `nil` | "Not there yet" |

## Copy or same struct?
This is the place where JavaScript and Java readers make mistakes. In those languages `b = a` gives two names for one object. In Go it depends on the type.

```go
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func main() {
	a := Account{"Neha", 100}
	b := a  // copy: a second struct
	c := &a // pointer: the same struct

	b.Balance = 1
	c.Balance = 500
	fmt.Println(a.Balance, b.Balance)
}
```
```text
500 1
```

| Code | Structs in memory | Like JS `b = a`? |
|---|---|---|
| `b := a` (struct) | 2 | No |
| `c := &a` | 1 | Yes |
| `d := c` (pointer) | 1 | Yes |

## Methods that change the struct
A method that changes fields needs a **pointer receiver** (`*Account`). The receiver is the value before the method name, like `this`.

```go
package main

import "fmt"

type Account struct{ Balance int }

func (a Account) AddCopy(n int) { a.Balance += n } // works on a copy
func (a *Account) Add(n int)    { a.Balance += n } // works on the original

func main() {
	acc := Account{Balance: 100}
	acc.AddCopy(50)
	fmt.Println(acc.Balance)

	acc.Add(50) // Go writes (&acc).Add(50) for you
	fmt.Println(acc.Balance)
}
```
```text
100
150
```

More in [Methods](../04-functions-and-methods/10-methods.md).

## Structs that point to structs
A struct cannot contain itself, because its size would have no end. It can hold a **pointer** to its own type. Lists and trees are built this way, and `nil` marks the end.

```go
package main

import "fmt"

type Stop struct {
	Name string
	Next *Stop
}

func main() {
	last := &Stop{Name: "Airport"}
	first := &Stop{Name: "Station", Next: last}

	for s := first; s != nil; s = s.Next {
		fmt.Println(s.Name)
	}
}
```
```text
Station
Airport
```

## Printing
`fmt.Println(p)` with a struct pointer prints `&{Neha 151}`. The `&` shows that it is a pointer. Pointers **inside** a struct are printed as addresses.

## When to use it
- Methods or functions must change the struct.
- Many parts of the program must see the **same** struct.
- The struct is big, or it holds a `sync.Mutex` (a mutex must not be copied).
- It is a list or tree node.

## Common mistakes
- A field on a `nil` pointer: `invalid memory address or nil pointer dereference`.
- `*p.Balance = 5`: `invalid operation: cannot indirect p.Balance (variable of type int)`. The dot runs before the star. Write `p.Balance = 5`.
- `type Stop struct { Next Stop }`: `invalid recursive type: Stop refers to itself`. Use `*Stop`.
- Thinking `b := a` shares the struct. It copies.

## Quick practice
1. `p := &Account{Balance: 10}; q := p; q.Balance = 0`. What is `p.Balance`?
2. What is the difference between `new(Account)` and `var p *Account`?
3. Which is the short form of `(*p).Owner`?

<details><summary>Answers</summary>

1. `0`. `p` and `q` point to the same struct.
2. The first points to a real struct with zero fields. The second is `nil`.
3. `p.Owner`.

</details>

**One line to remember:** `&T{...}` makes one shared struct, and `p.Field` opens it for you.

---
← [Pointer to an Array as a Function Argument](05-pointer-to-an-array-argument.md) | [Section overview](README.md) · [Quick view](notes.md) | [Comparing Pointers](07-comparing-pointers.md) →
