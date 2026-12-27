# Methods
**Source:** https://www.geeksforgeeks.org/go-language/methods-in-golang/

> Notes are in my own words, with my own examples.

A **method** is a function that belongs to a type. You call it with a dot: `account.Show()`.

> **The rule:** `func (a Account) Show()`. The part before the name is the **receiver**: the value that the method works on.

```go
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func (a Account) Show() {
	fmt.Println(a.Owner, "has", a.Balance)
}

func main() {
	acc := Account{Owner: "Dev", Balance: 200}
	acc.Show()
}
```
```text
Dev has 200
```

A **struct** is a group of fields, see [Structures](../05-structures/01-structures.md).

| | JavaScript / Java | Go |
|---|---|---|
| Where is the method? | Inside the class | Outside the type, in the same package |
| Name of the object | `this` | Any name you choose, usually one letter |
| Is the object copied? | No | **You decide:** value or pointer |

## Value receiver or pointer receiver
This is the most important part of the page.

- `(a Account)` is a **value receiver**. The method gets a **copy**.
- `(a *Account)` is a **pointer receiver**. The method gets the **address**, so it can change the original.

```go
package main

import "fmt"

type Account struct {
	Balance int
}

func (a Account) AddCopy(n int) { a.Balance += n }
func (a *Account) Add(n int)    { a.Balance += n }

func main() {
	acc := Account{Balance: 200}

	acc.AddCopy(50)
	fmt.Println(acc.Balance)

	acc.Add(50)
	fmt.Println(acc.Balance)
}
```
```text
200
250
```

`AddCopy` changed a copy, and the copy was thrown away. It is the same rule as in [Function Arguments](05-function-arguments.md): Go always copies.

## Which one to choose?

| Question | Receiver |
|---|---|
| Must the method change the value? | **Pointer** |
| Is the struct big? | **Pointer**, to avoid copying |
| Does it hold a `sync.Mutex` (a lock)? | **Pointer**, a lock must not be copied |
| Small, and only read? | Value |
| Does another method of this type use a pointer? | **Pointer** for all, so the type is easy to use |

Not sure? Use a pointer.

## Go adds `&` and `*` for you

| You have | Method wants | You write | Go does |
|---|---|---|---|
| Value `acc` | Pointer | `acc.Add(5)` | `(&acc).Add(5)` |
| Pointer `p` | Value | `p.Show()` | `(*p).Show()` |

This works only if the value has an address, so a **variable** is fine. A map entry is not:

```go error
package main

type Account struct{ Balance int }

func (a *Account) Add(n int) { a.Balance += n }

func main() {
	bank := map[string]Account{"dev": {Balance: 200}}
	bank["dev"].Add(50)
}
```
```text
cannot call pointer method Add on Account
```

Fix: store pointers, `map[string]*Account`.

## Interfaces are stricter
An **interface** is a list of methods. Here Go does not add `&` for you.

```go error
package main

import "fmt"

type Account struct{ Balance int }

func (a *Account) String() string { return fmt.Sprint("Rs ", a.Balance) }

func main() {
	var s fmt.Stringer = Account{Balance: 200}
	fmt.Println(s)
}
```
```text
Account does not implement fmt.Stringer (method String has pointer receiver)
```

Fix: write `&Account{Balance: 200}`.

## Methods on other types
A method can belong to any type that you define in your package, not only to structs.

```go
package main

import "fmt"

type Celsius float64

func (c Celsius) Fahrenheit() float64 {
	return float64(c)*9/5 + 32
}

func main() {
	today := Celsius(30)
	fmt.Println(today.Fahrenheit())
}
```
```text
86
```

In Go 1.27 or later a method can also have its own type parameters (a **generic method**). In older versions only functions and types could.

## Why use methods
- Data and its actions stay together: `acc.Add(50)`.
- The same method name can be used by many types, see [Methods with the Same Name](11-methods-with-same-name.md).
- Interfaces need methods.

## Common mistakes
- A value receiver in a method that should change something. There is no error. The change is just lost.
- A method on a built-in type: `cannot define new methods on non-local type int`. Define your own type first.
- A field and a method with one name: `field and method with the same name Balance`.
- Calling a method on a nil pointer. The call works, but reading a field inside it panics: `invalid memory address or nil pointer dereference`.

## Quick practice
1. What is the receiver in `func (c *Cart) Add(item string)`?
2. `func (c Cart) Clear() { c.Total = 0 }`. Does `cart.Clear()` change `cart`?
3. `Add` has a pointer receiver. Must you write `(&acc).Add(5)`?

<details><summary>Answers</summary>

1. `c`, a pointer to a `Cart`.
2. No. It changes a copy.
3. No. For a variable, `acc.Add(5)` is enough.

</details>

**One line to remember:** value receiver = works on a copy, pointer receiver = works on the original.

---
← [defer](09-defer.md) | [Section overview](README.md) · [Quick view](notes.md) | [Methods with the Same Name](11-methods-with-same-name.md) →
