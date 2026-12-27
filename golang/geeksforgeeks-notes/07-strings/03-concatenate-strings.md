# Concatenating Strings
**Source:** https://www.geeksforgeeks.org/go-language/different-ways-to-concatenate-two-strings-in-golang/

> Notes are in my own words, with my own examples.

To **concatenate** means to put strings together, one after the other.

> **The rule:** a few strings → `+`. A list → `strings.Join`. Many pieces in a loop → `strings.Builder`.

```go
package main

import "fmt"

func main() {
	first := "Asha"
	last := "Rao"

	full := first + " " + last
	full += "!"
	fmt.Println(full)
}
```

```text
Asha Rao!
```

`+` adds no space. You must write it yourself.

## The ways

| Way | Best for | Example |
|---|---|---|
| `a + b` | A few strings | `"Hi " + name` |
| `s += b` | Adding once or twice | `s += "!"` |
| `strings.Join(list, sep)` | A slice of strings | `strings.Join(days, ", ")` |
| `fmt.Sprintf` | Mixing text and other types | `fmt.Sprintf("%s is %d", name, age)` |
| `strings.Builder` | Many pieces, loops | `b.WriteString("x")` |

### `strings.Join`: a list with something between

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	days := []string{"Mon", "Tue", "Wed"}
	fmt.Println(strings.Join(days, " - "))
	fmt.Println(strings.Join(days, ""))
}
```

```text
Mon - Tue - Wed
MonTueWed
```

The same as `days.join(" - ")` in JavaScript. The separator comes only **between** the items, not at the end.

### `fmt.Sprintf`: text with numbers
Go does not turn a number into text by itself.

```go error
package main

import "fmt"

func main() {
	age := 20
	fmt.Println("Age: " + age)
}
```

```text
invalid operation: "Age: " + age (mismatched types untyped string and int)
```

Two correct ways:

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	name, age := "Asha", 20
	fmt.Println(fmt.Sprintf("%s is %d", name, age))
	fmt.Println("Age: " + strconv.Itoa(age))
}
```

```text
Asha is 20
Age: 20
```

`Sprintf` **returns** the string. `Printf` prints it. In real code you would print directly with `Printf`; here we only show the result.

### `strings.Builder`: many pieces
A builder collects pieces in one growing buffer. Call `String()` at the end.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	var b strings.Builder // ready to use

	for i := range 4 {
		fmt.Fprintf(&b, "%d,", i)
	}
	b.WriteString("done")
	b.WriteRune('✓')
	b.WriteByte('.')

	fmt.Println(b.String())
}
```

```text
0,1,2,3,done✓.
```

## Why not `+=` in a big loop?
A string cannot change. So each `s += x` makes a **new** string and copies all the old text again.

```
"a"  ->  "ab"  ->  "abc"  ->  "abcd"
 1        2         3          4        letters written: 10 for a text of 4
```

For 5 pieces nobody notices. For 10,000 pieces it copies the text again and again. A builder writes each piece into the buffer and copies only when the buffer must grow.

Java has the same rule: use `StringBuilder` in loops.

## Text that is not English
Joining is safe for every language, because Go puts whole strings together. One surprise: an accent rune sticks to the letter before it.

```go
package main

import "fmt"

func main() {
	fmt.Println("नमस्ते" + ", " + "José")

	s := "e" + "\u0301" // letter + accent
	fmt.Println(s, len([]rune(s)))
}
```

```text
नमस्ते, José
é 2
```

You see one letter, but the string has 2 runes.

## Which one should I choose?

| Situation | Choose |
|---|---|
| Name + last name | `+` |
| Ids `["1", "2"]` to `1,2` | `strings.Join` |
| "Asha is 20" | `fmt.Sprintf` |
| Building a report line by line | `strings.Builder` |
| Same text many times | `strings.Repeat`, see [Repeating a String](07-repeat-a-string.md) |
| File paths | `filepath.Join`, it adds the right `/` or `\` |

## Common mistakes
- `"a" + 'b'`: `'b'` is a rune, not a string. Write `"a" + "b"`.
- `"Age: " + string(age)`. For 65 it gives `Age: A`. Use `strconv.Itoa`.
- Building SQL with `+` from user input. That opens the door to SQL injection. Use query parameters.
- Copying a `strings.Builder` after writing to it. Pass `&b`, a pointer.

## Quick practice
1. What does `strings.Join([]string{"a"}, ",")` give?
2. Which way fits 50,000 small pieces?
3. Why does `"No. " + 7` not compile?

<details><summary>Answers</summary>

1. `a`. With one item there is nothing to separate.
2. `strings.Builder`.
3. 7 is a number, and Go does not convert it to text by itself.

</details>

**One line to remember:** `+` for a few, `Join` for a list, `Builder` for a loop.

---
← [Comparing Strings](02-compare-strings.md) | [Section overview](README.md) · [Quick view](notes.md) | [Trimming a String](04-trim-a-string.md) →
