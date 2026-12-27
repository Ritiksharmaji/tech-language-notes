# Structure Equality
**Source:** https://www.geeksforgeeks.org/go-language/structure-equality-in-golang/

> Notes are in my own words, with my own examples.

**Structure equality** means checking if two structs hold the same values.

> **The rule:** `a == b` is true when **all fields** are equal. It compiles only if **every field** can be compared with `==`.

```go
package main

import "fmt"

type Point struct {
	X, Y int
}

func main() {
	a := Point{1, 2}
	b := Point{1, 2}
	c := Point{1, 9}
	fmt.Println(a == b)
	fmt.Println(a == c)
	fmt.Println(a != c)
}
```
```text
true
false
true
```

In JavaScript `{x: 1} === {x: 1}` is `false`, because it asks "is it the same object?". Java's `==` on objects asks the same. Go compares the **values**.

## Which fields allow `==`?
A type that works with `==` is named **comparable**.

| Field type | Comparable? | Why |
|---|---|---|
| Numbers, `string`, `bool` | Yes | Simple values |
| Pointer | Yes | Same **address**, not same content |
| Channel | Yes | Same channel |
| Array `[3]int` | Yes, if its items are | Compared item by item |
| Another struct | Yes, if **its** fields are | The rule goes inside |
| Interface, `any` | Yes, but it can **panic** | The real type is known only while running |
| **Slice** `[]int` | **No** | |
| **Map** | **No** | |
| **Function** | **No** | |

**Three to remember: slice, map, function.** One such field, at any depth, and the whole struct loses `==`.

## The real compiler message

```go error
package main

import "fmt"

type Student struct {
	Name  string
	Marks []int // a slice
}

func main() {
	a := Student{Name: "Ira"}
	b := Student{Name: "Ira"}
	fmt.Println(a == b)
}
```
```text
invalid operation: a == b (struct containing []int cannot be compared)
```

With other fields only the type in the message changes:

| Field | Message ends with |
|---|---|
| `Tags map[string]int` | `(struct containing map[string]int cannot be compared)` |
| `Run func()` | `(struct containing func() cannot be compared)` |

The values do not matter. Here both slices are empty, and it is still an error.

## What to do then

### 1. Write an Equal method (best)
You decide what "equal" means. `slices.Equal` compares two slices, `maps.Equal` two maps.

```go
package main

import (
	"fmt"
	"slices"
)

type Student struct {
	Name  string
	Marks []int
}

func (s Student) Equal(o Student) bool {
	return s.Name == o.Name && slices.Equal(s.Marks, o.Marks)
}

func main() {
	a := Student{"Ira", []int{80, 90}}
	b := Student{"Ira", []int{80, 90}}
	fmt.Println(a.Equal(b))
}
```
```text
true
```

### 2. reflect.DeepEqual
It goes through everything, at any depth. It is slower and it has small surprises, so it is mostly for tests.

```go
package main

import (
	"fmt"
	"reflect"
)

type Student struct {
	Name  string
	Marks []int
}

func main() {
	a := Student{"Ira", nil}
	b := Student{"Ira", []int{}}
	fmt.Println(reflect.DeepEqual(a, a))
	fmt.Println(reflect.DeepEqual(a, b)) // nil slice and empty slice
}
```
```text
true
false
```

`slices.Equal` says that a nil slice and an empty slice **are** equal.

## Pointers and different types
With `p := &Point{1, 2}` and `q := &Point{1, 2}`:

| Check | Result | Why |
|---|---|---|
| `p == q` | `false` | Two different addresses |
| `*p == *q` | `true` | The values there are equal |

Both sides also need the **same type**. If `Pixel` has the same fields as `Point`, `Point{1, 2} == Pixel{1, 2}` still fails with `mismatched types Point and Pixel`. Convert first: `a == Point(b)`.

## Why it is useful
- Short checks: `if a == b`.
- A comparable struct can be a **map key**: `map[Point]string`. With a slice inside you get `invalid map key type`.

## Common mistakes
- **An `any` field with a slice in it.** It compiles, and then it panics:

```go error
package main

import "fmt"

type Box struct{ Item any }

func main() {
	fmt.Println(Box{1} == Box{1})
	fmt.Println(Box{[]int{1}} == Box{[]int{1}})
}
```
```text
true
panic: runtime error: comparing uncomparable type []int
```

- `if a == Point{1, 2} {` is a syntax error, because Go reads `{` as the start of the block. Add brackets: `if a == (Point{1, 2}) {`.
- Using `<` on structs: `operator < not defined on struct`.
- Comparing pointers when you mean the values.

## Quick practice
1. A struct has a `string` and a `[2]int`. Does `==` work?
2. A struct has a `map[string]int`. Does `==` work?
3. `p` and `q` are pointers to equal structs. Is `p == q` always true?

<details><summary>Answers</summary>

1. Yes. Arrays of `int` are comparable.
2. No. It is a compile error.
3. No. Only if both point to the same struct.

</details>

**One line to remember:** `==` compares all fields, and one slice, map or function field switches it off.

---
← [Structures (struct)](01-structures.md) | [Section overview](README.md) · [Quick view](notes.md) | [Nested Structure](03-nested-structure.md) →
