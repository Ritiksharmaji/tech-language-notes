# Operators
**Source:** https://www.geeksforgeeks.org/go-language/go-operators/

> Notes are in my own words, with my own examples.

An **operator** is a sign that does something with values: `+` adds, `>` compares, `&&` joins conditions.

> **The rule:** both sides must have the **same type** (the main exception is shifting bits).

```go
package main

import "fmt"

func main() {
	price, quantity := 45, 3
	total := price * quantity
	fmt.Println(total, total > 100, total%10)
}
```
```text
135 true 5
```

## 1. Arithmetic

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` | Add, or join text | `7 + 2` | 9 |
| `-` | Subtract | `7 - 2` | 5 |
| `*` | Multiply | `7 * 2` | 14 |
| `/` | Divide | `7 / 2` | **3** |
| `%` | Remainder | `7 % 2` | 1 |

```go
package main

import (
	"fmt"
	"math"
)

func main() {
	fmt.Println(7/2, 7.0/2)
	fmt.Println(-7/2, -7%2)
	fmt.Println(math.Pow(2, 5), math.Mod(7.5, 2))
}
```
```text
3 3.5
-3 -1
32 1.5
```

- Two whole numbers give a whole number. The part after the point is cut off.
- `%` works only with whole numbers. For decimals use `math.Mod`.
- There is no `**`. Use `math.Pow`.

### Divide by zero

| Code | Result |
|---|---|
| `1 / 0` in the code | Compile error: `invalid operation: division by zero` |
| `1 / n` when `n` is 0 (whole number) | The program stops: `integer divide by zero` |
| `1.0 / f` when `f` is 0.0 | `+Inf` (infinity), no error |

## 2. `++` and `--`
They add or take away 1. In Go they are a **full statement**, not a value, and stand only **after** the name.

```go error
package main

import "fmt"

func main() {
	i := 1
	j := i++
	fmt.Println(i, j)
}
```
```text
syntax error: unexpected ++ at end of statement
```

| | JavaScript | Go |
|---|---|---|
| `i++` on its own line | Yes | Yes |
| `j = i++` | Yes | **No** |
| `++i` | Yes | **No** |

## 3. Comparison
`==` `!=` `<` `<=` `>` `>=`. The answer is always a `bool`.

```go
package main

import "fmt"

func main() {
	fmt.Println(5 == 5, "ant" < "bee", "Z" < "a")
}
```
```text
true true true
```

- There is no `===`. Go's `==` is already strict: different types do not compile.
- Text is compared byte by byte. Capital letters come before small ones.
- Slices, maps and functions can only be compared with `nil`.

## 4. Logical

| Operator | True when |
|---|---|
| `a && b` | Both are true |
| `a \|\| b` | At least one is true |
| `!a` | `a` is false |

Go stops as soon as the answer is clear. This protects the second part:

```go
package main

import "fmt"

func main() {
	people := 0
	if people > 0 && 100/people > 10 {
		fmt.Println("big share")
	} else {
		fmt.Println("no division happened")
	}
}
```
```text
no division happened
```

In JavaScript `name || "guest"` gives a value. In Go `||` works only with `bool`.

## 5. Bits
These work on the single bits (0 and 1) of whole numbers. Take 12 = `1100` and 10 = `1010`.

| Operator | Bit is 1 when | Example | Result |
|---|---|---|---|
| `&` | Both are 1 | `12 & 10` | 8 (`1000`) |
| `\|` | One or both are 1 | `12 \| 10` | 14 (`1110`) |
| `^` | They differ | `12 ^ 10` | 6 (`0110`) |
| `&^` | Left is 1 and right is 0 | `12 &^ 10` | 4 (`0100`) |
| `<<` | Move left: × 2 each step | `3 << 2` | 12 |
| `>>` | Move right: ÷ 2 each step | `12 >> 2` | 3 |

```go
package main

import "fmt"

func main() {
	fmt.Println(12&10, 12|10, 12^10, 12&^10, 3<<2, 12>>2)
	fmt.Printf("%04b\n", 12&10)
	fmt.Println(^5)
}
```
```text
8 14 6 4 12 3
1000
-6
```

`&^` is special to Go. It **clears** bits. To flip all bits Go uses `^x`, not `~x`.

## 6. Assignment
`=` gives a value. The short forms calculate and store: `x += 5` means `x = x + 5`.

```go
package main

import "fmt"

func main() {
	points := 20
	points += 5
	points *= 2
	points %= 7
	fmt.Println(points)
}
```
```text
1
```

20 → 25 → 50 → 1. All arithmetic and bit operators have a short form.

## 7. Other signs

| Sign | Meaning | Page |
|---|---|---|
| `:=` | Make a variable | [Short declaration](11-short-variable-declaration.md) |
| `&x` | The address of `x` | [Pointers](../08-pointers/01-pointers.md) |
| `*p` | The value at that address | [Pointers](../08-pointers/01-pointers.md) |
| `<-` | Send to or receive from a channel | [Channels](../10-concurrency/05-channels.md) |

## Which one goes first?

| Order | Operators |
|---|---|
| 1 (first) | `*` `/` `%` `<<` `>>` `&` `&^` |
| 2 | `+` `-` `\|` `^` |
| 3 | `==` `!=` `<` `<=` `>` `>=` |
| 4 | `&&` |
| 5 (last) | `\|\|` |

The same level goes from left to right. If you must think about it, use brackets.

## Common mistakes
- Looking for `? :`. Go does not have it. Use [if/else](../03-control-statements/01-decision-making.md).
- `sum / count` with two `int` values for an average. Write `float64(sum) / float64(count)`.
- Using `^` for "power". `2 ^ 3` is 1, not 8.
- Mixing types: `invalid operation: a + b (mismatched types int and float64)`.

## Quick practice
1. What is `9 / 4`? And `9 % 4`?
2. Why is `j := i++` wrong?
3. What is `true || x > 5` if `x` is 1?

<details><summary>Answers</summary>

1. 2 and 1.
2. `i++` is a statement. It gives no value.
3. `true`. The second part is not even checked.

</details>

**One line to remember:** same type on both sides, and whole number ÷ whole number = whole number.

---
← [Rune](06-rune.md) | [Section overview](README.md) · [Quick view](notes.md) | [Scope of Variables](08-scope-of-variables.md) →
