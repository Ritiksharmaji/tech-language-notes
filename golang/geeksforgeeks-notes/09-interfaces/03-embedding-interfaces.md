# Embedding Interfaces
**Source:** https://www.geeksforgeeks.org/go-language/embedding-interfaces-in-golang/

> Notes are in my own words, with my own examples.

**Embedding** means: you write the name of an interface **inside** another interface, and all its methods are added.

> **The rule:** a type fits the bigger interface only if it has **all** the methods of **all** the embedded ones.

```go
package main

import "fmt"

type Opener interface{ Open() string }
type Closer interface{ Close() string }

type Door interface {
	Opener
	Closer
}

type Gate struct{}

func (Gate) Open() string  { return "gate open" }
func (Gate) Close() string { return "gate closed" }

func main() {
	var d Door = Gate{}
	fmt.Println(d.Open())
	fmt.Println(d.Close())
}
```
```text
gate open
gate closed
```

These two mean exactly the same:

| With embedding | Written out |
|---|---|
| `type Door interface { Opener; Closer }` | `type Door interface { Open() string; Close() string }` |

In Java this is `interface Door extends Opener, Closer`.

## You can mix names and methods

```go
package main

import "fmt"

type Opener interface{ Open() string }

type SafeDoor interface {
	Opener
	Lock(code int) bool
}

type Vault struct{ code int }

func (Vault) Open() string         { return "vault open" }
func (v Vault) Lock(code int) bool { return code == v.code }

func main() {
	var s SafeDoor = Vault{code: 42}
	fmt.Println(s.Open(), s.Lock(42), s.Lock(1))
}
```
```text
vault open true false
```

## Big goes into small, not the other way

| Assignment | Works? | Why |
|---|---|---|
| `var o Opener = door` | Yes | A `Door` surely has `Open` |
| `var d Door = opener` | **No** | An `Opener` may not have `Close` |
| `d, ok := opener.(Door)` | Yes | You ask at run time |

```go error
package main

import "fmt"

type Opener interface{ Open() string }
type Closer interface{ Close() string }

type Door interface {
	Opener
	Closer
}

type Window struct{}

func (Window) Open() string { return "window open" }

func main() {
	var o Opener = Window{}
	var d Door = o
	fmt.Println(d)
}
```
```text
cannot use o (variable of interface type Opener) as Door value in variable declaration: Opener does not implement Door (missing method Close)
```

## The same method twice
Two embedded interfaces may ask for the same method.

| The two methods | Result |
|---|---|
| Same name, same parameters and results | Fine, counted once (Go 1.14 and later) |
| Same name, different parameters or results | Compile error: `duplicate method Close` |

```go
package main

import "fmt"

type Reader interface {
	Read() string
	Close() string
}

type Writer interface {
	Write(s string)
	Close() string
}

type File interface {
	Reader
	Writer // Close comes from both: OK
}

type Note struct{ text string }

func (n *Note) Read() string   { return n.text }
func (n *Note) Write(s string) { n.text += s }
func (n *Note) Close() string  { return "closed" }

func main() {
	var f File = &Note{}
	f.Write("buy ")
	f.Write("milk")
	fmt.Println(f.Read(), "/", f.Close())
}
```
```text
buy milk / closed
```

## In the standard library
The `io` package has small interfaces and joins them:

| Interface | Built from |
|---|---|
| `io.Reader` | the method `Read` |
| `io.Writer` | the method `Write` |
| `io.ReadWriter` | `Reader` + `Writer` |
| `io.ReadCloser` | `Reader` + `Closer` |

You meet `io.ReadCloser` when you read the body of an HTTP response: you read it, then you close it.

## Not the same as embedding a struct

| | Embedding an interface in an **interface** | Embedding a struct in a **struct** |
|---|---|---|
| You get | A longer list of methods to have | Ready methods and fields |
| Code comes with it? | No | Yes |
| Page | This one | [Promoted Methods](../05-structures/06-promoted-methods.md) |

For one type that fits several separate interfaces, see [Multiple Interfaces](02-multiple-interfaces.md).

## When to use it
- One function needs all the parts together: `func copyAndClose(f File)`.
- You already have small interfaces and do not want to write their methods again.

If a function only reads, ask for `Reader`, not `File`. Then more types can be used.

## Common mistakes
- Forgetting one method of an embedded interface: `missing method Close`.
- Giving a name to the embedded interface, as in `op Opener`. An interface has no fields, so this is a syntax error.
- Embedding an interface in itself: `invalid recursive type`.
- Building a big interface that nobody needs as a whole.

## Quick practice
1. How many methods must a type have to fit `File` above?
2. `d` is a `Door`. Can you pass it to a function that takes a `Closer`?
3. Does embedding give your type a ready `Open` method?

<details><summary>Answers</summary>

1. Three: `Read`, `Write` and `Close`. `Close` counts once.
2. Yes. Every `Door` has `Close`.
3. No. You must write the method yourself.

</details>

**One line to remember:** embedding adds the method lists together, and the type must have them all.

---
← [Multiple Interfaces](02-multiple-interfaces.md) | [Section overview](README.md) · [Quick view](notes.md) | [Polymorphism Using Interfaces](04-polymorphism.md) →
