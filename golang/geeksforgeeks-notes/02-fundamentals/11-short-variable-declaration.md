# Short Variable Declaration (:=)
**Source:** https://www.geeksforgeeks.org/go-language/short-variable-declaration-operator-in-go/

> Notes are in my own words, with my own examples.

`:=` makes a **new** variable and gives it a value in one step. Go takes the type from the value.

> **The rule:** `:=` works only **inside functions**, and at least **one name on the left must be new**.

```go
package main

import "fmt"

func main() {
	fruit := "mango"
	kilos := 2.5
	fmt.Printf("%s %T, %v %T\n", fruit, fruit, kilos, kilos)
}
```
```text
mango string, 2.5 float64
```

`:=` makes, `=` changes. This page is about the three rules that surprise people.

## Rule 1: only inside functions

```go error
package main

import "fmt"

fruit := "mango"

func main() {
	fmt.Println(fruit)
}
```
```text
syntax error: non-declaration statement outside function body
```

At package level every line must start with a keyword such as `var`, `const`, `type` or `func`. Write `var fruit = "mango"`.

## Rule 2: at least one new name

```go error
package main

import "fmt"

func main() {
	count := 1
	count := 2
	fmt.Println(count)
}
```
```text
no new variables on left side of :=
```

With several names, **one** new name is enough. The old ones are then only changed:

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	width, err := strconv.Atoi("80")
	fmt.Println(width, err)

	height, err := strconv.Atoi("tall")
	fmt.Println(height, err)
}
```
```text
80 <nil>
0 strconv.Atoi: parsing "tall": invalid syntax
```

| Line | `width` / `height` | `err` |
|---|---|---|
| First `:=` | `width` is new | New |
| Second `:=` | `height` is new | The **same** `err`, new value |

This is why Go code can use `err` again and again.

An old variable keeps its type here:

```go error
package main

import "fmt"

func main() {
	size := 10
	size, unit := "ten", "cm"
	fmt.Println(size, unit)
}
```
```text
cannot use "ten" (untyped string constant) as int value in multiple assignment
```

## Rule 3: "old" means old in the **same block**
In an inner block, `:=` makes a **new** variable, even if the name exists outside. The outer one is hidden. This is **shadowing**, and it is the most common trap of `:=`.

```go
package main

import "fmt"

func main() {
	discount := 0
	member := true

	if member {
		discount := 15 // a NEW variable
		fmt.Println("inside:", discount)
	}
	fmt.Println("outside:", discount)
}
```
```text
inside: 15
outside: 0
```

The fix is one character. Use `=` to change the outer variable:

```go
package main

import "fmt"

func main() {
	discount := 0
	member := true

	if member {
		discount = 15
	}
	fmt.Println("outside:", discount)
}
```
```text
outside: 15
```

With two names it is harder to see. In an inner block, `n, err := f()` makes **both** new. If you want the outer `n`, declare `err` first and use `=`:

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	limit := 10
	input := "25"

	if input != "" {
		var err error
		limit, err = strconv.Atoi(input)
		if err != nil {
			fmt.Println("bad number")
		}
	}
	fmt.Println("limit:", limit)
}
```
```text
limit: 25
```

How the nearest block wins is explained in [Scope of Variables](08-scope-of-variables.md).

## What can stand on each side?

| Written | OK? | Why |
|---|---|---|
| `a := 1` | Yes | |
| `a, b := 1, "x"` | Yes | Types may differ |
| `_, err := f()` | Yes, if `err` is new | `_` never counts as new |
| `a int := 1` | **No** | `:=` takes no type |
| `a := nil` | **No** | `nil` has no type: `use of untyped nil in assignment` |
| `a, b := 1` | **No** | `assignment mismatch: 2 variables but 1 value` |
| `user.name := "x"` | **No** | A field is not a new variable. Use `=` |
| `list[0] := 5` | **No** | The same reason |

Want another type? Convert the value: `n := int64(5)`.

## Where you see it most

```go
package main

import "fmt"

func main() {
	for i := 0; i < 2; i++ {
		fmt.Println("row", i)
	}
	for _, name := range []string{"Om", "Zoya"} {
		fmt.Println(name)
	}
	if n := len("tea"); n == 3 {
		fmt.Println("three letters")
	}
}
```
```text
row 0
row 1
Om
Zoya
three letters
```

`for` and `if` lines allow `:=` but **not** `var`.

## When to use it
Inside functions, when you have a value now. For the other cases see [var vs :=](12-var-vs-short-declaration.md).

## Common mistakes
- `:=` in an `if` when you wanted to change the outer variable. The code compiles, and the result is wrong.
- `=` for the first use: `undefined: x`.
- `:=` a second time in the same block.
- `:=` outside a function.

## Quick practice
1. `a := 1`, then `a, b := 2, 3` in the same block. How many variables called `a`?
2. The second line is now inside an `if`. How many?
3. Is `_ := 5` allowed?

<details><summary>Answers</summary>

1. One. `a` is changed to 2.
2. Two. The inner `a` hides the outer one.
3. No. `_` is not a new variable. Write `_ = 5`.

</details>

**One line to remember:** `:=` needs a function around it and a new name in the same block.

---
← [var Keyword](10-var-keyword.md) | [Section overview](README.md) · [Quick view](notes.md) | [var vs :=](12-var-vs-short-declaration.md) →
