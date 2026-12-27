# Scope of Variables
**Source:** https://www.geeksforgeeks.org/go-language/scope-of-variables-in-go/

> Notes are in my own words, with my own examples.

The **scope** of a variable is the part of the code where you can use its name.

> **The rule:** a variable lives inside the **nearest `{ }`** around it. Inner blocks can see out; outer blocks cannot see in.

```go
package main

import "fmt"

var shop = "Corner Store" // the whole package sees this

func main() {
	price := 60 // all of main sees this
	if price > 50 {
		discount := 5 // only this if sees this
		fmt.Println(shop, price-discount)
	}
	fmt.Println(shop, price)
}
```
```text
Corner Store 55
Corner Store 60
```

```
package:  shop
└─ main:  price
   └─ if: discount
```

Outside the `if`, `discount` does not exist:

```go error
package main

import "fmt"

func main() {
	price := 60
	if price > 50 {
		discount := 5
		fmt.Println(discount)
	}
	fmt.Println(discount)
}
```
```text
undefined: discount
```

It is the same as `let` in JavaScript. Go has nothing like the old JavaScript `var`, which ignores blocks.

## The kinds of scope

| Kind | Where you write it | Who sees it |
|---|---|---|
| **Universe** | Built in | Everyone: `int`, `len`, `true` |
| **Package** ("global") | Outside all functions | Every file of the package |
| **File** | `import` | Only that file |
| **Function** | Parameters and named results | The whole function |
| **Block** ("local") | Inside `{ }` | From its line to the closing `}` |

Other packages see a package-level name only if it starts with a **capital letter**. See [Identifiers](01-identifiers.md).

## Order matters inside a function, not outside

```go
package main

import "fmt"

func main() {
	fmt.Println(greeting)
}

var greeting = "Namaste"
```
```text
Namaste
```

At package level the order of the lines is not important. Inside a function you must make a variable **before** you use it.

## Variables in `if`, `for` and `switch`
A variable made in the first line belongs to that statement only.

```go
package main

import "fmt"

func main() {
	for i := 0; i < 2; i++ {
		fmt.Println("round", i)
	}

	if n := len("mango"); n > 3 {
		fmt.Println("long word:", n)
	} else {
		fmt.Println("short word:", n)
	}
}
```
```text
round 0
round 1
long word: 5
```

- `i` ends with the loop.
- `n` is there in the `if` **and** in the `else`, but not after them.

Each `case` in a `switch` is also a block of its own, even without `{ }`.

## Same name inside: shadowing
An inner variable with the same name **hides** the outer one. This is **shadowing**.

```go
package main

import "fmt"

var level = 1

func main() {
	fmt.Println("package:", level)
	level := 2
	fmt.Println("main:", level)
	{
		level := 3
		fmt.Println("block:", level)
	}
	fmt.Println("main again:", level)
}
```
```text
package: 1
main: 2
block: 3
main again: 2
```

There are three different variables. Go always takes the **nearest** one. Shadowing by accident usually comes from `:=`; see [Short Variable Declaration](11-short-variable-declaration.md).

## Scope is not lifetime
**Scope** = where the name works. **Lifetime** = how long the value stays in memory. A function can keep a variable alive after its block ends:

```go
package main

import "fmt"

func newCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	next := newCounter()
	next()
	fmt.Println(next())
}
```
```text
2
```

This is a **closure**, the same as in JavaScript. You cannot write `count` in `main`, but the value is still there.

## Which scope to choose?

| Situation | Choose |
|---|---|
| Used in one function | Local, as close to its use as possible |
| Needed by another function | Pass it as a parameter |
| A fixed value for the whole package | Package-level `const` |
| A value that many functions change | Avoid a global. Put it in a struct |

Global variables are hard to test, and unsafe when goroutines change them at the same time.

## Common mistakes
- Making a variable inside `if` and using it after. Make it before the `if`.
- Using `i` after the loop: `undefined: i`.
- Writing `x := 1` outside a function: `non-declaration statement outside function body`. Use `var`.
- Changing a shadow and wondering why the outer value is the same.

## Quick practice
1. Can the `else` part use a variable made in the `if` line?
2. Two files are in the same package. Can one use the other's `var total`?
3. A block has `x := 9`, and outside `x` is 4. What is `x` after the block?

<details><summary>Answers</summary>

1. Yes.
2. Yes, if it is at package level.
3. 4. The inner `x` was another variable.

</details>

**One line to remember:** look at the nearest `{ }`: that is where the name lives.

---
← [Operators](07-operators.md) | [Section overview](README.md) · [Quick view](notes.md) | [Type Conversion](09-type-conversion.md) →
