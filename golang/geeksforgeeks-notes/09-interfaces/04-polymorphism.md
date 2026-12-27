# Polymorphism Using Interfaces
**Source:** https://www.geeksforgeeks.org/go-language/golang-polymorphism-using-interfaces/

> Notes are in my own words, with my own examples.

**Polymorphism** means "many forms": the same call does different work for different types.

> **The rule:** write the code once for the interface. At run time Go calls the method of the **real type** inside.

```go
package main

import (
	"fmt"
	"math"
)

type Shape interface{ Area() float64 }

type Rect struct{ W, H float64 }
type Circle struct{ R float64 }

func (r Rect) Area() float64   { return r.W * r.H }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }

func main() {
	shapes := []Shape{Rect{2, 3}, Circle{1}, Rect{4, 4}}

	total := 0.0
	for _, s := range shapes {
		fmt.Printf("%T %.2f\n", s, s.Area())
		total += s.Area()
	}
	fmt.Printf("total %.2f\n", total)
}
```
```text
main.Rect 6.00
main.Circle 3.14
main.Rect 16.00
total 25.14
```

The loop does not know about `Rect` or `Circle`. It only says `s.Area()`.

## How Go finds the method

| Step | For `s.Area()` with a `Circle` inside |
|---|---|
| 1. While compiling | Does `Shape` have `Area`? Yes, so the call is allowed |
| 2. At run time | Which type is in `s`? `Circle` |
| 3. At run time | Call `Circle`'s `Area` |

Choosing the method at run time is called **dynamic dispatch**.

## The benefit: add a type, change nothing
Without an interface you need a `switch`, and you must edit it for every new type.

| | `switch` on a kind | Interface |
|---|---|---|
| New type | Edit every `switch` | Write one new type with its method |
| Forgot something | A silent bug at run time | A compile error |
| Where the code lives | All kinds mixed in one function | Each type has its own method |

```go
package main

import "fmt"

type Payment interface {
	Pay(amount int) string
}

type Cash struct{}
type Card struct{ Last4 string }
type UPI struct{ ID string } // added later: checkout did not change

func (Cash) Pay(a int) string   { return fmt.Sprint("cash ", a) }
func (c Card) Pay(a int) string { return fmt.Sprint("card *", c.Last4, " ", a) }
func (u UPI) Pay(a int) string  { return fmt.Sprint("upi ", u.ID, " ", a) }

func checkout(p Payment, amount int) {
	fmt.Println("paid:", p.Pay(amount))
}

func main() {
	checkout(Cash{}, 100)
	checkout(Card{"4242"}, 100)
	checkout(UPI{"asha@bank"}, 100)
}
```
```text
paid: cash 100
paid: card *4242 100
paid: upi asha@bank 100
```

## Go has no class inheritance
In Java you often do this with `extends` and overriding. Go has only interfaces for it. **Struct embedding is not polymorphism:**

```go
package main

import "fmt"

type Animal struct{}

func (Animal) Sound() string   { return "..." }
func (a Animal) Intro() string { return "I say " + a.Sound() }

type Cat struct{ Animal }

func (Cat) Sound() string { return "Meow" }

func main() {
	c := Cat{}
	fmt.Println(c.Sound())
	fmt.Println(c.Intro()) // Java would say "I say Meow"
}
```
```text
Meow
I say ...
```

`Intro` belongs to `Animal`, and there `a` is an `Animal`. It knows nothing about `Cat`. The fix is a function that takes an interface:

```go
package main

import "fmt"

type Sounder interface{ Sound() string }

type Cat struct{}
type Cow struct{}

func (Cat) Sound() string { return "Meow" }
func (Cow) Sound() string { return "Moo" }

func intro(s Sounder) string { return "I say " + s.Sound() }

func main() {
	fmt.Println(intro(Cat{}))
	fmt.Println(intro(Cow{}))
}
```
```text
I say Meow
I say Moo
```

| | Java | Go |
|---|---|---|
| Overriding a parent method | Yes | No |
| Two methods, same name, other parameters | Yes (overloading) | No |
| Same method through an interface | Yes | **Yes, the only way** |

## You already use it
`fmt.Println` prints your type with your own `String()` method, because your type then fits `fmt.Stringer`.

```go
package main

import "fmt"

type Money int

func (m Money) String() string { return fmt.Sprintf("Rs %d", int(m)) }

func main() {
	fmt.Println(Money(250))
}
```
```text
Rs 250
```

Every error works like this too: many types, one `Error()` method.

## When to use it
- Several types do the same job in different ways: payments, shapes, storage, notifications.
- You want a list of mixed types.

With only one type, use the type itself. An interface would only add a step for the reader.

## Common mistakes
- Expecting struct embedding to work like `extends`.
- Asking for the type in a `switch` where a method would do the job.
- Missing one method in a new type: `Triangle does not implement Shape (missing method Area)`.
- Using `[]Rect` where `[]Shape` is needed: `cannot use rects (variable of type []Rect) as []Shape value in argument to total`. Go does not convert the list. Build a `[]Shape` with a loop.

## Quick practice
1. You add `Triangle`. What must it have to work in the first loop?
2. Which method runs for `s.Area()`: decided while compiling or at run time?
3. Why does `c.Intro()` not say "Meow"?

<details><summary>Answers</summary>

1. The method `Area() float64`.
2. At run time, from the real type inside `s`.
3. `Intro` is a method of `Animal` and calls `Animal`'s `Sound`.

</details>

**One line to remember:** one call, many types: the value inside decides which method runs.

---
← [Embedding Interfaces](03-embedding-interfaces.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
