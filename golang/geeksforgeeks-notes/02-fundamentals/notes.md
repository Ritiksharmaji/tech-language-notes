# Fundamentals — quick view
> Source topics: GeeksforGeeks Go tutorial, section 2. Notes are in my own words.

Names, types, variables, constants and operators on one page. Full notes are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Identifiers](01-identifiers.md) | Letters, digits, `_`; capital first letter = visible outside |
| 02 | [Keywords](02-keywords.md) | 25 words you cannot use as names |
| 03 | [Data Types](03-data-types.md) | `int`, `float64`, `string`, `bool`; never mixed by themselves |
| 04 | [Variables](04-variables.md) | Always a type, always a value |
| 05 | [Constants](05-constants.md) | Known before the program runs |
| 06 | [Rune](06-rune.md) | One character, stored as its number |
| 07 | [Operators](07-operators.md) | Same type on both sides |
| 08 | [Scope of Variables](08-scope-of-variables.md) | A name lives in the nearest `{ }` |
| 09 | [Type Conversion](09-type-conversion.md) | You write it: `float64(n)` |
| 10 | [var Keyword](10-var-keyword.md) | Works everywhere, with a type, a value or both |
| 11 | [Short Variable Declaration](11-short-variable-declaration.md) | `:=` in functions, one new name needed |
| 12 | [var vs :=](12-var-vs-short-declaration.md) | Value now → `:=`, else `var` |

## Make a variable

| Form | Inside a function | Package level | Value |
|---|---|---|---|
| `var n int` | Yes | Yes | 0 |
| `var n int = 5` | Yes | Yes | 5 |
| `var n = 5` | Yes | Yes | 5 |
| `n := 5` | Yes | **No** | 5 |
| `const n = 5` | Yes | Yes | 5, for ever |

## Types and zero values

| Type | For | Zero value |
|---|---|---|
| `int` | Counts | `0` |
| `float64` | Decimals | `0` |
| `string` | Text | `""` |
| `bool` | Yes/no | `false` |
| `byte` = `uint8` | Raw data | `0` |
| `rune` = `int32` | One character | `0` |
| Slice, map, pointer, function, channel, interface | | `nil` |

## Everything in one program

```go
package main

import (
	"fmt"
	"strconv"
)

const taxRate = 5

func main() {
	price, err := strconv.Atoi("240")
	if err != nil {
		fmt.Println(err)
		return
	}
	var total float64
	total = float64(price) + float64(price*taxRate)/100
	fmt.Println(total, 7/2, 7%2)

	word := "₹5"
	fmt.Println(len(word), len([]rune(word)))
}
```
```text
252 3 1
4 2
```

## Conversions

| I want | Use |
|---|---|
| `int` → `float64` | `float64(n)` |
| `float64` → `int` | `int(f)`, cuts the decimals |
| `"42"` → `42` | `strconv.Atoi(s)`, also gives an error |
| `42` → `"42"` | `strconv.Itoa(n)` |
| Text → characters | `[]rune(s)` |

## Quotes

| Written | Type |
|---|---|
| `"a"` | `string` |
| `'a'` | `rune` (97) |
| `` `a` `` | `string`, exactly as written |

## Go does not have

| Missing | Use |
|---|---|
| `undefined` | Zero values |
| `? :` | `if` / `else` |
| `===` | `==` is already strict |
| `++i`, `j = i++` | `i++` on its own line |
| `**` | `math.Pow` |
| "Truthy" values | `if n > 0` |
| `enum` | A type + `iota` |

## Mistakes to avoid
- `:=` in an inner block when you want to change the outer variable.
- `float64(a / b)` in place of `float64(a) / float64(b)`.
- `string(65)` is `"A"`, not `"65"`.
- Writing to a map made with only `var`: the program stops.
- `len(text)` counts bytes, not letters.
- An unused variable inside a function: `declared and not used`.

## Practice
1. Is `2nd` a valid name?
2. Is `nil` a keyword?
3. What is the zero value of a `string`?
4. What does `9 / 2` give?
5. `x := 1` is outside a function. What happens?
6. When is `a, b := 1, 2` allowed if `a` already exists?
7. What is `len("é")`?
8. Can a slice be a constant?
9. In `const ( A = iota; B; C )`, what is `C`?
10. How do you write the average of two `int` sums?

<details><summary>Answers</summary>

1. No. A digit comes first.
2. No. It is a predeclared name.
3. `""`.
4. 4.
5. Error: `non-declaration statement outside function body`.
6. When `b` is new in this block. In an inner block both are new.
7. 2.
8. No.
9. 2.
10. `float64(a+b) / 2`.

</details>
