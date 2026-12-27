# Function Arguments
**Source:** https://www.geeksforgeeks.org/go-language/function-arguments-in-golang/

> Notes are in my own words, with my own examples.

**Function arguments** are the values you give to a function when you call it.

> **The rule:** Go **always passes a copy** of the argument. There is no other way.

This is named **call by value**.

```go
package main

import "fmt"

func addBonus(salary int) {
	salary = salary + 500
	fmt.Println("inside: ", salary)
}

func main() {
	salary := 1000
	addBonus(salary)
	fmt.Println("outside:", salary)
}
```
```text
inside:  1500
outside: 1000
```

The function changed its own copy. The variable in `main` is the same as before.

## A copy of what?
This is the only question you need. Some values **hold the data**. Other values only **point to** the data.

| Argument | What is copied | Can the function change your data? |
|---|---|---|
| `int`, `float64`, `bool` | The value | No |
| `string` | A small value that points to the text | No, text in Go can never change |
| Array `[3]int` | **All** the items | No |
| Struct | **All** the fields | No (but see the last mistake below) |
| Pointer `*int` | The address | **Yes**, through `*p` |
| Slice `[]int` | A small header: address, length, capacity | **Yes**, the items |
| Map | A reference to the map | **Yes**, the entries |

Think of a house. Copying an array builds a second house. Copying a pointer, slice or map only copies the **address on paper**. Two papers, one house.

## Pointer: the address is copied
`&x` means "the address of x". `*p` means "the value at this address".

```go
package main

import "fmt"

func addBonus(salary *int) {
	*salary = *salary + 500 // changes the value at the address
	salary = nil            // changes only the copied address
}

func main() {
	salary := 1000
	addBonus(&salary)
	fmt.Println(salary)
}
```
```text
1500
```

This is often called "call by reference". In Go it is still call by value: the value that gets copied is an address.

## Slice: items are shared, the length is not

```go
package main

import "fmt"

func change(marks []int) {
	marks[0] = 99              // seen outside
	marks = append(marks, 100) // not seen outside
	fmt.Println("inside: ", marks)
}

func main() {
	marks := []int{50, 60, 70}
	change(marks)
	fmt.Println("outside:", marks)
}
```
```text
inside:  [99 60 70 100]
outside: [99 60 70]
```

- `marks[0] = 99` goes to the shared items.
- `append` gives a **new header** with length 4. Only the function's copy gets it.

To keep the longer slice, **return it**: `marks = change(marks)`. That is why we write `s = append(s, x)`.

## Map: entries are shared

```go
package main

import "fmt"

func addStock(stock map[string]int) {
	stock["pen"] = 20                // seen outside
	stock = map[string]int{"ink": 1} // not seen outside
}

func main() {
	stock := map[string]int{"book": 5}
	addStock(stock)
	fmt.Println(stock)
}
```
```text
map[book:5 pen:20]
```

New entries are seen outside. A completely new map is not, because only the copied reference changed.

## Array: everything is copied

```go
package main

import "fmt"

func change(days [3]int) {
	days[0] = 99
}

func main() {
	days := [3]int{1, 2, 3}
	change(days)
	fmt.Println(days)
}
```
```text
[1 2 3]
```

In JavaScript and Java an array changed in a function is changed outside too. A Go **slice** behaves like that. A Go **array** does not.

## Which one to choose

| You want to | Pass |
|---|---|
| Only read a small value | The value |
| Change the caller's variable or struct | A pointer |
| Read or change items of a list | A slice |
| Make a list longer | A slice, and return the new one |
| Avoid copying a very big struct | A pointer |

You rarely need a pointer to a slice or a pointer to a map.

## Common mistakes
- Expecting a changed `int` or struct outside. Return the new value, or use a pointer.
- Losing an `append`. Return the slice.
- Passing the value where a pointer is needed:

```go error
package main

func addBonus(salary *int) { *salary += 500 }

func main() {
	salary := 1000
	addBonus(salary)
}
```
```text
cannot use salary (variable of type int) as *int value in argument to addBonus
```

- Thinking a copied struct is fully separate. If it has a slice or map field, the copy shares that data.

## Quick practice
1. `func f(n int) { n = 9 }`. After `x := 1; f(x)`, what is `x`?
2. `func f(s []int) { s[0] = 9 }`. After `s := []int{1}; f(s)`, what is `s`?
3. Does Go have call by reference?

<details><summary>Answers</summary>

1. `1`. Only the copy changed.
2. `[9]`. The copied header points to the same items.
3. No. Go copies always, but the copy can be an address.

</details>

**One line to remember:** Go always copies; ask whether the copy is the data or only its address.

---
← [main and init Functions](04-main-and-init.md) | [Section overview](README.md) · [Quick view](notes.md) | [Returning Multiple Values](06-multiple-return-values.md) →
