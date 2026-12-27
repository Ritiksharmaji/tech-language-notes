# Strings
**Source:** https://www.geeksforgeeks.org/go-language/strings-in-golang/

> Notes are in my own words, with my own examples.

A **string** is text. Inside, Go stores it as a row of **bytes** that never changes.

> **The rule:** `len(s)` and `s[i]` count **bytes**. `for range` gives **characters** (runes).

```go
package main

import "fmt"

func main() {
	s := "Hello"

	fmt.Println(s, len(s))
	fmt.Println(s[1:4])
	fmt.Println(s[0], string(s[0])) // a byte is a number
}
```

```text
Hello 5
ell
72 H
```

Two words you need:
- **Byte**: a number from 0 to 255. Type `byte`.
- **Rune**: one Unicode character code, such as `'a'`, `'é'` or `'न'`. Type `rune`. See [Rune](../02-fundamentals/06-rune.md).

Go text is normally stored as **UTF-8**: an English letter takes 1 byte, other characters take 2, 3 or 4.

## Two ways to write a string

| Form | `\n` inside | Several lines? | Use it for |
|---|---|---|---|
| `"text"` | Means a new line | No | Normal text |
| `` `text` `` (raw) | Stays `\` and `n` | Yes | JSON, SQL, Windows paths, regex |

```go
package main

import "fmt"

func main() {
	fmt.Println("one\ntwo")
	fmt.Println(`C:\new
second line`)
}
```

```text
one
two
C:\new
second line
```

Single quotes are **not** for strings: `'a'` is a rune. Backticks look like JavaScript templates, but `${name}` does not work in them. Use `fmt.Sprintf("Hi %s", name)`.

## Bytes and runes: the same word, two counts

```go
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	for _, s := range []string{"cafe", "café", "नमन"} {
		fmt.Println(s, len(s), utf8.RuneCountInString(s))
	}
}
```

```text
cafe 4 4
café 5 4
नमन 9 3
```

| Text | Bytes: `len(s)` | Runes: `utf8.RuneCountInString(s)` |
|---|---|---|
| `cafe` | 4 | 4 |
| `café` | 5, because `é` takes 2 | 4 |
| `नमन` | 9, each letter takes 3 | 3 |

JavaScript's `length` counts a third thing, UTF-16 units. So the numbers there can differ again.

## Going through a string

```go
package main

import "fmt"

func main() {
	s := "aéन"

	for i, r := range s {
		fmt.Println(i, r, string(r))
	}
	fmt.Println([]byte(s))
}
```

```text
0 97 a
1 233 é
3 2344 न
[97 195 169 224 164 168]
```

The index jumps 0, 1, 3. It is the **byte position** where the character starts, not "character number 0, 1, 2".

```
byte      0     1     2     3     4     5
        +-----+-----+-----+-----+-----+-----+
        |  a  |     é     |        न        |
        +-----+-----+-----+-----+-----+-----+
```

## Get the n-th character
`s[1]` gives a byte, which may be only half of a character. Convert to `[]rune` first:

```go
package main

import "fmt"

func main() {
	s := "नमन"
	r := []rune(s)

	fmt.Println(string(r[1]), len(r))
	fmt.Printf("%q\n", s[0:2]) // cut inside a character: broken
}
```

```text
म 3
"\xe0\xa4"
```

## Even a rune is not always "one letter"
What a reader sees as one letter can be several runes. In Hindi, a vowel sign is its own rune: `कि` = `क` + `ि`.

```go
package main

import "fmt"

func main() {
	for _, r := range "किताब" {
		fmt.Printf("%q ", r)
	}
	fmt.Println(len([]rune("किताब")))
}
```

```text
'क' 'ि' 'त' 'ा' 'ब' 5
```

A reader sees 3 letters (कि, ता, ब), but there are 5 runes. The standard library has no function that counts letters as a reader sees them.

## Strings never change
You can give the variable a new string, but you cannot change one byte in it.

```go error
package main

import "fmt"

func main() {
	s := "cat"
	s[0] = 'b'
	fmt.Println(s)
}
```

```text
cannot assign to s[0] (neither addressable nor a map index expression)
```

Build a new string instead: `s = "b" + s[1:]`, or `strings.Replace(s, "c", "b", 1)`. JavaScript and Java strings never change either.

## Useful functions

| Job | Code | Page |
|---|---|---|
| Upper and lower case | `strings.ToUpper(s)`, `strings.ToLower(s)` | |
| Replace all | `strings.ReplaceAll(s, "a", "b")` | |
| Join two | `a + b` | [Concatenating](03-concatenate-strings.md) |
| Cut into parts | `strings.Split(s, ",")` | [Splitting](05-split-a-string.md) |
| Is it inside? | `strings.Contains(s, "x")` | [Checking](06-check-characters-present.md) |
| Text to number | `strconv.Atoi("42")` | [Type Conversion](../02-fundamentals/09-type-conversion.md) |

## Common mistakes
- Using `len(s)` as the number of letters. It counts bytes.
- Writing `'hello'`: `more than one character in rune literal`.
- `s == nil`. A string is never nil: `mismatched types string and untyped nil`. The empty string is `""`.
- `string(65)` for "65". It gives `A`, and `go vet` warns. Use `strconv.Itoa(65)`.

## Quick practice
1. What is `len("é")` when `é` is one character?
2. What type is `r` in `for _, r := range s`?
3. How do you get the first three characters of any text safely?

<details><summary>Answers</summary>

1. 2.
2. `rune`.
3. `string([]rune(s)[:3])`, if the text has at least three.

</details>

**One line to remember:** a string is bytes; use `range` or `[]rune` when you mean characters.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Comparing Strings](02-compare-strings.md) →
