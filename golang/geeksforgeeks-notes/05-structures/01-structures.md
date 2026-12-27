# Structures (struct)
**Source:** https://www.geeksforgeeks.org/go-language/structures-in-golang/

> Notes are in my own words, with my own examples.

A **struct** is a group of values that belong together, under one type name. Each value is a **field**.

> **The rule:** `type Name struct { field type }` makes the type. `Name{...}` makes a value of it. A dot reads a field.

```go
package main

import "fmt"

type Book struct {
	Title string
	Pages int
	Read  bool
}

func main() {
	b := Book{Title: "Go Basics", Pages: 180}
	b.Read = true
	fmt.Println(b.Title, b.Pages, b.Read)
}
```
```text
Go Basics 180 true
```

It looks like a JavaScript object, but the fields and their types are fixed. It looks like a Java class, but it has no constructor and no `extends`.

| | JS object | Java class | Go struct |
|---|---|---|---|
| Add a new field while running? | Yes | No | **No** |
| Constructor? | No | Yes | **No**, use a normal function |
| Inheritance? | Prototype | `extends` | **No**, use embedding |
| `b := a` gives | The same object | The same object | **A copy** |

## Ways to make a struct

| Way | Example | Note |
|---|---|---|
| With field names | `Book{Title: "A", Pages: 5}` | **Best.** Any order, missing fields get zero values |
| Without names | `Book{"A", 5, false}` | All fields, in the right order |
| Zero value | `var b Book` | Every field is empty: `""`, `0`, `false` |
| Pointer | `&Book{Title: "A"}` | Gives the address of a new struct |

```go
package main

import "fmt"

type Book struct {
	Title string
	Pages int
	Read  bool
}

func main() {
	a := Book{"Maps", 90, true}
	var b Book
	c := &Book{Title: "Tests"}
	c.Pages = 40 // the dot also works on a pointer

	fmt.Printf("%v\n", a)
	fmt.Printf("%+v\n", b)
	fmt.Printf("%#v\n", *c)
}
```
```text
{Maps 90 true}
{Title: Pages:0 Read:false}
main.Book{Title:"Tests", Pages:40, Read:false}
```

| Verb | Shows |
|---|---|
| `%v` | Values only |
| `%+v` | Field names and values. **Good for debugging** |
| `%#v` | The value as Go code |

## A struct is copied
`b := a` copies all the fields. A change in one does not touch the other.

```go
package main

import "fmt"

type Book struct {
	Title string
	Pages int
}

func main() {
	a := Book{"Maps", 90}
	b := a  // a copy
	p := &a // the address of a
	b.Pages = 1
	p.Pages = 500
	fmt.Println(a, b)
}
```
```text
{Maps 500} {Maps 1}
```

This is different from JavaScript and Java, where both names would mean the same object. If you want that in Go, use a pointer. The same happens in a call, see [Function Arguments](../04-functions-and-methods/05-function-arguments.md).

## A function in place of a constructor
By habit its name starts with `New`.

```go
package main

import (
	"errors"
	"fmt"
)

type Book struct {
	Title string
	Pages int
}

func NewBook(title string, pages int) (*Book, error) {
	if pages <= 0 {
		return nil, errors.New("pages must be more than 0")
	}
	return &Book{Title: title, Pages: pages}, nil
}

func main() {
	_, err := NewBook("Empty", 0)
	fmt.Println(err)
}
```
```text
pages must be more than 0
```

## Capital or small letter
- `Title` can be used from other packages.
- `title` can be used only in its own package.

This also matters for JSON: `encoding/json` sees only the fields with a capital letter.

## When to use it
- Several values describe **one thing**: a book, a user, an order.
- You want to add [methods](../04-functions-and-methods/10-methods.md) to the data.
- If the keys are not known before, use a map.

## Common mistakes
- **No comma after the last line:**

```go error
package main

type Book struct {
	Title string
	Pages int
}

func main() {
	_ = Book{
		Title: "Maps",
		Pages: 90
	}
}
```
```text
syntax error: unexpected newline in composite literal; possibly missing comma or }
```

- Too few values without names: `too few values in struct literal of type Book`.
- Mixing both forms: `mixture of field:value and value elements in struct literal`.
- A field that does not exist: `unknown field Pagse in struct literal of type Book`.
- Changing a struct inside a map: `cannot assign to struct field m["x"].Pages in map`. Take it out, change it, put it back.

## Quick practice
1. What is `Pages` after `var b Book`?
2. `b := a; b.Pages = 7`. Does `a.Pages` change?
3. Which `Printf` verb shows the field names?

<details><summary>Answers</summary>

1. `0`.
2. No. `b` is a copy.
3. `%+v`.

</details>

**One line to remember:** a struct is a fixed set of fields, and `=` copies all of them.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Structure Equality](02-structure-equality.md) →
