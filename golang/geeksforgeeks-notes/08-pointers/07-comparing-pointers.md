# Comparing Pointers
**Source:** https://www.geeksforgeeks.org/go-language/comparing-pointers-in-golang/

> Notes are in my own words, with my own examples.

Comparing two pointers asks: **do they point to the same variable?** It does not ask if the values are equal.

> **The rule:** `p == q` compares addresses. `*p == *q` compares values.

```go
package main

import "fmt"

func main() {
	a, b := 10, 10
	p := &a
	q := &b
	r := &a

	fmt.Println(p == q)   // two different boxes
	fmt.Println(*p == *q) // same number inside
	fmt.Println(p == r)   // same box
}
```
```text
false
true
true
```

```
p ──┐
    ├──► a [10]        p == r   true
r ──┘
q ─────► b [10]        p == q   false,  *p == *q  true
```

## Yes or no?

| Compare | Result | Why |
|---|---|---|
| Two pointers to the same variable | `true` | Same address |
| Two pointers to different variables | `false` | Equal values do not matter |
| Two `nil` pointers of the same type | `true` | Both point to nothing |
| `nil` and a real pointer | `false` | One has an address |
| `*int` with `*float64` | Does not compile | Different types |
| `p < q` | Does not compile | Pointers have no order |

There is one odd case. For types of **size zero**, like `struct{}`, two pointers to different variables may be equal or not. Do not build logic on that.

## Struct pointers: the JavaScript feeling
In JavaScript `{a: 1} === {a: 1}` is `false`, because it compares references. Go struct **pointers** work the same way. Go struct **values** do not: they compare field by field.

```go
package main

import "fmt"

type Point struct{ X, Y int }

func main() {
	p := &Point{1, 2}
	q := &Point{1, 2}

	fmt.Println(p == q)   // like === on two objects
	fmt.Println(*p == *q) // compares X and Y
}
```
```text
false
true
```

`*p == *q` works only if all fields can be compared. A struct with a slice or map field gives a compile error; see [Structure Equality](../05-structures/02-structure-equality.md).

| Language | Same object? | Same content? |
|---|---|---|
| JavaScript | `a === b` | Your own code |
| Java | `a == b` | `a.equals(b)` |
| Go (pointers) | `p == q` | `*p == *q` |

## Comparing safely with `nil`
`*p == *q` panics if one of them is `nil`. This small function works for all cases:

```go
package main

import "fmt"

func sameValue(p, q *int) bool {
	if p == nil || q == nil {
		return p == q // true only if both are nil
	}
	return *p == *q
}

func main() {
	fmt.Println(sameValue(new(5), new(5)))
	fmt.Println(sameValue(new(5), nil))
	fmt.Println(sameValue(nil, nil))
}
```
```text
true
false
true
```

(`new(5)` makes a pointer to a new `5`. It needs Go 1.26 or later.)

## Different types do not compare

```go error
package main

import "fmt"

func main() {
	x, y := 1, 1.5
	p, q := &x, &y
	fmt.Println(p == q)
}
```
```text
invalid operation: p == q (mismatched types *int and *float64)
```

## Pointers as map keys
A pointer can be a map key, because it can be compared. The key is the **address**, so two equal structs at different places are two keys. This is useful for "have I visited this node?".

```go
package main

import "fmt"

type Node struct{ Name string }

func main() {
	a, b := &Node{"x"}, &Node{"x"}
	seen := map[*Node]bool{a: true}
	fmt.Println(seen[a], seen[b])
}
```
```text
true false
```

## When to use which
- `p == nil`: is there anything to read? The most common check.
- `p == q`: is it the same object (same node, same user in memory)?
- `*p == *q`: do they have the same content?

## Common mistakes
- Using `p == q` to compare content. It is `false` for two equal copies.
- Writing `*p == *q` without a `nil` check.
- Trying to sort pointers: `invalid operation: p < q (operator < not defined on pointer)`. Sort by a field.

## Quick practice
1. `a := 3; p := &a; q := p`. Is `p == q`?
2. `p := new(int); q := new(int)`. Is `p == q`? Is `*p == *q`?
3. How do you compare the content of two `*Point`?

<details><summary>Answers</summary>

1. `true`. `q` is a copy of the same address.
2. `false`, then `true`. Two boxes, both with `0`.
3. `*p == *q`, after checking that both are not `nil`.

</details>

**One line to remember:** `p == q` is "same box", `*p == *q` is "same content".

---
← [Pointer to a Struct](06-pointer-to-a-struct.md) | [Section overview](README.md) · [Quick view](notes.md) | [Capacity (cap) Through a Pointer](08-capacity-of-a-pointer.md) →
