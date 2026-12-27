# Anonymous Structure and Field
**Source:** https://www.geeksforgeeks.org/go-language/anonymous-structure-and-field-in-golang/

> Notes are in my own words, with my own examples.

Here are two different ideas with similar names:

- An **anonymous structure** is a struct **type without a name**.
- An **anonymous field** is a **field without a name**. Only its type is written.

> **The rule:** no type name = anonymous struct, for one-time use. No field name = anonymous field, and the **type name becomes the field name**.

```go
package main

import "fmt"

type Engine struct{ Power int }

type Car struct {
	Model  string
	Engine // anonymous field
}

func main() {
	// anonymous structure
	owner := struct {
		Name string
		Age  int
	}{Name: "Farah", Age: 31}

	car := Car{Model: "Swift", Engine: Engine{Power: 80}}

	fmt.Println(owner.Name, owner.Age)
	fmt.Println(car.Model, car.Engine.Power)
}
```
```text
Farah 31
Swift 80
```

## Side by side

| | Anonymous structure | Anonymous field |
|---|---|---|
| What has no name? | The type | The field |
| Looks like | `x := struct { A int }{A: 1}` | `type Car struct { Engine }` |
| Used for | Small data in one place | Building one type from another |
| Other name | Unnamed struct | **Embedded field** |

## Anonymous structure
Read it in two parts: `struct { Name string }` is the **type**, and `{Name: "Farah"}` holds the **values**.

The most common use is a small table of data, for example in tests:

```go
package main

import "fmt"

func main() {
	cases := []struct {
		in   int
		want bool
	}{
		{in: 4, want: true},
		{in: 7, want: false},
	}

	for _, c := range cases {
		fmt.Println(c.in, "even?", c.in%2 == 0, "ok:", (c.in%2 == 0) == c.want)
	}
}
```
```text
4 even? true ok: true
7 even? false ok: true
```

It is close to a quick `{ in: 4, want: true }` in JavaScript.

**It fits a named type with the same fields.** The names, types and order must be equal.

```go
package main

import "fmt"

type Point struct{ X, Y int }

func main() {
	raw := struct{ X, Y int }{3, 4}
	var p Point = raw
	fmt.Println(p)
}
```
```text
{3 4}
```

## Anonymous field
You write only a type. Go uses the type name as the field name.

| You write | The field is named |
|---|---|
| `Engine` | `Engine` |
| `*Engine` | `Engine` |
| `time.Time` | `Time` |
| `string` | `string` |

Built-in types work too, but it is hard to understand what they mean:

```go
package main

import "fmt"

type Student struct {
	string // a name? a city? nobody knows
	int
}

func main() {
	s := Student{"Farah", 12}
	fmt.Println(s.string, s.int)
}
```
```text
Farah 12
```

So use anonymous fields with **structs**. There you get something for it: `car.Power` works, without `Engine` in the middle. That is the topic of [Promoted Fields](05-promoted-fields.md) and [Promoted Methods](06-promoted-methods.md).

## When to use them

| Situation | Choose |
|---|---|
| Data for one function or one test | Anonymous structure |
| Used in two places, or needs methods | A named type |
| A type should get the fields and methods of another | Anonymous field |
| A normal part of something, such as a home address | A named field, see [Nested Structure](03-nested-structure.md) |

## Common mistakes
- **The same type twice without names:**

```go error
package main

type Student struct {
	string
	string
}

func main() {
	_ = Student{}
}
```
```text
string redeclared
```

Both fields would be named `string`. Give them real names.

- Forgetting the second pair of braces. `x := struct{ A int }` is only a type. Write `struct{ A int }{A: 1}`.
- Trying to give an anonymous struct type a method. A method needs a type name.
- Repeating one long anonymous struct in many places. Name it.

## Quick practice
1. What is the field name in `type Log struct { time.Time }`?
2. Is `struct{ A int }{5}` a type or a value?
3. Can you add a method to an anonymous struct type?

<details><summary>Answers</summary>

1. `Time`.
2. A value. The type is only `struct{ A int }`.
3. No. A method needs a type name.

</details>

**One line to remember:** anonymous struct = type without a name; anonymous field = field named after its type.

---
← [Nested Structure](03-nested-structure.md) | [Section overview](README.md) · [Quick view](notes.md) | [Promoted Fields](05-promoted-fields.md) →
