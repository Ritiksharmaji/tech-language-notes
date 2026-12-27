# var vs :=
**Source:** https://www.geeksforgeeks.org/go-language/difference-between-var-keyword-and-short-declaration-operator-in-golang/

> Notes are in my own words, with my own examples.

`var` and `:=` make the **same kind** of variable. They only differ in where you can write them and what you must give.

> **The rule:** have a value **now**, inside a function? Use `:=`. Everything else: use `var`.

```go
package main

import "fmt"

var shop = "Tea House" // package level: var

func main() {
	cups := 4      // value now: :=
	var income int // value later: var
	for range cups {
		income += 15
	}
	fmt.Println(shop, income)
}
```
```text
Tea House 60
```

This page helps you **choose**. The rules of each form are in [var](10-var-keyword.md) and [:=](11-short-variable-declaration.md).

## Side by side

| | `var` | `:=` |
|---|---|---|
| Inside a function | Yes | Yes |
| At package level | Yes | **No** |
| Without a value (zero value) | Yes | **No** |
| Write the type | Yes | **No** |
| In the first line of `for`, `if`, `switch` | **No** | Yes |
| Name already exists in this block | Error | OK, if another name is new |
| Group with `( )` | Yes | No |

After the line there is no difference. Both have a fixed type, live in their block, and must be used:

```go
package main

import "fmt"

func main() {
	var a = 7
	b := 7
	fmt.Printf("%T %T %t\n", a, b, a == b)
}
```
```text
int int true
```

`:=` is not faster and not "more dynamic". It is only shorter.

## Choose in five questions

| Ask, from top to bottom | If yes |
|---|---|
| 1. Is it outside a function? | `var` |
| 2. Is it in the line of an `if`, `for` or `switch`? | `:=` |
| 3. Do I have no value yet? | `var x int` |
| 4. Do I need a special type? | `var x int64 = 5` or `x := int64(5)` |
| 5. None of these? | `:=` |

## Case 1: the value is decided later

```go
package main

import "fmt"

func main() {
	hour := 15

	var greeting string
	if hour < 12 {
		greeting = "Good morning"
	} else {
		greeting = "Good afternoon"
	}
	fmt.Println(greeting)
}
```
```text
Good afternoon
```

`var greeting string` tells the reader: "the value comes below". `greeting := ""` also works, but looks as if the empty text were important.

## Case 2: a result with an error

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	age, err := strconv.Atoi("34")
	if err != nil {
		fmt.Println("not a number")
		return
	}
	fmt.Println("age:", age)
}
```
```text
age: 34
```

`:=` is the normal choice here. With `var` you would need extra lines.

## Case 3: a special type

```go
package main

import "fmt"

func main() {
	var big int64 = 9
	small := int8(9)
	half := 9.0
	fmt.Printf("%T %T %T\n", big, small, half)
}
```
```text
int64 int8 float64
```

Both ways are fine. Choose one and stay with it.

## Case 4: an empty slice

| Written | Value | Use |
|---|---|---|
| `var list []int` | `nil`, length 0 | **Normal choice** when you `append` later |
| `list := []int{}` | Empty, not `nil`, length 0 | JSON must show `[]` and not `null` |

```go
package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	var a []int
	b := []int{}
	first, _ := json.Marshal(a)
	second, _ := json.Marshal(b)
	fmt.Println(string(first), string(second), len(a), len(b))
}
```
```text
null [] 0 0
```

`json.Marshal` turns a value into JSON, like `JSON.stringify`.

## `var` cannot stand in a `for` line

```go error
package main

import "fmt"

func main() {
	for var i = 0; i < 3; i++ {
		fmt.Println(i)
	}
}
```
```text
syntax error: var declaration not allowed in for initializer
```

## If you come from JavaScript

| JavaScript | Go |
|---|---|
| `let x = 5` | `x := 5` |
| `let x` | `var x int` (a type is needed) |
| `const x = 5` | `const x = 5`, only for fixed values |
| `var x = 5` (old, ignores blocks) | `var x = 5` is modern and respects blocks |

## Common mistakes
- Using only `var` because it feels safer. Go programmers expect `:=` inside functions.
- Writing `x := 0` and `var x int` for the same purpose in one file. Use `var` for "starts at zero", `:=` for "starts with this value".
- Changing `var x` to `:=` inside an `if`. That makes a [new, hidden variable](11-short-variable-declaration.md).
- Thinking that `:=` can change its type later. It cannot.

## Quick practice
Which form fits?

1. A setting used by all functions of the package.
2. The result of `strings.ToUpper(name)` inside a function.
3. A sum that starts at 0 and grows in a loop.

<details><summary>Answers</summary>

1. `var` at package level (or `const` if it never changes).
2. `:=`.
3. `var sum int`. `sum := 0` is also correct.

</details>

**One line to remember:** value now → `:=`; package level, no value or a special type → `var`.

---
← [Short Variable Declaration (:=)](11-short-variable-declaration.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
