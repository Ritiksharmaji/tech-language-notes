# Trimming a String
**Source:** https://www.geeksforgeeks.org/go-language/how-to-trim-a-string-in-golang/

> Notes are in my own words, with my own examples.

Trimming removes unwanted characters from the **start and end** of a string. The middle stays.

> **The rule:** `strings.TrimSpace(s)` for white space, `strings.TrimPrefix` / `TrimSuffix` for one exact piece, `strings.Trim(s, "chars")` for a set of characters.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	input := "  hello  world \n"
	fmt.Printf("%q\n", strings.TrimSpace(input))
}
```

```text
"hello  world"
```

The two spaces in the middle are still there. The result is a new string; `input` did not change. `strings.TrimSpace(s)` is like `s.trim()` in JavaScript.

## The functions

| Function | Removes | From |
|---|---|---|
| `TrimSpace(s)` | Spaces, tabs, line ends | Both ends |
| `Trim(s, "xy")` | Every `x` and `y` | Both ends |
| `TrimLeft(s, "xy")` | Every `x` and `y` | Start |
| `TrimRight(s, "xy")` | Every `x` and `y` | End |
| `TrimPrefix(s, "xy")` | The piece `xy`, once | Start |
| `TrimSuffix(s, "xy")` | The piece `xy`, once | End |
| `TrimFunc(s, f)` | Characters for which `f` is true | Both ends |

## A set of characters
In `Trim`, the second argument is a **set**, not a word. The order does not matter: `"!?"` and `"?!"` are the same.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "?!what?!no!?"
	fmt.Println(strings.Trim(s, "!?"))
	fmt.Println(strings.TrimLeft(s, "!?"))
	fmt.Println(strings.TrimRight(s, "!?"))
}
```

```text
what?!no
what?!no!?
?!what?!no
```

It stops at the first character that is not in the set. So `?!` in the middle stays.

## Set or exact piece? The famous trap

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	file := "basic.csv"
	fmt.Println(strings.TrimRight(file, ".csv"))  // set of . c s v
	fmt.Println(strings.TrimSuffix(file, ".csv")) // exact ending

	fmt.Println(strings.TrimPrefix("v1.2", "v"))
	fmt.Println(strings.TrimPrefix("1.2", "v")) // not there: no change
}
```

```text
basi
basic
1.2
1.2
```

`TrimRight` also ate the `c` of `basic`, because `c` is in the set.

| Question | Function |
|---|---|
| "Remove **any of these** characters" | `Trim`, `TrimLeft`, `TrimRight` |
| "Remove **this exact** start or end" | `TrimPrefix`, `TrimSuffix` |

Want to know whether the prefix was there? `strings.CutPrefix` also returns a boolean:

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	token, ok := strings.CutPrefix("Bearer abc123", "Bearer ")
	fmt.Println(token, ok)

	token, ok = strings.CutPrefix("abc123", "Bearer ")
	fmt.Println(token, ok)
}
```

```text
abc123 true
abc123 false
```

## Your own rule: `TrimFunc`
Give it a function that says `true` for each character to remove. The `unicode` package has ready ones.

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

func main() {
	fmt.Println(strings.TrimFunc("123room45", unicode.IsDigit))
	fmt.Println(strings.TrimFunc("...ok!", func(r rune) bool {
		return !unicode.IsLetter(r)
	}))
}
```

```text
room
ok
```

## Hindi and accents
The functions work on **runes**, so a character of 2 or 3 bytes is removed as a whole.

```go
package main

import (
	"fmt"
	"strings"
	"unicode"
)

func main() {
	fmt.Println(strings.Trim("।।नमन।।", "।"))
	fmt.Println(strings.Trim("ééaé", "é"))

	// a vowel sign is not a letter for unicode.IsLetter
	notLetter := func(r rune) bool { return !unicode.IsLetter(r) }
	fmt.Println(strings.TrimFunc("पानी!", notLetter))
}
```

```text
नमन
a
पान
```

Look at the last line: `पानी` became `पान`. The sign `ी` is a **mark**, not a letter, so our rule removed it too. For such text keep marks as well: `!unicode.IsLetter(r) && !unicode.IsMark(r)`.

## When to use it
- User input and lines from a file: `TrimSpace` first, then check or compare.
- File endings and URL starts: `TrimSuffix`, `TrimPrefix`.
- Data in `[]byte`: the same functions exist in `bytes`, but the result shares memory. See [Trimming a Slice of Bytes](../06-arrays-and-slices/11-trim-a-slice-of-bytes.md).

## Common mistakes
- Not using the result. `strings.TrimSpace(s)` alone changes nothing. Write `s = strings.TrimSpace(s)`.
- `TrimRight(name, ".csv")` for a file ending. Use `TrimSuffix`.
- Expecting `TrimSpace` to fix double spaces in the middle. Use `strings.Join(strings.Fields(s), " ")`.
- Expecting `TrimSuffix` to remove a piece many times. It removes it once.

## Quick practice
1. What is `strings.Trim("xxaxbxx", "x")`?
2. What is `strings.TrimSuffix("a.go.go", ".go")`?
3. What is `strings.TrimLeft("banana", "ab")`?

<details><summary>Answers</summary>

1. `axb`.
2. `a.go`. Only one is removed.
3. `nana`. `b` and `a` are in the set, `n` is not.

</details>

**One line to remember:** `Trim` takes a set of characters; `TrimPrefix` and `TrimSuffix` take an exact piece.

---
← [Concatenating Strings](03-concatenate-strings.md) | [Section overview](README.md) · [Quick view](notes.md) | [Splitting a String](05-split-a-string.md) →
