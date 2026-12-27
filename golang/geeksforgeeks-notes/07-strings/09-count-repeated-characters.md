# Counting Repeated Characters
**Source:** https://www.geeksforgeeks.org/go-language/how-to-count-the-number-of-repeated-characters-in-a-golang-string/

> Notes are in my own words, with my own examples.

Two different jobs: count **one** character or piece, or count **every** character of the text.

> **The rule:** one piece → `strings.Count(s, "a")`. All characters → a `map[rune]int` filled in a `for range` loop.

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "banana"
	fmt.Println(strings.Count(s, "a"))
	fmt.Println(strings.Count(s, "na"))
	fmt.Println(strings.Count(s, "x"))
}
```

```text
3
2
0
```

## How `strings.Count` counts

| Code | Result | Why |
|---|---|---|
| `Count("banana", "a")` | 3 | Three times |
| `Count("banana", "ana")` | **1** | Matches don't overlap |
| `Count("Anna", "a")` | 1 | `A` is not `a` |
| `Count("go", "")` | 3 | Empty piece: number of runes + 1 |

**No overlap** means: after a match, the search goes on *behind* it.

```
b a n a n a
  └───┘          first "ana" found, go on behind it
        n a      no second "ana"
```

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	fmt.Println(strings.Count("banana", "ana"))
	fmt.Println(strings.Count("Anna", "a"))
	fmt.Println(strings.Count(strings.ToLower("Anna"), "a"))
	fmt.Println(strings.Count("go", ""))
}
```

```text
1
1
2
3
```

## Count every character
A **map** stores pairs: key → value, like a `Map` in JavaScript. Here the key is the character and the value is its count.

A missing key gives 0, so `counts[r]++` works from the first time.

```go
package main

import (
	"fmt"
	"maps"
	"slices"
)

func main() {
	counts := make(map[rune]int)
	for _, r := range "banana" {
		counts[r]++
	}

	for _, r := range slices.Sorted(maps.Keys(counts)) {
		fmt.Printf("%c = %d\n", r, counts[r])
	}
}
```

```text
a = 3
b = 1
n = 2
```

Why the sorting? `for r, n := range counts` gives the pairs in a **random order**, which can change on each run. `maps.Keys` hands out the keys, `slices.Sorted` puts them in order, and then the output is always the same.

## Only the repeated ones, most frequent first
Sort by count. If two counts are equal, sort by character, so the order is always fixed.

```go
package main

import (
	"cmp"
	"fmt"
	"maps"
	"slices"
)

func main() {
	counts := map[rune]int{}
	for _, r := range "mississippi" {
		counts[r]++
	}

	keys := slices.SortedFunc(maps.Keys(counts), func(a, b rune) int {
		return cmp.Or(
			cmp.Compare(counts[b], counts[a]), // bigger count first
			cmp.Compare(a, b),                 // then by character
		)
	})
	for _, r := range keys {
		if counts[r] > 1 {
			fmt.Printf("%c x%d\n", r, counts[r])
		}
	}
}
```

```text
i x4
s x4
p x2
```

`m` is missing, because it is there only once. `cmp.Or` returns the first value that is not 0.

## Hindi and accents: count runes, not bytes

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "नमन"

	byBytes := map[byte]int{}
	for i := range len(s) {
		byBytes[s[i]]++
	}
	byRunes := map[rune]int{}
	for _, r := range s {
		byRunes[r]++
	}

	fmt.Println("byte 224:", byBytes[224]) // no real character
	fmt.Println("न:", byRunes['न'], strings.Count(s, "न"))
}
```

```text
byte 224: 3
न: 2 2
```

Each of these letters starts with the byte 224. Counting bytes finds "224 three times", which means nothing to a reader.

Runes are better, but still not always what a reader sees: in `किताब` the vowel signs `ि` and `ा` are counted as separate characters. And an `é` stored as `e` + accent is counted as two. For names and prices this rarely matters; for exact letter counts in Hindi you need a package outside the standard library.

## When to use which

| Job | Use |
|---|---|
| How many commas in this line? | `strings.Count(s, ",")` |
| How many characters in total? | `utf8.RuneCountInString(s)` |
| How often is each character there? | `map[rune]int` |
| How often is each **word** there? | `strings.Fields` and a `map[string]int` |

## Common mistakes
- `strings.Count(s, 'a')`. It wants a string: `"a"`.
- Printing a map with `range` and expecting a fixed order. Sort the keys.
- `var counts map[rune]int` and then `counts[r]++`: `panic: assignment to entry in nil map`. Use `make` or `{}`.
- Looping with `s[i]` for text that is not English. That counts bytes.
- Expecting overlapping matches from `strings.Count`.

## Quick practice
1. `strings.Count("aaaa", "aa")`?
2. Which key type fits a map that counts characters?
3. How do you count `a` and `A` together?

<details><summary>Answers</summary>

1. 2. The matches don't overlap.
2. `rune`.
3. Use `strings.ToLower(s)` first, then count `"a"`.

</details>

**One line to remember:** `strings.Count` for one piece, `map[rune]int` for all, and sort the keys before printing.

---
← [Finding the Index of a String](08-find-the-index.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
