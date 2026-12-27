# Comparing Strings
**Source:** https://www.geeksforgeeks.org/go-language/different-ways-to-compare-strings-in-golang/

> Notes are in my own words, with my own examples.

Comparing strings answers two questions: are they **the same**, and which one comes **first**?

> **The rule:** use `==` for "same" and `<` or `>` for "order". No method is needed.

```go
package main

import "fmt"

func main() {
	a := "apple"
	b := "banana"

	fmt.Println(a == "apple", a != b)
	fmt.Println(a < b)
}
```

```text
true true
true
```

In Java, `==` on strings compares references and you need `equals`. In Go, as in JavaScript, `==` compares the text itself.

## The ways to compare

| You want | Use | Gives |
|---|---|---|
| Same or not | `a == b` | `true` / `false` |
| Before or after | `a < b`, `a > b` | `true` / `false` |
| Same, ignoring capital letters | `strings.EqualFold(a, b)` | `true` / `false` |
| Order as a number | `strings.Compare(a, b)` | -1, 0 or 1 |
| Same start or end | `strings.HasPrefix`, `strings.HasSuffix` | `true` / `false` |

## How the order works
Go compares **byte by byte** from the left. The first difference decides. If there is none, the shorter one comes first.

| a | b | `a < b` | Why |
|---|---|---|---|
| `"car"` | `"cat"` | Yes | `r` comes before `t` |
| `"car"` | `"cart"` | Yes | Same start, `a` is shorter |
| `"Zoo"` | `"apple"` | Yes | Capital letters have smaller numbers |
| `"10"` | `"9"` | Yes | Text, not numbers: `1` is before `9` |
| `"zebra"` | `"élan"` | Yes | `é` is a bigger number than `z` |

```go
package main

import "fmt"

func main() {
	fmt.Println("car" < "cat", "car" < "cart", "Zoo" < "apple")
	fmt.Println("10" < "9", "zebra" < "élan")
}
```

```text
true true true
true true
```

So this is **not** the order of a dictionary. For the correct order in a language there is a package outside the standard library: `golang.org/x/text/collate`.

## Ignoring capital letters

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println("Go" == "GO")
	fmt.Println(strings.EqualFold("Go", "GO"))
	fmt.Println(strings.EqualFold("CAFÉ", "café"))
	fmt.Println(strings.EqualFold("cafe", "café"))
}
```

```text
false
true
true
false
```

It ignores only the case. `e` and `é` are still different letters. It is also better than `strings.ToLower(a) == strings.ToLower(b)`, which may build two new strings first.

## `strings.Compare`, mostly for sorting
`slices.SortFunc` wants a function that returns a number, and this one fits:

```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func main() {
	fmt.Println(strings.Compare("a", "b"), strings.Compare("b", "b"), strings.Compare("c", "b"))

	names := []string{"ravi", "Neha", "asha"}
	slices.Sort(names)
	fmt.Println(names)

	slices.SortFunc(names, func(a, b string) int {
		return strings.Compare(strings.ToLower(a), strings.ToLower(b))
	})
	fmt.Println(names)
}
```

```text
-1 0 1
[Neha asha ravi]
[asha Neha ravi]
```

For a plain check, write `a < b`. The Go docs also call that clearer.

## Looks the same, but is not equal
`é` can be stored in two ways: as one rune, or as `e` plus an accent rune (`\u0301`). On the screen both look the same.

```go
package main

import "fmt"

func main() {
	one := "caf\u00e9"
	two := "cafe\u0301"

	fmt.Println(one == two)
	fmt.Println(len(one), len(two))
}
```

```text
false
5 6
```

`==` compares bytes, so the answer is `false`. If your text comes from many sources, bring it to one form first (**normalization**) with `golang.org/x/text/unicode/norm`. JavaScript has `s.normalize()` for this.

## When to use which
- Password hash, token, signature: **not** `==`, use `subtle.ConstantTimeCompare` from `crypto/subtle`.
- A command typed by a user (`yes`, `YES`): `strings.EqualFold`, after `strings.TrimSpace`.
- Numbers in text: convert with `strconv.Atoi` first, then compare.
- Everything else: `==`.

## Common mistakes
- `if strings.Compare(a, b) { }`. It returns a number: `non-boolean condition in if statement`.
- Comparing input that still has a line end: `"yes\n" == "yes"` is `false`. Trim first.
- Sorting numbers as text. `"10"` comes before `"9"`.
- Expecting `"a" < "B"` to be true. Small letters come after all capital letters.

## Quick practice
1. Is `"Go" < "go"` true?
2. What does `strings.EqualFold("Hi", "hI")` return?
3. What does `strings.Compare("b", "a")` return?

<details><summary>Answers</summary>

1. Yes. `G` is 71 and `g` is 103.
2. `true`.
3. 1.

</details>

**One line to remember:** `==` and `<` compare bytes; `EqualFold` ignores the case.

---
← [Strings](01-strings.md) | [Section overview](README.md) · [Quick view](notes.md) | [Concatenating Strings](03-concatenate-strings.md) →
