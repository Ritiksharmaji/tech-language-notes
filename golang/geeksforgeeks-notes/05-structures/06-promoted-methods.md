# Promoted Methods
**Source:** https://www.geeksforgeeks.org/go-language/promoted-methods-in-golang-structure/

> Notes are in my own words, with my own examples.

A **promoted method** is a method of an embedded struct that you can call directly on the outer struct.

> **The rule:** embed a type, and its methods come with it. But they still work on the **inner** value, not on the outer one.

```go
package main

import "fmt"

type Engine struct{ On bool }

func (e *Engine) Start()       { e.On = true }
func (e Engine) State() string { return fmt.Sprint("engine on: ", e.On) }

type Car struct {
	Model  string
	Engine // embedded
}

func main() {
	c := Car{Model: "Swift"}
	c.Start() // the same as c.Engine.Start()
	fmt.Println(c.State())
}
```
```text
engine on: true
```

`Car` has no method of its own here. Both come from `Engine`. The same idea for data is in [Promoted Fields](05-promoted-fields.md).

## The outer type can have its own version
The outer method wins. This looks like overriding in Java.

```go
package main

import "fmt"

type Engine struct{}

func (e Engine) Info() string { return "an engine" }

type Car struct{ Engine }

func (c Car) Info() string {
	return "a car with " + c.Engine.Info() // call the inner one
}

func main() {
	fmt.Println(Car{}.Info())
}
```
```text
a car with an engine
```

`c.Engine.Info()` does the job of `super.info()`.

## But it is not real overriding
An inner method knows **nothing** about the outer type.

```go
package main

import "fmt"

type Animal struct{}

func (a Animal) Name() string  { return "animal" }
func (a Animal) Hello() string { return "I am an " + a.Name() }

type Cat struct{ Animal }

func (c Cat) Name() string { return "cat" }

func main() {
	fmt.Println(Cat{}.Name())
	fmt.Println(Cat{}.Hello())
}
```
```text
cat
I am an animal
```

| | Java `extends` | Go embedding |
|---|---|---|
| `Hello` calls which `Name`? | The one of `Cat` | The one of `Animal` |
| Is a `Cat` an `Animal`? | Yes | **No** |
| How many can you use? | One class | As many as you like |
| Idea | "is a" | "has a" |

In `Hello`, the receiver `a` is an `Animal`. So `a.Name()` can only be the `Animal` version.

## Promoted methods count for interfaces
An **interface** is a list of methods. A type can fit it with promoted methods only. This is the best reason to embed.

```go
package main

import "fmt"

type Starter interface{ Start() string }

type Engine struct{}

func (e Engine) Start() string { return "brumm" }

type Car struct{ Engine }
type Boat struct{ Engine }

func main() {
	for _, s := range []Starter{Car{}, Boat{}} {
		fmt.Printf("%T: %s\n", s, s.Start())
	}
}
```
```text
main.Car: brumm
main.Boat: brumm
```

Value or pointer matters here, as in [Methods](../04-functions-and-methods/10-methods.md):

| Embedded | Method receiver | `Car{}` fits the interface? | `&Car{}` fits? |
|---|---|---|---|
| `Engine` | `(e Engine)` | Yes | Yes |
| `Engine` | `(e *Engine)` | **No** | Yes |
| `*Engine` | Both kinds | Yes | Yes |

## When to use it
- Several types need the same ready behaviour, such as logging.
- You want a type that is "like this one, but with one method changed".
- If the outer type should offer only **some** of the methods, use a named field. Embedding shows them all.

## Common mistakes
- **Two embedded types with the same method:**

```go error
package main

type Engine struct{}
type Radio struct{}

func (Engine) Start() {}
func (Radio) Start()  {}

type Car struct {
	Engine
	Radio
}

func main() {
	var c Car
	c.Start()
}
```
```text
ambiguous selector c.Start
```

Call `c.Engine.Start()`, or write a `Start` method for `Car`.

- Expecting the inner method to call the outer one. It never does.
- Surprise printing. If you embed `time.Time`, its `String` method is promoted, so `fmt.Println(event)` prints only the time.
- An embedded pointer that is `nil`. The method then gets a nil pointer or panics.

## Quick practice
1. `Car` embeds `Engine`, and both have `Info()`. Which one does `c.Info()` call?
2. How do you call the other one?
3. `Start` has the receiver `*Engine`. Does the value `Car{}` fit an interface with `Start`?

<details><summary>Answers</summary>

1. The one of `Car`.
2. `c.Engine.Info()`.
3. No. `&Car{}` does.

</details>

**One line to remember:** embedded methods move up, but they work only on the inner value.

---
← [Promoted Fields](05-promoted-fields.md) | [Section overview](README.md) · [Quick view](notes.md) | [Function as a Field](07-function-as-a-field.md) →
