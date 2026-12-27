# Identifiers
**Source:** https://www.geeksforgeeks.org/go-language/identifiers-in-go-language/

> Notes are in my own words, with my own examples.

An **identifier** is a **name** you give to something: a variable, a constant, a function, a type or a package.

> **The rule:** start with a **letter or `_`**, then use only **letters, digits and `_`**.

```go
package main

import "fmt"

const maxSeats = 40

func freeSeats(booked int) int {
	return maxSeats - booked
}

func main() {
	booked := 33
	fmt.Println("Free seats:", freeSeats(booked))
}
```
```text
Free seats: 7
```

The names made here are `maxSeats`, `freeSeats`, `booked` and `main`.

## Is this name allowed?

| Name | OK? | Why |
|---|---|---|
| `total` | Yes | Only letters |
| `_temp` | Yes | `_` may come first |
| `seat2` | Yes | A digit, but not first |
| `नाम` | **No** | Starts with a letter, but the vowel sign `ा` is not a letter |
| `größe` | Yes | Letters of any language are fine |
| `2seat` | **No** | A digit comes first |
| `user-name` | **No** | `-` means minus |
| `user name` | **No** | A space |
| `price$` | **No** | `$` is allowed in JavaScript, not in Go |
| `func` | **No** | It is a [keyword](02-keywords.md) |

A bad first character stops the compiler:

```go error
package main

import "fmt"

func main() {
	2seat := "B2"
	fmt.Println(2seat)
}
```
```text
syntax error: unexpected name seat at end of statement
```

## Big and small letters are different

```go error
package main

import "fmt"

func main() {
	Total := 50
	fmt.Println(total)
}
```
```text
undefined: total
```

`Total` and `total` are two names, as in JavaScript and Java.

## The first letter decides who can see it
Java has `public` and `private`. JavaScript has `export`. Go uses the **first letter**.

| First letter | Name for it | Who can use it |
|---|---|---|
| Capital: `Println` | **Exported** | Every package |
| Small: `println` | **Unexported** | Only its own package |

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println(strings.ToUpper("asha"))
}
```
```text
ASHA
```

`Println` and `ToUpper` come from other packages, so they start with a capital letter. Inside one package this makes no difference.

This rule is for names at package level, struct fields and methods. A variable inside a function is never visible outside.

## The special name `_`
`_` alone is the **blank identifier**: "throw this value away". You can write to it, but not read from it.

```go
package main

import "fmt"

func main() {
	days := []string{"Mon", "Tue"}
	for _, day := range days {
		fmt.Println(day)
	}
}
```
```text
Mon
Tue
```

`range` gives a position and a value. The position is not needed here. More in [Blank Identifier](../04-functions-and-methods/08-blank-identifier.md).

## Names that Go already uses
Words like `int`, `len`, `true` and `nil` are **predeclared**: ready from the start, but not keywords. You **can** reuse them. You should not:

```go error
package main

import "fmt"

func main() {
	len := 3
	fmt.Println(len("abc"))
}
```
```text
invalid operation: cannot call len (variable of type int): int is not a function
```

## How Go people choose names

| Habit | Do | Not |
|---|---|---|
| Join words with capitals | `userName` | `user_name` |
| Keep short forms in one case | `userID`, `parseURL` | `userId`, `parseUrl` |
| Short name in a small area | `i`, `n`, `err` | `indexOfTheLoop` |
| Constants like variables | `maxSeats` | `MAX_SEATS` |
| Package names small | `strconv` | `strConv` |

The compiler does not check these. Other Go programmers expect them.

## Common mistakes
- Using `-` or `$` in a name.
- Writing `MAX_SEATS` for constants, as in Java. It works, but it is not the Go style. The capital `M` also makes it exported.
- Starting a struct field with a small letter and then wondering why the JSON is empty. Other packages cannot see that field.
- Naming a variable `len`, `string` or `new`. The original is then hidden.

## Quick practice
1. Which are allowed: `_x`, `x_1`, `1x`, `x-1`?
2. Can another package call `area()` from your package?
3. What is the Go way to write `customer_id`?

<details><summary>Answers</summary>

1. `_x` and `x_1`.
2. No. It must be `Area()`.
3. `customerID`.

</details>

**One line to remember:** letters, digits and `_`, no digit first; a capital first letter means "everyone can see it".

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Keywords](02-keywords.md) →
