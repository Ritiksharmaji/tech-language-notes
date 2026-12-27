# Repeating a String
**Source:** https://www.geeksforgeeks.org/go-language/repeating-a-string-for-specific-number-of-times-in-golang/

> Notes are in my own words, with my own examples.

Repeating means: make one new string from the same text, written several times in a row.

> **The rule:** `strings.Repeat(s, n)` gives `s` written `n` times. `n` must not be negative.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println(strings.Repeat("ha", 3))
	fmt.Println(strings.Repeat("=", 20))
}
```

```text
hahaha
====================
```

It is like `"ha".repeat(3)` in JavaScript and Java. Python's `"ha" * 3` does not exist in Go.

## What do you get?

| Code | Result | Why |
|---|---|---|
| `Repeat("ab", 2)` | `abab` | Twice, with nothing between |
| `Repeat("ab", 1)` | `ab` | Once |
| `Repeat("ab", 0)` | empty | Zero times |
| `Repeat("", 5)` | empty | Nothing, five times |
| `Repeat("ab", -1)` | **panic** | A negative count has no meaning |

The length in bytes is `len(s) * n`.

## A negative count stops the program

```go error
package main

import (
	"fmt"
	"strings"
)

func main() {
	width := 5
	name := "Priyanka"
	fmt.Println(name + strings.Repeat(".", width-len(name)))
}
```

```text
panic: strings: negative Repeat count
```

Here `5 - 8` is `-3`. This happens easily when you calculate the count. Protect it with the built-in `max`:

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	width := 5
	for _, name := range []string{"Om", "Priyanka"} {
		dots := max(0, width-len(name))
		fmt.Println(name + strings.Repeat(".", dots) + "|")
	}
}
```

```text
Om...|
Priyanka|
```

## With a separator between
`Repeat` puts nothing between the copies. For `?, ?, ?` there are two easy ways:

```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func main() {
	a := strings.TrimSuffix(strings.Repeat("?, ", 3), ", ")
	b := strings.Join(slices.Repeat([]string{"?"}, 3), ", ")
	fmt.Println(a)
	fmt.Println(b)
}
```

```text
?, ?, ?
?, ?, ?
```

`slices.Repeat` (Go 1.23) repeats the elements of a **slice**.

## Hindi and accents: the width problem
`Repeat` copies whole strings, so no character is ever broken. But the **count** you calculate can be wrong, because `len` counts bytes:

```go
package main

import (
	"fmt"
	"strings"
	"unicode/utf8"
)

func main() {
	width := 8
	for _, s := range []string{"cafe", "café"} {
		byBytes := strings.Repeat(".", max(0, width-len(s)))
		byRunes := strings.Repeat(".", max(0, width-utf8.RuneCountInString(s)))
		fmt.Println(s+byBytes+"|", s+byRunes+"|")
	}
	fmt.Println(strings.Repeat("नमः ", 2))
}
```

```text
cafe....| cafe....|
café...| café....|
नमः नमः
```

With bytes, the `café` line is one dot too short. Counting runes fixes this for `é`. For Hindi even runes are not exact, because vowel signs are runes without a width of their own.

For simple columns you don't need `Repeat`: `fmt.Printf("%-8s|", s)` fills with spaces, and it counts runes.

## How else could you do it?

| Way | Use it? |
|---|---|
| `strings.Repeat(s, n)` | **Yes** |
| Loop with `strings.Builder` | Only if each piece is different |
| Loop with `s += x` | No, it copies the text again each time |

More on this: [Concatenating Strings](03-concatenate-strings.md).

## When to use it
- Lines and borders in terminal output.
- Indentation: `strings.Repeat("  ", level)`.
- Long test data: `strings.Repeat("a", 1000)`.

## Common mistakes
- `"ha" * 3`. Go cannot multiply a string.
- A calculated count below 0. Use `max(0, n)`.
- Taking the count from a user without a limit. A huge number needs huge memory.
- Forgetting the last separator: `Repeat("a,", 3)` gives `a,a,a,`.

## Quick practice
1. What is `strings.Repeat("-+", 2)`?
2. What is `len(strings.Repeat("é", 3))`, with `é` as one rune?
3. What happens with `strings.Repeat("a", -2)`?

<details><summary>Answers</summary>

1. `-+-+`.
2. 6. Each `é` takes 2 bytes.
3. The program panics.

</details>

**One line to remember:** `strings.Repeat(s, n)`, and never let `n` go below 0.

---
← [Checking If Characters Are Present](06-check-characters-present.md) | [Section overview](README.md) · [Quick view](notes.md) | [Finding the Index of a String](08-find-the-index.md) →
