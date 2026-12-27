# Interfaces
**Source:** https://www.geeksforgeeks.org/go-language/interfaces-in-golang/

> Notes are in my own words, with my own examples.

An **interface** is a list of methods. Any type that has all these methods can be used as that interface.

> **The rule:** you never write `implements`. If a type has the methods, it fits.

```go
package main

import "fmt"

type Speaker interface {
	Speak() string
}

type Dog struct{}
type Robot struct{ ID int }

func (Dog) Speak() string     { return "Woof" }
func (r Robot) Speak() string { return fmt.Sprint("Unit ", r.ID) }

func main() {
	var s Speaker = Dog{}
	fmt.Println(s.Speak())

	s = Robot{ID: 7}
	fmt.Println(s.Speak())
}
```
```text
Woof
Unit 7
```

`Dog` and `Robot` do not mention `Speaker`. They fit because they have `Speak() string`.

| | Java | TypeScript | Go |
|---|---|---|---|
| How a type joins | `implements Speaker` | By shape | By methods |
| Fields in the interface | Constants only | Yes | **No**, only methods |

## Does the type fit?

| Type has | Fits `Speaker`? | Why |
|---|---|---|
| `Speak() string` | Yes | Exact match |
| `Speak() string` and `Run()` | Yes | Extra methods are fine |
| `speak() string` | **No** | Other name: small `s` |
| `Speak() int` | **No** | Other result type |
| nothing | **No** | Method is missing |

## Pointer receivers: `T` or `*T`?
If the method has a pointer receiver, only the **pointer** fits.

```go error
package main

import "fmt"

type Counter interface{ Add() }

type Clicks struct{ n int }

func (c *Clicks) Add() { c.n++ }

func main() {
	var c Counter = Clicks{}
	c.Add()
	fmt.Println(c)
}
```
```text
cannot use Clicks{} (value of struct type Clicks) as Counter value in variable declaration: Clicks does not implement Counter (method Add has pointer receiver)
```

The fix is `var c Counter = &Clicks{}`.

| Receiver of the method | `Clicks{}` fits? | `&Clicks{}` fits? |
|---|---|---|
| `(c Clicks)` | Yes | Yes |
| `(c *Clicks)` | **No** | Yes |

## What is inside an interface value?
Two things: a **type** and a **value**.

```
var s Speaker = Robot{ID: 7}

s ┌─────────────┬──────────┐
  │ type: Robot │ value:{7}│
  └─────────────┴──────────┘
```

An empty interface variable has no type and no value. It is `nil`. Calling a method on it panics.

## The empty interface: `any`
`interface{}` has no methods, so **every** type fits. `any` is the short name for it. `fmt.Println` takes `any`. Use it only when you really accept everything, because you lose the help of the compiler.

## Getting the real type back

| Way | Code | If the type is wrong |
|---|---|---|
| **Type assertion**, one result | `n := v.(int)` | Panic |
| **Type assertion**, two results | `n, ok := v.(int)` | `ok` is `false`, `n` is `0` |
| **Type switch** | `switch x := v.(type)` | Goes to `default` |

```go
package main

import "fmt"

func describe(v any) string {
	switch x := v.(type) {
	case nil:
		return "nothing"
	case int:
		return fmt.Sprint("int, doubled: ", x*2) // x is an int here
	case string, []byte:
		return fmt.Sprintf("text-like: %s", x) // two types: x stays any
	case error:
		return "error: " + x.Error() // an interface can be a case too
	default:
		return fmt.Sprintf("something else: %T", x)
	}
}

func main() {
	fmt.Println(describe(21))
	fmt.Println(describe("hi"))
	fmt.Println(describe(fmt.Errorf("no disk")))
	fmt.Println(describe(2.5))
	fmt.Println(describe(nil))

	var v any = "hello"
	n, ok := v.(int)
	fmt.Println(n, ok)
}
```
```text
int, doubled: 42
text-like: hi
error: no disk
something else: float64
nothing
0 false
```

The first matching case wins, and there is no fall through.

## The `nil` trap
An interface is `nil` only when **both** parts are empty: no type **and** no value. A `nil` pointer inside an interface still has a type, so the interface is **not** `nil`.

```go
package main

import "fmt"

type MyErr struct{}

func (*MyErr) Error() string { return "my error" }

func bad() error {
	var e *MyErr // nil pointer
	return e     // wrapped as (type *MyErr, value nil)
}

func good() error {
	return nil // no type, no value
}

func main() {
	fmt.Println(bad() == nil)
	fmt.Println(good() == nil)
	fmt.Printf("%T\n", bad())
}
```
```text
false
true
*main.MyErr
```

```
bad():   [ type: *MyErr | value: nil ]   != nil
good():  [ type: none   | value: none ]  == nil
```

**Fix:** a function with an `error` result must write `return nil` itself. Do not return a pointer variable of your own error type.

## Why / when to use it
- A function should accept different types that can do the same thing.
- You want to use a fake in tests in place of a database or a clock.
- You want to fit the standard library: `error`, `fmt.Stringer`, `io.Reader`.

Keep interfaces small, one to three methods. Write one when you need it, not before.

## Common mistakes
- Storing `T{}` when the method has a pointer receiver (message above).
- Returning a `nil` pointer as `error`.
- `v.(int)` without `ok`: `panic: interface conversion: interface {} is string, not int`.
- Using a method that is not in the interface: `s.Run undefined (type Speaker has no field or method Run)`.

## Quick practice
1. How does a type say that it implements an interface?
2. When is an interface value `nil`?
3. What does `n, ok := v.(int)` give when `v` holds `"5"`?

<details><summary>Answers</summary>

1. It does not say it. It only needs the methods.
2. When it has no type and no value.
3. `0` and `false`.

</details>

**One line to remember:** have the methods, and you fit; an interface is `nil` only without a type.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Multiple Interfaces](02-multiple-interfaces.md) →
