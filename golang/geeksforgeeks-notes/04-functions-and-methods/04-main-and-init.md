# main and init Functions
**Source:** https://www.geeksforgeeks.org/go-language/main-and-init-function-in-golang/

> Notes are in my own words, with my own examples.

`main` is where your program starts, and `init` is an optional function that Go runs **before** `main`.

> **The rule:** package variables first, then every `init`, then `main`. Go calls both functions; you never pass anything to them.

```go
package main

import "fmt"

var city = loadCity()

func loadCity() string {
	fmt.Println("1. package variable")
	return "Pune"
}

func init() {
	fmt.Println("2. init, city is", city)
}

func main() {
	fmt.Println("3. main")
}
```
```text
1. package variable
2. init, city is Pune
3. main
```

A **package variable** is a variable outside all functions.

## main compared with init

| Question | `main` | `init` |
|---|---|---|
| Must a program have it? | **Yes** | No |
| Parameters or results? | No | No |
| How many? | One | Many, even in one file |
| In which package? | Runs only in package `main` | Any package |
| Can your code call it? | Yes, but almost nobody does | **No** |
| When does it run? | Last | Before `main` |

## Many init functions
In one file they run from top to bottom.

```go
package main

import "fmt"

func init() {
	fmt.Println("first init")
}

func init() {
	fmt.Println("second init")
}

func main() {
	fmt.Println("main")
}
```
```text
first init
second init
main
```

No other function name may repeat in a package. `init` is the exception.

## What happens with imported packages
An imported package gets ready **before** the package that imports it.

```
main imports shop, shop imports db

db:   variables → init
shop: variables → init
main: variables → init → main()
```

Each package is prepared **once**, even if ten packages import it.

Sometimes you import a package only for its `init`. This needs `_`, see [Blank Identifier](08-blank-identifier.md).

## Package variables can wait for each other
Go looks at which variable needs which, and not only at the order of the lines.

```go
package main

import "fmt"

var total = price + tax // needs the two below
var price = 100
var tax = 18

func main() {
	fmt.Println(total)
}
```
```text
118
```

This works only for package variables. Inside a function, a variable must come before its use.

## Input and exit code
`main` has no parameters and no result, unlike Java's `main(String[] args)`. Go uses the `os` package for these:

| You want | Use |
|---|---|
| Words typed after the program name | `os.Args[1:]` |
| End with an error code | `os.Exit(1)` |

`os.Exit` stops at once. Functions waiting with [`defer`](09-defer.md) do not run.

## When to use init
- To fill a value that needs more than one line, such as a lookup table.
- To check something that must be right before the start.

Keep it small. An `init` runs without anyone calling it, so it is hard to see and hard to test. A normal function such as `setup()`, called from `main`, is usually clearer and can return an error.

## Common mistakes
- **Calling `init` yourself:**

```go error
package main

func init() {}

func main() {
	init()
}
```
```text
undefined: init
```

- Giving `main` a parameter or result: `func main must have no arguments and no return values`.
- Writing `func Main()`. The name is small: `function main is undeclared in the main package`.
- Two `main` functions in one folder: `main redeclared in this block`.
- Depending on the order of `init` functions in different files. Put steps that need an order in one function.

## Quick practice
1. Which runs first: `init` or a package variable?
2. Can one file have three `init` functions?
3. Package `main` imports `shop`. Whose `init` runs first?

<details><summary>Answers</summary>

1. The package variable.
2. Yes. They run from top to bottom.
3. The one of `shop`.

</details>

**One line to remember:** variables, then `init`, then `main`.

---
← [Anonymous Functions](03-anonymous-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [Function Arguments](05-function-arguments.md) →
