# Named Return Parameters
**Source:** https://www.geeksforgeeks.org/go-language/named-return-parameters-in-golang/

> Notes are in my own words, with my own examples.

A **named return parameter** is a result that has a name, so it works like a variable inside the function.

> **The rule:** `(sum int, count int)` creates the variables for you with zero values, and `return` alone sends back what they hold.

```go
package main

import "fmt"

func rectangle(w, h int) (area int, border int) {
	area = w * h
	border = 2 * (w + h)
	return
}

func main() {
	a, b := rectangle(3, 4)
	fmt.Println("area:", a, "border:", b)
}
```
```text
area: 12 border: 14
```

- Use `=` in the body, not `:=`. The variables already exist.
- The caller does not see a difference. It may use any names.

## With names and without

| | Without names | With names |
|---|---|---|
| Written as | `(int, int)` | `(area int, border int)` |
| Variables made for you? | No | Yes, with zero values |
| `return` alone allowed? | No | Yes |
| `return x, y` allowed? | Yes | **Yes, also** |
| Same type written once? | No | Yes: `(area, border int)` |

## The naked return
`return` without values is named a **naked return**. It sends the current values.

```go
package main

import "fmt"

func grade(marks int) (result string, passed bool) {
	if marks < 35 {
		result = "fail"
		return // passed is still false
	}
	result, passed = "pass", true
	return
}

func main() {
	fmt.Println(grade(20))
	fmt.Println(grade(70))
}
```
```text
fail false
pass true
```

In a long function a naked return is hard to read. You must scroll up to see what goes out. Use it only in very short functions.

## You may still return values
Names plus a full `return` is often the clearest choice. The names explain the results, and the `return` line shows the values.

```go
package main

import (
	"errors"
	"fmt"
)

func divide(total, parts int) (each, left int, err error) {
	if parts == 0 {
		return 0, 0, errors.New("parts is zero")
	}
	return total / parts, total % parts, nil
}

func main() {
	fmt.Println(divide(17, 5))
	fmt.Println(divide(17, 0))
}
```
```text
3 2 <nil>
0 0 parts is zero
```

With only `(int, int, error)` a reader could not know which `int` is which.

## Named results and defer
This is the case where names are really **needed**. A function in `defer` runs after `return`, and it can still change a named result.

```go
package main

import "fmt"

func price(base int) (total int) {
	defer func() {
		total += 10 // delivery fee
	}()
	return base * 2
}

func main() {
	fmt.Println(price(50))
}
```
```text
110
```

`return base * 2` puts 100 into `total`. Then the deferred function adds 10. Without a name there would be nothing to change. More in [defer](09-defer.md).

## When to use names

| Situation | Names? |
|---|---|
| Two results of the same type | Yes, they explain which is which |
| A deferred function must change the result | Yes, needed |
| One clear result, such as `func area() int` | No |
| Only to avoid writing `return x` | No |

## Common mistakes
- **Hiding the result with `:=`.** Inside a block it makes a new variable with the same name:

```go error
package main

import "strconv"

func read(text string) (n int, err error) {
	if text != "" {
		n, err := strconv.Atoi(text)
		if err != nil {
			return
		}
		println(n)
	}
	return
}

func main() {
	read("5")
}
```
```text
result parameter n not in scope at return
result parameter err not in scope at return
```

Write `n, err = strconv.Atoi(text)` with `=`.

- Naming only some results. `(n int, error)` gives `syntax error: missing parameter type`. Name all or none.
- Using a parameter name again: `func f(a int) (a int)` gives `a redeclared in this block`.
- Forgetting the last `return`. It is needed even with names: `missing return`.

## Quick practice
1. `func f() (n int) { return }`. What comes back?
2. `func f() (n int) { n = 3; return 8 }`. What comes back?
3. Must the caller use the same names?

<details><summary>Answers</summary>

1. `0`, the zero value of `int`.
2. `8`. `return 8` puts 8 into `n`.
3. No.

</details>

**One line to remember:** named results are ready-made variables; name them to explain, not to save typing.

---
← [Returning Multiple Values](06-multiple-return-values.md) | [Section overview](README.md) · [Quick view](notes.md) | [Blank Identifier (_)](08-blank-identifier.md) →
