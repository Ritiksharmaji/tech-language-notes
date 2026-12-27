# Returning Multiple Values
**Source:** https://www.geeksforgeeks.org/go-language/function-returning-multiple-values-in-go-language/

> Notes are in my own words, with my own examples.

A Go function can give back **more than one value** at the same time.

> **The rule:** put the result types in brackets, `(int, int)`, and return that many values in that order.

```go
package main

import "fmt"

func minMax(a, b int) (int, int) {
	if a < b {
		return a, b
	}
	return b, a
}

func main() {
	small, big := minMax(9, 4)
	fmt.Println("small:", small)
	fmt.Println("big:", big)
}
```
```text
small: 4
big: 9
```

JavaScript returns an array and takes it apart: `const [small, big] = minMax(9, 4)`. In Go there is no array. The function really returns two values.

## The `value, err` pattern
Go has no `try / catch` for normal problems. A function that can fail returns **two things**:

1. the **value** you asked for,
2. an **error**, which tells you if something went wrong.

`err == nil` means "no problem". `nil` is like `null`.

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	for _, text := range []string{"42", "abc"} {
		n, err := strconv.Atoi(text) // text to int
		if err != nil {
			fmt.Println("Problem:", err)
			continue
		}
		fmt.Println("Number plus 1:", n+1)
	}
}
```
```text
Number plus 1: 43
Problem: strconv.Atoi: parsing "abc": invalid syntax
```

Read it as a sentence: "Try this. If there is an error, deal with it. If not, use the value."

| | JavaScript / Java | Go |
|---|---|---|
| How a function reports a problem | Throws | Returns an `error` |
| How you handle it | `try / catch` | `if err != nil` |
| Can you forget it? | Yes, and it goes up to the caller | Harder: if you store `err`, you must use it |

## Writing your own
`errors.New` makes a simple error. The error is always the **last** result.

```go
package main

import (
	"errors"
	"fmt"
)

func share(rupees, people int) (int, error) {
	if people == 0 {
		return 0, errors.New("no people to share with")
	}
	return rupees / people, nil
}

func main() {
	each, err := share(100, 4)
	fmt.Println(each, err)

	each, err = share(100, 0)
	fmt.Println(each, err)
}
```
```text
25 <nil>
0 no people to share with
```

- It worked: the real value and `nil`.
- It failed: a zero value and the error. Do not use the value then.

## The `value, ok` pattern
When the only question is "was it there?", Go uses a `bool`. By habit it is named `ok`. A map (key-value store) does this:

```go
package main

import "fmt"

func main() {
	stock := map[string]int{"pen": 0}

	n, ok := stock["pen"]
	fmt.Println(n, ok)

	n, ok = stock["ink"]
	fmt.Println(n, ok)
}
```
```text
0 true
0 false
```

Both give `0`, but only `ok` tells you that `ink` does not exist.

## Handing results on
If the types match, the results of one function can go directly into another call, or into a `return`.

```go
package main

import "fmt"

func size() (int, int) { return 3, 4 }

func area(w, h int) int { return w * h }

func main() {
	fmt.Println(area(size()))
}
```
```text
12
```

## When to use it
- A result and an error. This is the most common case.
- Two values that belong together, such as smallest and biggest.
- For four or more values, a [struct](../05-structures/01-structures.md) is easier to read.

## Common mistakes
- **Taking one value when two come back:**

```go error
package main

import "strconv"

func main() {
	n := strconv.Atoi("5")
	println(n)
}
```
```text
assignment mismatch: 1 variable but strconv.Atoi returns 2 values
```

- Storing `err` and not checking it: `declared and not used: err`.
- Returning too few values: `not enough return values`.
- Using two results inside a bigger expression: `multiple-value f() (value of type (int, int)) in single-value context`.
- Using the value before checking `err`.

## Quick practice
1. What does `err == nil` mean?
2. Where does the error stand in the list of results?
3. You need only the second value of `minMax`. What do you write?

<details><summary>Answers</summary>

1. Everything went well.
2. Last.
3. `_, big := minMax(9, 4)`. See [Blank Identifier](08-blank-identifier.md).

</details>

**One line to remember:** call, check `err`, then use the value.

---
← [Function Arguments](05-function-arguments.md) | [Section overview](README.md) · [Quick view](notes.md) | [Named Return Parameters](07-named-return-parameters.md) →
