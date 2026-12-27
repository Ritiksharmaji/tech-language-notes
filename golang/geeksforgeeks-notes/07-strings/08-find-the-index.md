# Finding the Index of a String
**Source:** https://www.geeksforgeeks.org/go-language/how-to-find-the-index-value-of-specified-string-in-golang/

> Notes are in my own words, with my own examples.

The **index** of a piece of text is the position where it starts. The first position is 0.

> **The rule:** `strings.Index(s, part)` gives the **byte** position of the first match, or **-1** if there is none.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "go is good"

	fmt.Println(strings.Index(s, "is"))
	fmt.Println(strings.Index(s, "go")) // the first one
	fmt.Println(strings.Index(s, "java"))
}
```

```text
3
0
-1
```

```
g  o     i  s     g  o  o  d
0  1  2  3  4  5  6  7  8  9
```

It is like `s.indexOf("is")` in JavaScript, also with -1. One difference: JavaScript counts UTF-16 units, Go counts bytes.

## The functions

| Function | Finds | `"go is good"` |
|---|---|---|
| `Index(s, "go")` | First match of a piece | 0 |
| `LastIndex(s, "go")` | Last match of a piece | 6 |
| `IndexByte(s, 's')` | First match of one byte | 4 |
| `IndexRune(s, 'd')` | First match of one character | 9 |
| `IndexAny(s, "xyzi")` | First character from a set | 3 |
| `IndexFunc(s, f)` | First character for which `f` is true | depends on `f` |

`LastIndexByte`, `LastIndexAny` and `LastIndexFunc` search from the end.

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

func main() {
	s := "go is good"
	fmt.Println(strings.LastIndex(s, "go"))
	fmt.Println(strings.IndexByte(s, 's'), strings.IndexRune(s, 'd'))
	fmt.Println(strings.IndexAny(s, "xyzi"))
	fmt.Println(strings.IndexFunc("room 42", unicode.IsDigit))
}
```

```text
6
4 9
3
5
```

## Always check for -1

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	for _, email := range []string{"asha@mail.com", "asha"} {
		i := strings.Index(email, "@")
		if i == -1 {
			fmt.Println(email, "has no @")
			continue
		}
		fmt.Println(email[:i], "at", email[i+1:])
	}
}
```

```text
asha at mail.com
asha has no @
```

Without the check, `email[:-1]` would panic. For this job [`strings.Cut`](05-split-a-string.md) is shorter:

```go
name, domain, found := strings.Cut(email, "@")
```

## Bytes, not letters
With text that is not English, the index can be bigger than you expect:

```go
package main

import (
	"fmt"
	"strings"
	"unicode/utf8"
)

func main() {
	s := "नमन go"
	i := strings.Index(s, "go")

	fmt.Println("byte index:", i)
	fmt.Println("rune index:", utf8.RuneCountInString(s[:i]))
	fmt.Println(s[i:]) // cutting with the byte index is right
}
```

```text
byte index: 10
rune index: 4
go
```

| You want to | Use |
|---|---|
| Cut the string: `s[i:]`, `s[:i]` | The **byte** index, as it is |
| Say "character number 5" | Count the runes before it: `utf8.RuneCountInString(s[:i])` |

So the byte index is not a fault. It is exactly what cutting needs.

## All positions
Search again behind each match. Remember to add what you already cut off.

```go
package main

import (
	"fmt"
	"strings"
)

func allIndexes(s, part string) []int {
	var found []int
	if part == "" {
		return found // avoids an endless loop
	}
	start := 0
	for {
		i := strings.Index(s[start:], part)
		if i == -1 {
			return found
		}
		found = append(found, start+i)
		start += i + len(part)
	}
}

func main() {
	fmt.Println(allIndexes("go is good, go!", "go"))
}
```

```text
[0 6 12]
```

Only need **how many**? Use [`strings.Count`](09-count-repeated-characters.md).

## When to use which
- Yes or no → `strings.Contains`, see [Checking If Characters Are Present](06-check-characters-present.md).
- Position → `Index`, `LastIndex`.
- Cut at a separator → `Cut`.
- File ending → `filepath.Ext(name)`, not `LastIndex(name, ".")`.
- Position in a **slice** → `slices.Index(list, value)`.

## Common mistakes
- `if strings.Index(s, "a") { }`. In JavaScript a number works there. In Go: `non-boolean condition in if statement`.
- `if strings.Index(s, "go") > 0`. It misses a match at position 0. Write `>= 0` or `!= -1`.
- Using -1 to cut: `slice bounds out of range [:-1]`.
- Thinking the index counts letters. It counts bytes.
- `strings.Index(s, "")` is 0, not -1. An empty piece is found at the start.

## Quick practice
1. `strings.Index("banana", "an")`?
2. `strings.LastIndex("banana", "an")`?
3. `strings.Index("éa", "a")`, with `é` as one rune?

<details><summary>Answers</summary>

1. 1.
2. 3.
3. 2. The `é` takes bytes 0 and 1.

</details>

**One line to remember:** `Index` gives a byte position, and -1 means "not found".

---
← [Repeating a String](07-repeat-a-string.md) | [Section overview](README.md) · [Quick view](notes.md) | [Counting Repeated Characters](09-count-repeated-characters.md) →
