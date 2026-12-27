# Data Types
**Source:** https://www.geeksforgeeks.org/go-language/data-types-in-go/

> Notes are in my own words, with my own examples.

A **data type** says what a value is (number, text, yes/no) and what you can do with it.

> **The rule:** every variable has **one type for its whole life**, and Go does not mix types for you.

```go
package main

import "fmt"

func main() {
	pages := 320
	price := 249.5
	title := "Go Basics"
	inStock := true

	fmt.Printf("%T %T %T %T\n", pages, price, title, inStock)
}
```
```text
int float64 string bool
```

`%T` prints the type. Go chose these types from the values.

## The four families

| Family | Meaning | Examples |
|---|---|---|
| **Basic** | One simple value | `int`, `float64`, `bool`, `string` |
| **Group** | Many values together | array, `struct` |
| **Reference** | Points to data stored elsewhere | slice, map, pointer, function, channel |
| **Interface** | "Anything with these methods" | `error`, `any` |

This page is about the **basic** types. The others have their own sections.

## 1. Whole numbers (integers)

| Type | Size | From | To |
|---|---|---|---|
| `int8` | 8 bits | -128 | 127 |
| `int16` | 16 bits | -32768 | 32767 |
| `int32` | 32 bits | about -2.1 billion | about 2.1 billion |
| `int64` | 64 bits | about -9.2 × 10¹⁸ | about 9.2 × 10¹⁸ |
| `uint8` | 8 bits | 0 | 255 |
| `uint16` | 16 bits | 0 | 65535 |
| `uint32` | 32 bits | 0 | about 4.2 billion |
| `uint64` | 64 bits | 0 | about 18.4 × 10¹⁸ |

- The `u` means **unsigned**: no negative numbers.
- `int` and `uint` have 32 or 64 bits, depending on the computer. On today's computers it is almost always 64.
- `byte` is another name for `uint8`. `rune` is another name for `int32`, used for one character. See [Rune](06-rune.md).
- `uintptr` holds a memory address as a number. You will almost never need it.

**Normal choice: `int`.**

### Too big: two different results
If the compiler can see the problem, you get an error:

```go error
package main

import "fmt"

func main() {
	var age int8 = 200
	fmt.Println(age)
}
```
```text
cannot use 200 (untyped int constant) as int8 value in variable declaration (overflows)
```

While the program runs there is **no error**. The number goes around, like an old car counter:

```go
package main

import "fmt"

func main() {
	var small int8 = 127
	small++
	fmt.Println(small)

	var count uint8 = 0
	count--
	fmt.Println(count)
}
```
```text
-128
255
```

This is called **overflow**. Java does the same.

## 2. Decimal numbers (floats)

| Type | Correct digits | Use |
|---|---|---|
| `float64` | About 15 | **Normal choice**. The same as `number` in JavaScript |
| `float32` | About 6 | Only to save memory |

```go
package main

import "fmt"

func main() {
	a, b := 0.1, 0.2
	fmt.Println(a + b)
	fmt.Println(7/2, 7.0/2)
}
```
```text
0.30000000000000004
3 3.5
```

- `0.1 + 0.2` is not exact, as in JavaScript. For money, store paise or cents in an `int`.
- `7/2` is `3`: two whole numbers give a whole number.

## 3. Complex numbers
A complex number has two parts, real and imaginary. It is for maths and signals; most programs never use it.

```go
package main

import "fmt"

func main() {
	c := 3 + 4i
	fmt.Println(real(c), imag(c))
	fmt.Printf("%T\n", c)
}
```
```text
3 4
complex128
```

The two types are `complex64` and `complex128`.

## 4. Yes or no (`bool`)
Only `true` and `false`. There is **no "truthy"**: a number or a text is never a condition.

```go error
package main

import "fmt"

func main() {
	items := 3
	if items {
		fmt.Println("cart has items")
	}
}
```
```text
non-boolean condition in if statement
```

Write `if items > 0`.

## 5. Text (`string`)

```go
package main

import "fmt"

func main() {
	city := "Pune"
	fmt.Println(city, len(city))
	fmt.Println(city + "!")
	fmt.Println(len("é"))
}
```
```text
Pune 4
Pune!
2
```

- Text goes in `"double quotes"` or in `` `backquotes` `` (for many lines).
- You cannot change one letter inside a string. You make a new string.
- `len` counts **bytes**, not letters. `é` needs 2 bytes. More in [Strings](../07-strings/01-strings.md).

## Which type do I take?

| Value | Type |
|---|---|
| Count, age, index | `int` |
| Weight, average | `float64` |
| Money | `int` (in the smallest unit) |
| Name, phone number | `string` |
| On/off | `bool` |
| Raw file data | `[]byte` |

## Common mistakes
- `int + float64`: `invalid operation: a + b (mismatched types int and float64)`. [Convert](09-type-conversion.md) one first.
- Expecting `7/2` to be `3.5`.
- Using `uint` "because it is never negative". `0 - 1` then becomes a huge number.
- Storing a phone number as a number. The first zero is lost.

## Quick practice
1. What is the type of `x := 5.0`?
2. A `uint8` is 255 and you add 1. What now?
3. Is `if "yes" { }` allowed?

<details><summary>Answers</summary>

1. `float64`.
2. It becomes 0.
3. No. A condition must be a `bool`.

</details>

**One line to remember:** `int`, `float64`, `string` and `bool` are enough for most work, and they never mix by themselves.

---
← [Keywords](02-keywords.md) | [Section overview](README.md) · [Quick view](notes.md) | [Variables](04-variables.md) →
