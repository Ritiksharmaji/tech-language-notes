# Slice Composite Literal
**Source:** https://www.geeksforgeeks.org/go-language/slice-composite-literal-in-go/

> Notes are in my own words, with my own examples.

A **composite literal** is a value written directly in the code with its type and `{ }`. For a slice it is: `[]type{values}`.

> **The rule:** `[]int{1, 2, 3}` makes the array underneath and gives you a slice of it, in one step.

```go
package main

import "fmt"

func main() {
	prices := []int{120, 80, 45}
	names := []string{"book", "pen", "ruler"}

	fmt.Println(prices, len(prices), cap(prices))
	fmt.Println(names)
}
```

```text
[120 80 45] 3 3
[book pen ruler]
```

The parts:

```
[]int   {120, 80, 45}
  |          |
 type     the elements       length = capacity = 3
```

JavaScript writes `[120, 80, 45]`. Go also wants the type in front, and uses `{ }`.

## Slice literal or array literal?
One small thing in the brackets decides.

| Code | Kind | Can it grow? |
|---|---|---|
| `[]int{1, 2}` | Slice | Yes |
| `[2]int{1, 2}` | Array | No |
| `[...]int{1, 2}` | Array, Go counts the length | No |

## Forms of a slice literal

| Form | Example | Result |
|---|---|---|
| Plain | `[]int{4, 5}` | `[4 5]` |
| Empty | `[]int{}` | `[]`, length 0, not nil |
| With an index | `[]int{2: 7}` | `[0 0 7]` |
| Slice of slices | `[][]int{{1}, {2, 3}}` | `[[1] [2 3]]` |
| Slice of structs | `[]User{{"Asha", 20}}` | `[{Asha 20}]` |

### With an index
`index: value` says where the value goes. The next value without an index goes one place further. Skipped places get the zero value.

```go
package main

import "fmt"

func main() {
	s := []int{1, 4: 50, 60}
	fmt.Println(s, len(s))

	const (
		Red = iota // iota counts: 0, 1, 2
		Green
		Blue
	)
	names := []string{Red: "red", Green: "green", Blue: "blue"}
	fmt.Println(names[Green])
}
```

```text
[1 0 0 0 50 60] 6
green
```

The second use is common in real code: a small table from a number to a name.

### Slice of slices
Rows may have different lengths. Inside, you may leave out the type `[]string`, because Go already knows it.

```go
package main

import "fmt"

func main() {
	menu := [][]string{
		{"tea", "coffee"},
		{"dosa", "idli", "vada"},
	}
	fmt.Println(len(menu), menu[1][2])
}
```

```text
2 vada
```

### Slice of structs
A **struct** is a group of named fields. This is the usual form for test data.

```go
package main

import "fmt"

type User struct {
	Name string
	Age  int
}

func main() {
	users := []User{
		{Name: "Asha", Age: 20},
		{Name: "Ravi", Age: 25},
	}
	for _, u := range users {
		fmt.Println(u.Name, u.Age)
	}
}
```

```text
Asha 20
Ravi 25
```

## Empty literal or nil?

```go
package main

import (
	"encoding/json"
	"fmt"
)

func main() {
	var a []int  // nil
	b := []int{} // empty, but not nil

	fmt.Println(len(a), len(b), a == nil, b == nil)

	ja, _ := json.Marshal(a)
	jb, _ := json.Marshal(b)
	fmt.Println(string(ja), string(jb))
}
```

```text
0 0 true false
null []
```

Most code treats both the same. In JSON you see a difference: a nil slice becomes `null`. If an API must send `[]`, start with `[]int{}`.

## When to use it
- You know the values while writing the code: settings, menus, test cases.
- You don't know them yet? Use `var s []int` with `append`, or `make`. See [Slices](04-slices.md).

## Common mistakes
- No comma after the last line of a multi-line literal. The message is long, but it tells you what to do: `syntax error: unexpected newline in composite literal; possibly missing comma or }`.
- Using `( )` or `[ ]` in place of `{ }` for the values.
- Giving the same index twice: `[]int{1: 5, 1: 6}` stops with `duplicate index 1 in array or slice literal`.
- Mixing types: `[]int{1, "two"}` does not compile. One slice, one type.

## Quick practice
1. What is `len([]int{5: 1})`?
2. Is `[...]string{"a"}` a slice?
3. What is `[]int{2: 9, 8}`?

<details><summary>Answers</summary>

1. 6. The last index is 5.
2. No, it is an array of length 1.
3. `[0 0 9 8]`. The 8 goes one place after the 9.

</details>

**One line to remember:** empty brackets, a type, then the values in braces: `[]int{1, 2, 3}`.

---
← [Slices](04-slices.md) | [Section overview](README.md) · [Quick view](notes.md) | [Copying a Slice](06-copy-a-slice.md) →
