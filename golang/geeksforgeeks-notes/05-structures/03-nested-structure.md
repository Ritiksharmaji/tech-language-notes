# Nested Structure
**Source:** https://www.geeksforgeeks.org/go-language/nested-structure-in-golang/

> Notes are in my own words, with my own examples.

A **nested structure** is a struct that is used as a **field** of another struct.

> **The rule:** give the field a name and a struct type. Then reach inside with one dot per level: `user.Home.City`.

```go
package main

import "fmt"

type Address struct {
	Street string
	City   string
}

type User struct {
	Name string
	Home Address
}

func main() {
	u := User{
		Name: "Nila",
		Home: Address{Street: "Lake Road", City: "Kochi"},
	}
	fmt.Println(u.Name)
	fmt.Println(u.Home.City)
}
```
```text
Nila
Kochi
```

It is like `{ name: "Nila", home: { city: "Kochi" } }` in JavaScript.

```
User
 ├── Name  "Nila"
 └── Home
      ├── Street  "Lake Road"
      └── City    "Kochi"
```

## The kinds of nesting

| Kind | Field | Use it when |
|---|---|---|
| Value | `Home Address` | The part always exists |
| Pointer | `Office *Address` | The part may be missing (`nil`), or it is shared |
| Slice | `Orders []Order` | There are many |
| Embedded | `Address` (no name) | You want `u.City`, see [Promoted Fields](05-promoted-fields.md) |

### Pointer: may be missing

```go
package main

import "fmt"

type Address struct{ City string }

type User struct {
	Name   string
	Office *Address
}

func officeCity(u User) string {
	if u.Office == nil {
		return "no office"
	}
	return u.Office.City
}

func main() {
	fmt.Println(officeCity(User{Name: "Nila"}))
	fmt.Println(officeCity(User{Name: "Om", Office: &Address{City: "Delhi"}}))
}
```
```text
no office
Delhi
```

Go has no `?.` as in JavaScript. You check for `nil` yourself.

### Slice: many of them

```go
package main

import "fmt"

type Item struct {
	Name  string
	Price int
}

type Cart struct {
	Owner string
	Items []Item
}

func main() {
	c := Cart{
		Owner: "Om",
		Items: []Item{
			{Name: "pen", Price: 10}, // no need to write Item again
			{Name: "bag", Price: 900},
		},
	}
	total := 0
	for _, it := range c.Items {
		total += it.Price
	}
	fmt.Println(c.Owner, "pays", total)
}
```
```text
Om pays 910
```

## A copy takes the inner struct too
Inner struct **values** are really copied. Inner pointers, slices and maps are shared.

```go
package main

import "fmt"

type Address struct{ City string }

type User struct {
	Home   Address  // value
	Office *Address // pointer
}

func main() {
	a := User{Home: Address{"Kochi"}, Office: &Address{"Delhi"}}
	b := a
	b.Home.City = "Goa"
	b.Office.City = "Goa"
	fmt.Println(a.Home.City, a.Office.City)
}
```
```text
Kochi Goa
```

`Home` in `a` is safe. `Office` is one address with two owners.

## Why use it
- One long struct with 20 fields is hard to read. Groups have names.
- `Address` can be used again in `Shop`, `Order` and others.
- Each part can have its own methods.

## Common mistakes
- **A struct that contains itself:**

```go error
package main

type Folder struct {
	Name  string
	Inner Folder
}

func main() {
	_ = Folder{}
}
```
```text
invalid recursive type: Folder refers to itself
```

A folder in a folder in a folder would never end. Use a pointer `*Folder` or a slice `[]Folder`.

- Reading through a nil pointer: `u.Office.City` panics with `invalid memory address or nil pointer dereference`.
- Leaving out a level. With a **named** field, `u.City` gives `u.City undefined`. Write `u.Home.City`.
- Thinking `b := a` always gives a fully separate copy. See above.

## Quick practice
1. How do you read the street of `u`?
2. Which kind of field do you choose for an address that may be missing?
3. Why is `Inner []Folder` allowed, but not `Inner Folder`?

<details><summary>Answers</summary>

1. `u.Home.Street`.
2. A pointer, `*Address`.
3. A slice only points to its items and may be empty, so the size of `Folder` is known.

</details>

**One line to remember:** a struct in a struct, with one dot for every level.

---
← [Structure Equality](02-structure-equality.md) | [Section overview](README.md) · [Quick view](notes.md) | [Anonymous Structure and Field](04-anonymous-structure-and-field.md) →
