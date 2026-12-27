# Checking If Characters Are Present
**Source:** https://www.geeksforgeeks.org/go-language/check-if-the-given-characters-is-present-in-golang-string/

> Notes are in my own words, with my own examples.

This page answers a yes/no question: **is this character or text somewhere inside the string?**

> **The rule:** `strings.Contains` looks for a whole piece, `strings.ContainsRune` for one character, `strings.ContainsAny` for **at least one** character of a set.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "I like green tea"

	fmt.Println(strings.Contains(s, "green"))
	fmt.Println(strings.Contains(s, "coffee"))
}
```

```text
true
false
```

It is like `s.includes("green")` in JavaScript. You need the **position** too? See [Finding the Index of a String](08-find-the-index.md).

## The functions

| Function | Second argument | True when |
|---|---|---|
| `Contains(s, "tea")` | String | The whole piece is inside |
| `ContainsRune(s, 't')` | Rune, single quotes | This character is inside |
| `ContainsAny(s, "xyz")` | String used as a set | `x` **or** `y` **or** `z` is inside |
| `ContainsFunc(s, f)` | Function | `f` is true for at least one character |
| `HasPrefix(s, "I")` | String | `s` starts with it |
| `HasSuffix(s, "tea")` | String | `s` ends with it |

## `Contains` against `ContainsAny`

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "cab"
	fmt.Println(strings.Contains(s, "abc"))    // the piece "abc"? no
	fmt.Println(strings.ContainsAny(s, "abc")) // a or b or c? yes
	fmt.Println(strings.ContainsRune(s, 'b'))
}
```

```text
false
true
true
```

| `s` | `Contains(s, "ab")` | `ContainsAny(s, "ab")` | Why |
|---|---|---|---|
| `"cab"` | Yes | Yes | `ab` stands together |
| `"bca"` | **No** | Yes | `a` and `b` are there, but not as `ab` |
| `"xyz"` | No | No | Nothing found |

## Are **all** the characters there?
There is no ready function for this. Check each one:

```go
package main

import (
	"fmt"
	"strings"
)

func containsAll(s, chars string) bool {
	for _, r := range chars {
		if !strings.ContainsRune(s, r) {
			return false
		}
	}
	return true
}

func main() {
	fmt.Println(containsAll("bca", "ab"))
	fmt.Println(containsAll("bcd", "ab"))
}
```

```text
true
false
```

## A kind of character: `ContainsFunc`
Good for rules such as "a password needs a digit and a capital letter".

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

func main() {
	password := "Mango42"
	fmt.Println("digit: ", strings.ContainsFunc(password, unicode.IsDigit))
	fmt.Println("upper: ", strings.ContainsFunc(password, unicode.IsUpper))
	fmt.Println("space: ", strings.ContainsFunc(password, unicode.IsSpace))
}
```

```text
digit:  true
upper:  true
space:  false
```

## Ignoring capital letters
All these functions see `T` and `t` as different. Make both sides small first:

```go
strings.Contains(strings.ToLower(title), strings.ToLower(search))
```

## Hindi and accents
Runes work for every script. Two things to know:

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println(strings.ContainsRune("नमस्ते", 'म'))

	// कि is क plus a vowel sign, so क alone is found
	fmt.Println(strings.Contains("किताब", "क"))

	// é stored as one rune, or as e + accent
	fmt.Println(strings.Contains("cafe\u0301", "\u00e9"))
	fmt.Println(strings.Contains("cafe\u0301", "e"))
}
```

```text
true
true
false
true
```

- A letter with a vowel sign also "contains" the letter without it.
- The same `é` can be stored in two ways, and then the search finds nothing. See [Comparing Strings](02-compare-strings.md).

## When to use which
- A word or a piece → `Contains`
- "Is there any of `<>&`?" → `ContainsAny`
- "Is there any digit?" → `ContainsFunc`
- File ending `.pdf`, URL start `https://` → `HasSuffix`, `HasPrefix`
- A pattern, such as "3 digits, then a dash" → the `regexp` package

## Common mistakes
- `strings.Contains(s, 'a')`. `Contains` wants a string: use `"a"`, or `ContainsRune`.
- Using `ContainsAny(s, "tea")` to find the word "tea". It is true for any text with a `t`, an `e` or an `a`.
- The empty string: `strings.Contains(s, "")` is always `true`, but `strings.ContainsAny(s, "")` is always `false`.
- `strings.Index(s, "a") > 0` as a check. It misses position 0. Use `Contains`.

## Quick practice
1. `strings.ContainsAny("hello", "xyzo")`?
2. `strings.Contains("hello", "eo")`?
3. Which function checks that a name ends with `.go`?

<details><summary>Answers</summary>

1. `true`. The `o` is inside.
2. `false`. `e` and `o` don't stand together.
3. `strings.HasSuffix(name, ".go")`.

</details>

**One line to remember:** `Contains` = the whole piece, `ContainsAny` = one of the set is enough.

---
← [Splitting a String](05-split-a-string.md) | [Section overview](README.md) · [Quick view](notes.md) | [Repeating a String](07-repeat-a-string.md) →
