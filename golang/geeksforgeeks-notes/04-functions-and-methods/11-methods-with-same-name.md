# Methods with the Same Name
**Source:** https://www.geeksforgeeks.org/go-language/methods-with-same-name-in-golang/

> Notes are in my own words, with my own examples.

Two methods may have the **same name** if they belong to **different types**.

> **The rule:** one type, one method of each name. Another type may use that name again.

```go
package main

import "fmt"

type Dog struct{ Name string }
type Car struct{ Model string }

func (d Dog) Sound() string { return d.Name + " says woof" }
func (c Car) Sound() string { return c.Model + " says beep" }

func main() {
	fmt.Println(Dog{"Bruno"}.Sound())
	fmt.Println(Car{"Nano"}.Sound())
}
```
```text
Bruno says woof
Nano says beep
```

Go looks at the type before the dot. So it always knows which `Sound` you mean.

## What is allowed?

| Case | Allowed? | Why |
|---|---|---|
| `Sound` on `Dog` and on `Car` | **Yes** | Different types |
| Method `Sound` and function `Sound` | **Yes** | You call them differently |
| `Sound()` and `Sound(times int)` on `Dog` | **No** | Go has no overloading |
| `Sound` on `Dog` and on `*Dog` | **No** | Both belong to `Dog` |
| Two normal functions `Sound` in one package | **No** | A function name is used once per package |

**Overloading** means one name with different parameters. Java has it, Go does not.

## The same name on one type

```go error
package main

type Dog struct{}

func (d Dog) Sound()          {}
func (d Dog) Sound(times int) {}

func main() {}
```
```text
method Dog.Sound already declared
```

The pointer form does not help. `func (d *Dog) Sound()` gives the same error.

## Functions cannot share a name
This is the difference between methods and functions.

```go error
package main

func area(side int) int { return side * side }
func area(w, h int) int { return w * h }

func main() {
	area(3)
}
```
```text
area redeclared in this block
```

As methods on two types, both can be named `Area`:

```go
package main

import "fmt"

type Square struct{ Side int }
type Rect struct{ W, H int }

func (s Square) Area() int { return s.Side * s.Side }
func (r Rect) Area() int   { return r.W * r.H }

func main() {
	fmt.Println(Square{3}.Area())
	fmt.Println(Rect{2, 5}.Area())
}
```
```text
9
10
```

## Why it is useful: interfaces
An **interface** is a list of methods. Every type that has them fits. So types with the same method name can be used together.

```go
package main

import "fmt"

type Shape interface {
	Area() int
}

type Square struct{ Side int }
type Rect struct{ W, H int }

func (s Square) Area() int { return s.Side * s.Side }
func (r Rect) Area() int   { return r.W * r.H }

func main() {
	total := 0
	for _, s := range []Shape{Square{3}, Rect{2, 5}} {
		total += s.Area()
	}
	fmt.Println("total area:", total)
}
```
```text
total area: 19
```

The loop does not know if `s` is a `Square` or a `Rect`. It only knows that `Area()` exists. For this, the **parameters and results must match too**, not only the name.

## What to do in place of overloading

| You want | In Go |
|---|---|
| Different types of input | Two names: `ParseInt`, `ParseBool` |
| More or fewer values | A [variadic function](02-variadic-functions.md): `nums ...int` |
| Many optional settings | One struct parameter with the settings |

The standard library does the first one often: `fmt.Print`, `fmt.Printf`, `fmt.Println`.

## Common mistakes
- Trying Java-style overloading: `method Dog.Sound already declared`.
- Writing one method for the value and one for the pointer. A type has one set of names.
- Using the same name with different results, and then expecting both types to fit one interface.
- Thinking that the same name connects the types. `Dog.Sound` and `Car.Sound` know nothing about each other.

## Quick practice
1. Can `Book` and `Film` both have a method `Title()`?
2. Can `Book` have `Title()` and `Title(short bool)`?
3. Can a package have a function `Title` and a method `Title`?

<details><summary>Answers</summary>

1. Yes. They are different types.
2. No. Go has no overloading.
3. Yes. One is called `Title(...)`, the other `book.Title()`.

</details>

**One line to remember:** the type before the dot chooses the method, so different types can share a name.

---
← [Methods](10-methods.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
