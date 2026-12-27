# Blank Identifier (_)
**Source:** https://www.geeksforgeeks.org/go-language/what-is-blank-identifierunderscore-in-golang/

> Notes are in my own words, with my own examples.

The **blank identifier** is the underscore `_`. It means: "a value comes here, but I do not want it."

> **The rule:** you can always **write** to `_`, and you can never **read** from it.

```go
package main

import "fmt"

func minMax(a, b int) (int, int) {
	return min(a, b), max(a, b)
}

func main() {
	_, big := minMax(9, 4)
	fmt.Println(big)
}
```
```text
9
```

`min` and `max` are built into Go.

## Why Go needs it
In Go an unused variable inside a function is a **compile error**, not a warning.

```go error
package main

import "fmt"

func minMax(a, b int) (int, int) {
	return min(a, b), max(a, b)
}

func main() {
	small, big := minMax(9, 4)
	fmt.Println(big)
}
```
```text
declared and not used: small
```

With `_` in place of `small` the program compiles. In JavaScript `_` is a normal name. In Go it is special and stores nothing.

## Where you will meet it

| Place | Example | Meaning |
|---|---|---|
| Many results | `n, _ := f()` | Skip one result |
| `range` loop | `for _, v := range list` | Skip the index |
| Import | `import _ "image/png"` | Only run the `init` of this package |
| Parameter | `func(_ int) {}` | I must accept it, but I do not use it |
| Interface check | `var _ fmt.Stringer = User{}` | Let the compiler check the type |

### In a loop

```go
package main

import "fmt"

func main() {
	fruits := []string{"kiwi", "guava"}

	for _, name := range fruits { // value only
		fmt.Println(name)
	}
	for i := range fruits { // index only: no _ needed
		fmt.Println(i)
	}
}
```
```text
kiwi
guava
0
1
```

### In an import
An unused import is also an error: `"image/png" imported and not used`. With `_` Go loads the package and runs its [`init`](04-main-and-init.md). Here that `init` teaches the `image` package to read PNG files.

```go
package main

import (
	"bytes"
	"fmt"
	"image"
	_ "image/png" // adds PNG support
)

func main() {
	pngStart := []byte("\x89PNG\r\n\x1a\n") // the first 8 bytes of every PNG file
	_, _, err := image.Decode(bytes.NewReader(pngStart))
	fmt.Println(err)
}
```
```text
unexpected EOF
```

The error says that the file ended too early, so Go did see a PNG. Without the import line the error is `image: unknown format`.

### As an interface check
An **interface** is a list of methods that a type must have. This line stores nothing. It only makes the compiler check that `User` has the method `String`.

```go
package main

import "fmt"

type User struct{ Name string }

func (u User) String() string { return "User " + u.Name }

var _ fmt.Stringer = User{} // compile error if String is missing

func main() {
	fmt.Println(User{"Zoya"})
}
```
```text
User Zoya
```

## Do not throw errors away
`n, _ := strconv.Atoi(text)` compiles, but a wrong text silently becomes `0`.

```go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	age, _ := strconv.Atoi("twenty")
	fmt.Println("Age:", age)
}
```
```text
Age: 0
```

Skip an error only when you are sure that it does not matter. See [Returning Multiple Values](06-multiple-return-values.md).

## Common mistakes
- **Reading from `_`:** `fmt.Println(_)` gives `cannot use _ as value or type`.
- **Using `:=` with only `_`:** `_ := f()` gives `no new variables on left side of :=`. Write `_ = f()`.
- Hiding unused variables with `_ = x` and leaving it there. Delete the variable.
- Writing `for i, _ := range list`. It works, but `for i := range list` is enough.

## Quick practice
1. Write a loop over `names` that uses only the values.
2. Can `_` appear twice in `_, _, c := f()`?
3. What does `import _ "x"` do?

<details><summary>Answers</summary>

1. `for _, name := range names { ... }`.
2. Yes. It is not a real variable, so it may repeat.
3. It loads package `x` and runs its `init`, without giving you its name.

</details>

**One line to remember:** `_` is a bin: you can throw values in, but take nothing out.

---
← [Named Return Parameters](07-named-return-parameters.md) | [Section overview](README.md) · [Quick view](notes.md) | [defer](09-defer.md) →
