# Function as a Field
**Source:** https://www.geeksforgeeks.org/go-language/function-as-a-field-in-golang-structure/

> Notes are in my own words, with my own examples.

A **function field** is a struct field that holds a function. So each value can bring its own behaviour.

> **The rule:** `Name func(inputs) result` in the struct, and `value.Name(inputs)` to call it.

```go
package main

import "fmt"

type Shop struct {
	Name     string
	Discount func(price int) int
}

func main() {
	s := Shop{
		Name:     "Corner Store",
		Discount: func(price int) int { return price - 20 },
	}
	fmt.Println(s.Name, s.Discount(200))
}
```
```text
Corner Store 180
```

This works because a function is a value in Go, see [Anonymous Functions](../04-functions-and-methods/03-anonymous-functions.md). It is like `{ discount: (p) => p - 20 }` in JavaScript.

## Field or method?
The call looks the same: `s.Discount(200)`. The meaning is different.

| | Function field | Method |
|---|---|---|
| Belongs to | One **value** | The **type** |
| Different for each value? | **Yes** | No |
| Can change while running? | **Yes** | No |
| Can be `nil`? | **Yes** | No |
| Knows its struct? | **No**, it has no receiver | Yes |
| Counts for interfaces? | No | Yes |

## Different behaviour for each value
You can also use a function that already has a name. Write it **without** `()`.

```go
package main

import "fmt"

type Rule func(price int) int // a name for the function type

type Shop struct {
	Name     string
	Discount Rule
}

func half(price int) int { return price / 2 }
func none(price int) int { return price }

func main() {
	shops := []Shop{
		{Name: "A", Discount: half},
		{Name: "B", Discount: none},
	}
	for _, s := range shops {
		fmt.Println(s.Name, s.Discount(300))
	}

	shops[1].Discount = half // changed later
	fmt.Println(shops[1].Name, shops[1].Discount(300))
}
```
```text
A 150
B 300
B 150
```

`type Rule func(price int) int` is optional. It makes long code easier to read.

## An empty field is nil
A field that you do not set is `nil`. Calling it panics:

```go error
package main

type Shop struct {
	Discount func(int) int
}

func main() {
	var s Shop
	s.Discount(100)
}
```
```text
panic: runtime error: invalid memory address or nil pointer dereference
```

Put the check in one method, and give a default there:

```go
package main

import "fmt"

type Shop struct {
	Discount func(int) int
}

func (s Shop) Price(p int) int {
	if s.Discount == nil {
		return p // default: no discount
	}
	return s.Discount(p)
}

func main() {
	fmt.Println(Shop{}.Price(100))
	fmt.Println(Shop{Discount: func(p int) int { return p - 5 }}.Price(100))
}
```
```text
100
95
```

## Using the other fields
The function has no `this`. Give it what it needs as an input.

```go
package main

import "fmt"

type Button struct {
	Label   string
	OnClick func(b Button)
}

func main() {
	b := Button{
		Label:   "Save",
		OnClick: func(b Button) { fmt.Println(b.Label, "was clicked") },
	}
	b.OnClick(b)
}
```
```text
Save was clicked
```

## When to use it
- **Callbacks:** what to do on a click, or at the end of a job.
- **Settings:** the user of your type may replace one step.
- **Tests:** put in a fake clock with `Now: func() time.Time { ... }`.

If all values behave the same way, write a method. If several functions always change together, an interface is better.

## Common mistakes
- Not checking for `nil` before the call.
- Calling the function when you want to store it. `Discount: half()` is wrong, `Discount: half` is right.
- Using a field name directly inside the function: `undefined: Label`. There is no `this`.
- Comparing such structs with `==`: `struct containing func(int) int cannot be compared`. See [Structure Equality](02-structure-equality.md).

## Quick practice
1. What is the value of a function field that nobody set?
2. Can two values of one struct type have different functions in the field?
3. Can the function in the field read the other fields by itself?

<details><summary>Answers</summary>

1. `nil`.
2. Yes. That is the reason to use it.
3. No. Pass the struct, or let a closure use the variable.

</details>

**One line to remember:** a method belongs to the type, a function field belongs to one value and may be `nil`.

---
← [Promoted Methods](06-promoted-methods.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
