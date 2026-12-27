# Splitting a Slice of Bytes
**Source:** https://www.geeksforgeeks.org/go-language/how-to-split-a-slice-of-bytes-in-golang/

> Notes are in my own words, with my own examples.

Splitting cuts one slice of bytes into several parts, at every place where a **separator** (such as a comma) stands.

> **The rule:** `bytes.Split(data, sep)` returns `[][]byte`, a list of parts. The separator itself is removed.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	row := []byte("Asha,20,Pune")
	parts := bytes.Split(row, []byte(","))

	fmt.Println(len(parts))
	fmt.Printf("%s\n", parts)
	fmt.Printf("%s\n", parts[2])
}
```

```text
3
[Asha 20 Pune]
Pune
```

Print with `%s`. `fmt.Println(parts)` would show the numbers of the bytes. The separator is also a `[]byte`, not a string.

For strings there are functions with the same names: [Splitting a String](../07-strings/05-split-a-string.md). This page looks at what matters for bytes.

## The functions

| Function | Result for `a,b,c` with `,` | Note |
|---|---|---|
| `Split(b, sep)` | `a` `b` `c` | All parts |
| `SplitN(b, sep, 2)` | `a` `b,c` | At most 2 parts, the last one keeps the rest |
| `SplitAfter(b, sep)` | `a,` `b,` `c` | Keeps the separator |
| `Cut(b, sep)` | `a` and `b,c` | Two parts and a yes/no |
| `Fields(b)` | (cuts at white space) | Many spaces count as one |
| `SplitSeq(b, sep)` | `a` `b` `c`, one at a time | For a `range` loop, no list is built |

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	b := []byte("a,b,c")
	comma := []byte(",")

	fmt.Printf("%q\n", bytes.SplitN(b, comma, 2))
	fmt.Printf("%q\n", bytes.SplitAfter(b, comma))
	fmt.Printf("%q\n", bytes.Fields([]byte("  go   is  fun ")))
}
```

```text
["a" "b,c"]
["a," "b," "c"]
["go" "is" "fun"]
```

## Only two parts: `Cut`
Use it for `key=value`. The third result says whether the separator was there.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	key, value, found := bytes.Cut([]byte("mode=dark=blue"), []byte("="))
	fmt.Printf("%s | %s | %v\n", key, value, found)

	key, value, found = bytes.Cut([]byte("mode"), []byte("="))
	fmt.Printf("%s | %s | %v\n", key, value, found)
}
```

```text
mode | dark=blue | true
mode |  | false
```

## Going through lines without a list
`bytes.Lines` (Go 1.24) gives one line at a time. Each line keeps its `\n`. For a big file this saves the memory of the list.

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	data := []byte("first\nsecond\nthird")

	for line := range bytes.Lines(data) {
		fmt.Printf("%q\n", line)
	}
	for part := range bytes.SplitSeq([]byte("x-y"), []byte("-")) {
		fmt.Printf("%s\n", part)
	}
}
```

```text
"first\n"
"second\n"
"third"
x
y
```

## Special cases

| Input | Separator | Parts |
|---|---|---|
| `a,,b` | `,` | 3: the middle one is empty |
| `,a` | `,` | 2: the first one is empty |
| `abc` | `,` | 1: the whole input |
| empty | `,` | 1: one empty part |
| `नम` | empty | 2: one for each character, not for each byte |

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	comma := []byte(",")
	fmt.Printf("%q\n", bytes.Split([]byte("a,,b"), comma))
	fmt.Println(len(bytes.Split([]byte(""), comma)))

	for _, p := range bytes.Split([]byte("नम"), nil) {
		fmt.Printf("%s %d bytes\n", p, len(p))
	}
}
```

```text
["a" "" "b"]
1
न 3 bytes
म 3 bytes
```

## The parts share memory with the original
No bytes are copied. Every part is a window onto the same array.

```
row     [ A | s | h | a | , | 2 | 0 ]
parts[0] └─────────────┘
parts[1]                     └─────┘
```

```go
package main

import (
	"bytes"
	"fmt"
)

func main() {
	row := []byte("ab,cd")
	parts := bytes.Split(row, []byte(","))
	parts[0][0] = 'X'
	fmt.Printf("%s\n", row)

	name := string(parts[1]) // a string is a real copy
	parts[1][0] = 'Y'
	fmt.Println(name)
}
```

```text
Xb,cd
cd
```

Want to keep one small part of a big file? Copy it with `bytes.Clone(part)` or `string(part)`. Otherwise the whole file stays in memory.

## When to use it
- Data that is already `[]byte`: files, network messages, log lines.
- For real CSV files use the `encoding/csv` package. It understands quotes, as in `"Pune, India"`.

## Common mistakes
- A string as the separator: `cannot use "," (untyped string constant) as []byte value in argument to bytes.Split`.
- Splitting text at `" "` when there may be several spaces. You get empty parts. Use `bytes.Fields`.
- Reading `parts[1]` without a check. If there was no separator, there is only `parts[0]`, and the program panics. Check `len(parts)` or use `Cut`.
- Changing a part and forgetting that the original changes too.

## Quick practice
1. How many parts does `bytes.Split([]byte("a--b"), []byte("-"))` give?
2. Which function fits `name=Asha` best?
3. Is `parts[0]` a copy?

<details><summary>Answers</summary>

1. Three: `a`, an empty part, `b`.
2. `bytes.Cut`.
3. No. It shares memory with the input.

</details>

**One line to remember:** `bytes.Split` gives windows onto the same bytes; `Cut` is the easy way for two parts.

---
← [Trimming a Slice of Bytes](11-trim-a-slice-of-bytes.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
