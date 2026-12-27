# Promoted Fields
**Source:** https://www.geeksforgeeks.org/go-language/promoted-fields-in-golang-structure/

> Notes are in my own words, with my own examples.

A **promoted field** is a field of an inner struct that you can use as if it belonged to the outer struct.

> **The rule:** embed a struct **without a field name**, and its fields move up: `car.Power` in place of `car.Engine.Power`.

```go
package main

import "fmt"

type Engine struct {
	Power int
	Fuel  string
}

type Car struct {
	Model  string
	Engine // no field name: embedded
}

func main() {
	c := Car{Model: "Swift", Engine: Engine{Power: 80, Fuel: "petrol"}}
	fmt.Println(c.Power)        // promoted
	fmt.Println(c.Engine.Power) // the long way, the same field
	c.Fuel = "CNG"
	fmt.Println(c.Engine.Fuel)
}
```
```text
80
80
CNG
```

**Embedding** is the Go word for a field without a name. There is only **one** `Power`. You have two ways to reach it.

## Is the field promoted?

| In `Car` | `c.Power` works? | Why |
|---|---|---|
| `Engine` | **Yes** | Embedded |
| `*Engine` | **Yes** | Embedded pointer. It must not be `nil` |
| `Engine Engine` | **No** | It has a field name, so it is a [nested struct](03-nested-structure.md) |
| `E Engine` | **No** | The same |

## Making a value

Use the type name as the field name: `Engine: Engine{...}`. This works in every Go version.

**New in Go 1.27:** you can write the promoted field directly.

```go
package main

import "fmt"

type Engine struct {
	Power int
	Fuel  string
}

type Car struct {
	Model string
	Engine
}

func main() {
	c := Car{Model: "Swift", Power: 80, Fuel: "petrol"}
	fmt.Printf("%+v\n", c)
}
```
```text
{Model:Swift Engine:{Power:80 Fuel:petrol}}
```

Three limits:

| Case | Result |
|---|---|
| `go.mod` says `go 1.26` or lower | `use of promoted field Engine.Power in struct literal of type Car requires go1.27 or later` |
| Both forms together: `Car{Engine: Engine{}, Power: 80}` | `cannot specify promoted field Power and enclosing embedded field Engine` |
| Embedded pointer `*Engine` | `invalid implicit pointer indirection to reach Power` |

Older books and tutorials say that this is never possible. For them it was true.

## Same name twice: who wins?
**The outer field wins.** The inner one is hidden, but still there.

```go
package main

import "fmt"

type Engine struct{ ID string }

type Car struct {
	ID string
	Engine
}

func main() {
	c := Car{ID: "car-1", Engine: Engine{ID: "eng-9"}}
	fmt.Println(c.ID)
	fmt.Println(c.Engine.ID)
}
```
```text
car-1
eng-9
```

If **two embedded** structs have the same name at the same level, nobody wins:

```go error
package main

import "fmt"

type Engine struct{ ID string }
type Radio struct{ ID string }

type Car struct {
	Engine
	Radio
}

func main() {
	var c Car
	fmt.Println(c.ID)
}
```
```text
ambiguous selector c.ID
```

"Ambiguous" means "more than one is possible". Write `c.Engine.ID` or `c.Radio.ID`. The error comes only when you **use** `c.ID`.

## It is not inheritance
A `Car` **has** an `Engine`. It **is not** an `Engine`.

```go error
package main

type Engine struct{ Power int }
type Car struct{ Engine }

func test(e Engine) {}

func main() {
	var c Car
	test(c)
}
```
```text
cannot use c (variable of struct type Car) as Engine value in argument to test
```

Pass the part: `test(c.Engine)`. In Java, with `Car extends Engine`, the first form would work.

## When to use it
- Many types share the same few fields, such as `CreatedAt` and `UpdatedAt`.
- You also want the methods, see [Promoted Methods](06-promoted-methods.md).
- Do not embed only to type less. `user.Home.City` tells the reader more than `user.City`.

## Common mistakes
- Giving the field a name and expecting promotion: `c.Power undefined`.
- An embedded pointer that is `nil`: `c.Power` panics with `nil pointer dereference`.
- Using the short literal in a project with an older `go` line in `go.mod`.
- Thinking the outer type can be used as the inner type.

## Quick practice
1. `type Car struct { E Engine }`. Does `c.Power` work?
2. `Car` and the embedded `Engine` both have `ID`. What is `c.ID`?
3. From which Go version is `Car{Power: 80}` allowed?

<details><summary>Answers</summary>

1. No. `E` is a name, so write `c.E.Power`.
2. The `ID` of `Car`. The outer one wins.
3. Go 1.27.

</details>

**One line to remember:** no field name means the inner fields move up one level.

---
← [Anonymous Structure and Field](04-anonymous-structure-and-field.md) | [Section overview](README.md) · [Quick view](notes.md) | [Promoted Methods](06-promoted-methods.md) →
