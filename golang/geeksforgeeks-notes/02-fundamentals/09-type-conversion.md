# Type Conversion
**Source:** https://www.geeksforgeeks.org/go-language/type-casting-or-type-conversion-in-golang/

> Notes are in my own words, with my own examples.

**Type conversion** makes a new value of another type from a value you have.

> **The rule:** Go converts **nothing** by itself. You write `T(value)`, for example `float64(n)`.

```go
package main

import "fmt"

func main() {
	marks := 455
	subjects := 6
	average := float64(marks) / float64(subjects)
	fmt.Printf("%.2f\n", average)
}
```
```text
75.83
```

Without the conversion, `marks / subjects` is `75`. And mixing the types does not compile:

```go error
package main

import "fmt"

func main() {
	hours := 3
	rate := 120.5
	fmt.Println(hours * rate)
}
```
```text
invalid operation: hours * rate (mismatched types int and float64)
```

## Compared with what you know

| | JavaScript | Java | Go |
|---|---|---|---|
| `int` + `double` | Only one number type | Automatic | **You** convert |
| Text + number | `"5" + 1` is `"51"` | `"51"` | Error |
| How to write it | `Number(x)` | `(int) x` | `int(x)` |

The Go docs say "conversion". "Type casting" means the same here.

## Which conversions are allowed?

| From → to | OK? | What happens |
|---|---|---|
| `int` → `float64` | Yes | Very large numbers can lose exactness |
| `float64` → `int` | Yes | The part after the point is **cut off** |
| `int64` → `int8` | Yes | Can give a wrong number if it does not fit |
| `string` ↔ `[]byte` | Yes | The bytes of the text |
| `string` ↔ `[]rune` | Yes | The characters of the text |
| `int` → `string` | Yes, but | Gives a **character**, not digits |
| `string` → `int` | **No** | Use `strconv.Atoi` |
| `bool` ↔ `int` | **No** | Use `if` |

## 1. Number to number

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	price, change := 9.99, -9.99
	fmt.Println(int(price), int(change))
	fmt.Println(int(math.Round(price)))

	big := 300
	fmt.Println(int8(big), uint8(big))
}
```
```text
9 -9
10
44 44
```

- `int()` cuts. It does not round. Use `math.Round` first to round.
- 300 does not fit in 8 bits. Go keeps only the last 8 bits: 300 - 256 = 44. **No error, no warning.**

With a fixed number in the code, the compiler does complain: `int(2.5)` gives `cannot convert 2.5 (untyped float constant) to type int`, and adds `(truncated)`.

## 2. Text to number: `strconv`
The package `strconv` ("string convert") reads numbers from text. The text can be wrong, so you also get an **error**.

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	n, err := strconv.Atoi("42")
	fmt.Println(n+1, err)

	_, err = strconv.Atoi("42kg")
	fmt.Println(err)

	f, _ := strconv.ParseFloat("3.75", 64)
	ok, _ := strconv.ParseBool("true")
	fmt.Println(f, ok)
}
```
```text
43 <nil>
strconv.Atoi: parsing "42kg": invalid syntax
3.75 true
```

JavaScript's `parseInt("42kg")` gives 42. Go refuses. In real code check `err`; `_` throws it away and is only for short examples.

## 3. Number to text

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	room := 65
	a := strconv.Itoa(room)
	b := fmt.Sprintf("Room %d", room)
	c := string(rune(room))
	fmt.Println(a, b, c)
}
```
```text
65 Room 65 A
```

`string(rune(65))` is the **character** number 65, which is `A`. For digits use `strconv.Itoa` or `fmt.Sprintf`.

| I want | Use |
|---|---|
| `"42"` → `42` | `strconv.Atoi` |
| `42` → `"42"` | `strconv.Itoa` |
| `"3.5"` → `3.5` | `strconv.ParseFloat(s, 64)` |
| Any value in a sentence | `fmt.Sprintf` |

## 4. Text to bytes or runes

```go
package main

import "fmt"

func main() {
	word := "né"
	fmt.Println([]byte(word))
	fmt.Println([]rune(word))
	fmt.Println(string([]rune{110, 233}))
}
```
```text
[110 195 169]
[110 233]
né
```

`é` is 2 bytes but 1 rune. See [Rune](06-rune.md).

## 5. Your own types
A new type with the same basic type also needs a conversion. This stops you from mixing things by mistake.

```go
package main

import "fmt"

type rupees int
type paise int

func main() {
	bill := rupees(12)
	small := paise(bill * 100)
	fmt.Println(small)
}
```
```text
1200
```

`bill + small` would not compile, although both are `int` underneath.

## Fixed numbers need no conversion
In `rate * 2`, the `2` has no fixed type, so it fits. See [Constants](05-constants.md).

## Not the same: type assertion
`v.(int)` takes the real value out of an `any`. That is not a conversion. See [Interfaces](../09-interfaces/01-interfaces.md).

## Common mistakes
- `float64(a / b)`. The division is already done with whole numbers. Write `float64(a) / float64(b)`.
- `string(n)` to print a number. `go vet` warns about this.
- Making a number smaller (`int` → `int8`) without checking its size.
- Forgetting that `Atoi` returns two values: `assignment mismatch: 1 variable but strconv.Atoi returns 2 values`.

## Quick practice
1. What is `int(7.9)`?
2. How do you change `"15"` to a number?
3. What is `float64(5 / 2)` when both are `int` variables?

<details><summary>Answers</summary>

1. With a variable that holds 7.9: `7`. Written directly it is a compile error.
2. `strconv.Atoi("15")`.
3. `2`. The division happens first.

</details>

**One line to remember:** you write every conversion, and text ↔ number goes through `strconv`.

---
← [Scope of Variables](08-scope-of-variables.md) | [Section overview](README.md) · [Quick view](notes.md) | [var Keyword](10-var-keyword.md) →
