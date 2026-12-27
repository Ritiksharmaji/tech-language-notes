# Trimming a Slice of Bytes
**Source:** https://www.geeksforgeeks.org/go-language/how-to-trim-a-slice-of-bytes-in-golang/

> Notes are in my own words, with my own examples.

Trimming removes unwanted bytes from the **start and end** of a slice. The middle is never touched.

> **The rule:** `bytes.TrimSpace(b)` removes spaces, tabs and line ends from both ends. For other characters use `bytes.Trim(b, "chars")`.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	line := []byte("  hello go \n")
	clean := bytes.TrimSpace(line)

	fmt.Printf("%q\n", clean)
	fmt.Println(len(line), len(clean))
}
```

```text
"hello go"
12 8
```

`%q` prints the text in quotes, so you can see spaces and `\n`.

The `bytes` functions have the same names as the ones for strings. This page looks at what is special for `[]byte`: **shared memory**. For more examples of the rules, see [Trimming a String](../07-strings/04-trim-a-string.md).

## The functions

| Function | Removes | From |
|---|---|---|
| `TrimSpace(b)` | White space | Both ends |
| `Trim(b, "*-")` | Any of these characters | Both ends |
| `TrimLeft(b, "*-")` | Any of these characters | Start |
| `TrimRight(b, "*-")` | Any of these characters | End |
| `TrimPrefix(b, p)` | One exact piece | Start |
| `TrimSuffix(b, s)` | One exact piece | End |
| `TrimFunc(b, f)` | Characters for which `f` says true | Both ends |

The second argument has two different types:
- `Trim`, `TrimLeft`, `TrimRight`: a **string** with a set of characters.
- `TrimPrefix`, `TrimSuffix`: a **`[]byte`**, the exact piece.

```go
package main

import (
	"bytes"
	"fmt"
	"unicode"
)

func main() {
	b := []byte("**-note-**")
	fmt.Printf("%s\n", bytes.Trim(b, "*-"))
	fmt.Printf("%s\n", bytes.TrimLeft(b, "*"))
	fmt.Printf("%s\n", bytes.TrimRight(b, "*"))

	file := []byte("report.csv")
	fmt.Printf("%s\n", bytes.TrimSuffix(file, []byte(".csv")))
	fmt.Printf("%s\n", bytes.TrimSuffix(file, []byte(".pdf"))) // not there: no change

	fmt.Printf("%s\n", bytes.TrimFunc([]byte("12room34"), unicode.IsDigit))
}
```

```text
note
-note-**
**-note-
report
report.csv
room
```

## The result is a window, not a copy
No bytes are moved. You get a new slice that starts later and ends earlier **in the same array**.

```
line    [ ' ' | ' ' | h | i | ' ' ]
                      ^^^^^
clean                 [ h | i ]      same memory
```

So a change in the trimmed slice is a change in the original:

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	line := []byte("  hi ")
	clean := bytes.TrimSpace(line)
	clean[0] = 'H'
	fmt.Printf("%q\n", line)

	clean = append(clean, '!') // there is room: writes over the last space
	fmt.Printf("%q\n", line)
}
```

```text
"  Hi "
"  Hi!"
```

Need it separate? Clone it: `bytes.Clone(bytes.TrimSpace(line))`.

| | `strings.TrimSpace` | `bytes.TrimSpace` |
|---|---|---|
| Works on | `string` | `[]byte` |
| Can the result change the original? | No, strings never change | **Yes**, the memory is shared |

## Text that is not English
The functions read the bytes as UTF-8 text, so they remove **whole characters**, not half of one. `।` is the Hindi full stop and takes 3 bytes.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	b := []byte("नमस्ते।।")
	t := bytes.Trim(b, "।")
	fmt.Printf("%s %d -> %d bytes\n", t, len(b), len(t))
}
```

```text
नमस्ते 24 -> 18 bytes
```

## When to use it
- Data that you already have as `[]byte`: a file from `os.ReadFile`, a line from a scanner, a request body.
- Before a check such as "is this line empty?": `len(bytes.TrimSpace(line)) == 0`.

If you have a `string`, use the `strings` package. Don't change the type only to trim.

## Common mistakes
- Not using the result. `bytes.TrimSpace(b)` alone leaves `b` as it was. Write `b = bytes.TrimSpace(b)`.
- Using `Trim` for an exact piece: `bytes.TrimRight([]byte("basic.csv"), ".csv")` gives `basi`, because it removes every `.`, `c`, `s`, `v` at the end. Use `TrimSuffix`.
- Changing or appending to the trimmed slice and damaging the original.
- Wrong type: `bytes.Trim(b, []byte(" "))` does not compile. The set is a string.

## Quick practice
1. What does `bytes.Trim([]byte("--a-b--"), "-")` give?
2. Which function removes exactly `"v"` from the start of `"v1.2"`?
3. Does trimming copy the bytes?

<details><summary>Answers</summary>

1. `a-b`. The `-` in the middle stays.
2. `bytes.TrimPrefix(b, []byte("v"))`.
3. No. The result looks at the same memory.

</details>

**One line to remember:** trimming cuts only the ends, and a trimmed `[]byte` still shares memory with the original.

---
← [Sorting a Slice of Ints](10-sort-a-slice-of-ints.md) | [Section overview](README.md) · [Quick view](notes.md) | [Splitting a Slice of Bytes](12-split-a-slice-of-bytes.md) →
