# Multiple Interfaces
**Source:** https://www.geeksforgeeks.org/go-language/multiple-interfaces-in-golang/

> Notes are in my own words, with my own examples.

**One type** can fit **many interfaces** at the same time.

> **The rule:** a type fits every interface whose methods it has. Each interface shows only its own part of the type.

```go
package main

import "fmt"

type Printer interface{ Print() string }
type Scanner interface{ Scan() string }

type OfficeMachine struct{ Room int }

func (m OfficeMachine) Print() string { return fmt.Sprint("printing in room ", m.Room) }
func (m OfficeMachine) Scan() string  { return fmt.Sprint("scanning in room ", m.Room) }

func main() {
	m := OfficeMachine{Room: 4}

	var p Printer = m
	var s Scanner = m
	fmt.Println(p.Print())
	fmt.Println(s.Scan())
}
```
```text
printing in room 4
scanning in room 4
```

Java needs `class OfficeMachine implements Printer, Scanner`. In Go you write only the methods.

## One value, different views

```
               OfficeMachine
             Print()    Scan()
                │          │
   Printer ─────┘          └───── Scanner
   sees only Print()       sees only Scan()
```

| Variable | `.Print()` | `.Scan()` | `.Room` |
|---|---|---|---|
| `m` (OfficeMachine) | Yes | Yes | Yes |
| `p` (Printer) | Yes | **No** | **No** |
| `s` (Scanner) | **No** | Yes | **No** |

```go error
package main

type Printer interface{ Print() string }

type OfficeMachine struct{}

func (OfficeMachine) Print() string { return "print" }
func (OfficeMachine) Scan() string  { return "scan" }

func main() {
	var p Printer = OfficeMachine{}
	p.Scan()
}
```
```text
p.Scan undefined (type Printer has no field or method Scan)
```

This is a good thing. A function that takes a `Printer` promises that it will only print.

## Each function asks for the part it needs

```go
package main

import "fmt"

type Player interface{ Play() string }
type Charger interface{ Charge() string }

type Phone struct{}
type Radio struct{}

func (Phone) Play() string   { return "phone plays" }
func (Phone) Charge() string { return "phone charges" }
func (Radio) Play() string   { return "radio plays" }

func party(list ...Player) {
	for _, p := range list {
		fmt.Println(p.Play())
	}
}

func night(c Charger) { fmt.Println(c.Charge()) }

func main() {
	party(Phone{}, Radio{})
	night(Phone{})
}
```
```text
phone plays
radio plays
phone charges
```

`Phone` works in both functions. `Radio` fits only `Player`, so `night(Radio{})` does not compile.

## Asking "can you also do that?"
You have a `Player` and want to know if the same value is a `Charger` too. Use a type assertion with an **interface** in the brackets.

```go
package main

import "fmt"

type Player interface{ Play() string }
type Charger interface{ Charge() string }

type Phone struct{}
type Radio struct{}

func (Phone) Play() string   { return "phone plays" }
func (Phone) Charge() string { return "phone charges" }
func (Radio) Play() string   { return "radio plays" }

func main() {
	for _, p := range []Player{Phone{}, Radio{}} {
		if c, ok := p.(Charger); ok {
			fmt.Println(c.Charge())
		} else {
			fmt.Printf("%T cannot charge\n", p)
		}
	}
}
```
```text
phone charges
main.Radio cannot charge
```

The standard library does this as well. `fmt.Println` checks if your value has an `Error()` or a `String()` method and uses it.

## Two interfaces with the same method
If two interfaces both ask for `Close() string`, one `Close` method fits both. There is no conflict.

But one type cannot have two methods with the same name and different results. If one interface wants `Close() string` and the other wants `Close() int`, no type can fit both.

## Checking at compile time
This line does nothing at run time. It makes the compiler complain if `Phone` loses a method:

```go
var _ Charger = Phone{}
```

## Multiple interfaces or embedding?

| | Multiple interfaces | [Embedding Interfaces](03-embedding-interfaces.md) |
|---|---|---|
| Question | How many interfaces does one **type** fit? | How is one **interface** built from others? |
| What you write | Methods on a struct | Interface names inside an interface |
| Use it when | Different functions need different parts | One function needs all parts together |

## When to use it
- A type has several jobs, and each user of it needs one job.
- You want small interfaces that are easy to fake in tests.

## Common mistakes
- Making one big interface with 10 methods. Then every type must have all 10.
- Calling a method that the variable's interface does not have, though the real type has it.
- `c := p.(Charger)` without `ok`: `panic: interface conversion: main.Radio is not main.Charger: missing method Charge`.

## Quick practice
1. Can one struct fit five interfaces?
2. `p` is a `Printer` that holds an `OfficeMachine`. How do you scan with it?
3. `Radio` has only `Play`. What happens with `night(Radio{})`?

<details><summary>Answers</summary>

1. Yes, if it has all their methods.
2. `if s, ok := p.(Scanner); ok { s.Scan() }`.
3. Compile error: `Radio does not implement Charger (missing method Charge)`.

</details>

**One line to remember:** one type, many views; each interface shows only its own methods.

---
← [Interfaces](01-interfaces.md) | [Section overview](README.md) · [Quick view](notes.md) | [Embedding Interfaces](03-embedding-interfaces.md) →
