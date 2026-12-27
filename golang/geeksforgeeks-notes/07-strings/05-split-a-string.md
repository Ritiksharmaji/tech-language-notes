# Splitting a String
**Source:** https://www.geeksforgeeks.org/go-language/how-to-split-a-string-in-golang/

> Notes are in my own words, with my own examples.

Splitting cuts one string into a slice of smaller strings, at each **separator**.

> **The rule:** `strings.Split(s, ",")` for a fixed separator, `strings.Fields(s)` for words, `strings.Cut(s, "=")` for exactly two parts.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	parts := strings.Split("red,green,blue", ",")

	fmt.Println(len(parts), parts[1])
	fmt.Printf("%q\n", parts)
}
```

```text
3 green
["red" "green" "blue"]
```

The result is a `[]string`. `%q` shows each part in quotes, so empty parts are easy to see.

## The functions

| Function | Use it for | `"a-b-c"` with `"-"` |
|---|---|---|
| `Split(s, sep)` | All parts | `a` `b` `c` |
| `SplitN(s, sep, 2)` | At most n parts | `a` `b-c` |
| `SplitAfter(s, sep)` | Keep the separator | `a-` `b-` `c` |
| `Cut(s, sep)` | Two parts | `a` and `b-c`, `true` |
| `Fields(s)` | Words between white space | |
| `FieldsFunc(s, f)` | Several separators | |
| `SplitSeq(s, sep)` | A `range` loop without a list (Go 1.24) | `a`, `b`, `c` |

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Printf("%q\n", strings.SplitN("a-b-c", "-", 2))
	fmt.Printf("%q\n", strings.SplitAfter("a-b-c", "-"))

	for part := range strings.SplitSeq("a-b-c", "-") {
		fmt.Print(part, " ")
	}
	fmt.Println()
}
```

```text
["a" "b-c"]
["a-" "b-" "c"]
a b c
```

In JavaScript, `"a-b-c".split("-", 2)` gives `["a", "b"]` and throws the rest away. Go's `SplitN` **keeps** the rest in the last part.

## Words: `Fields`, not `Split`

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := " go  is fun "
	fmt.Printf("%q\n", strings.Split(s, " "))
	fmt.Printf("%q\n", strings.Fields(s))
}
```

```text
["" "go" "" "is" "fun" ""]
["go" "is" "fun"]
```

`Split` cuts at **every** space, so it finds empty parts. `Fields` treats many spaces, tabs and line ends as one gap.

## Two parts: `Cut`

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	key, value, found := strings.Cut("color=blue", "=")
	fmt.Println(key, value, found)

	key, value, found = strings.Cut("color", "=")
	fmt.Printf("%q %q %v\n", key, value, found)
}
```

```text
color blue true
"color" "" false
```

It never panics, unlike `parts[1]` on a missing part. It cuts at the **first** separator. For the last one, Go 1.27 added `strings.CutLast`.

## Several separators: `FieldsFunc`
The function says `true` for each character that separates.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	words := strings.FieldsFunc("tea, milk;sugar", func(r rune) bool {
		return r == ',' || r == ';' || r == ' '
	})
	fmt.Printf("%q\n", words)
}
```

```text
["tea" "milk" "sugar"]
```

## Special cases

| Code | Result | Length |
|---|---|---|
| `Split("a,,b", ",")` | `["a" "" "b"]` | 3 |
| `Split("a,", ",")` | `["a" ""]` | 2 |
| `Split("abc", ",")` | `["abc"]` | 1 |
| `Split("", ",")` | `[""]` | **1**, not 0 |
| `Fields("   ")` | `[]` | 0 |

## Into characters: be honest about Unicode
With an empty separator, `Split` cuts after each **rune**, not after each byte:

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Printf("%q\n", strings.Split("café", ""))
	fmt.Println(len(strings.Split("हिंदी", "")), len("हिंदी"))
	for _, r := range "हिंदी" {
		fmt.Printf("%U ", r)
	}
	fmt.Println()
}
```

```text
["c" "a" "f" "é"]
5 15
U+0939 U+093F U+0902 U+0926 U+0940
```

`हिंदी` has 15 bytes and 5 runes, but a reader sees 2 letters: `हिं` and `दी`. The vowel signs and the nasal dot are separate runes. So cutting Hindi into runes breaks letters apart. Cutting at a **separator** such as a space or comma is always safe.

## When to use which
- Settings line `key=value` → `Cut`
- Sentence into words → `Fields`
- Simple list `a,b,c` → `Split`
- Lines of a text → `strings.Lines` or `bufio.Scanner`
- Real CSV with quotes → the `encoding/csv` package

## Common mistakes
- Thinking `Split("", ",")` is empty. It has one empty part. Check `s == ""` first.
- Reading `parts[1]` without checking `len(parts)`. It can panic: `index out of range [1] with length 1`.
- `strings.Split(s, ',')`. Single quotes make a rune. Use `","`.
- Spaces after the comma: `Split("a, b", ",")` gives `"a"` and `" b"`. Use `", "` or trim each part.

## Quick practice
1. How many parts has `strings.Split("a--b", "-")`?
2. What does `strings.Fields("  hi  ")` give?
3. `strings.Cut("a=b=c", "=")` gives which two parts?

<details><summary>Answers</summary>

1. 3: `a`, an empty part, `b`.
2. `["hi"]`.
3. `a` and `b=c`.

</details>

**One line to remember:** `Split` for separators, `Fields` for words, `Cut` for two parts.

---
← [Trimming a String](04-trim-a-string.md) | [Section overview](README.md) · [Quick view](notes.md) | [Checking If Characters Are Present](06-check-characters-present.md) →
