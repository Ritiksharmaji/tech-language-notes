# Returning a Pointer from a Function
**Source:** https://www.geeksforgeeks.org/go-language/returning-pointer-from-a-function-in-go/

> Notes are in my own words, with my own examples.

A function can create a value inside and give back its **address**.

> **The rule:** in Go it is safe to return `&local`. The value stays alive as long as someone still points to it.

```go
package main

import "fmt"

type Student struct {
	Name  string
	Marks int
}

func newStudent(name string) *Student {
	s := Student{Name: name, Marks: 35}
	return &s
}

func main() {
	a := newStudent("Asha")
	a.Marks = 90
	fmt.Println(a.Name, a.Marks)
}
```
```text
Asha 90
```

```
inside newStudent:   s ┌────────────┐
                       │ Asha   35  │
after return:        a └────────────┘
                     └──────► same box, still alive
```

## Why is it safe?
In C, returning the address of a local variable is a famous bug, because the variable is gone after the function ends. Go checks this for you while compiling:

| What the compiler sees | Where the value goes | Name |
|---|---|---|
| Nobody needs it after the function | Usually the **stack** (fast memory, freed on return) | |
| Its address leaves the function | The **heap** (memory cleaned by the garbage collector) | It "escapes to the heap" |

You do not choose, and your code works the same way in both cases. To see the decision, run `go build -gcflags=-m`. For the program above it prints a line with `moved to heap: s`.

JavaScript and Java readers know this already: an object made in a function lives on after `return`.

## Every call gives a new box

```go
package main

import "fmt"

func counter() *int {
	n := 0
	return &n
}

func main() {
	a := counter()
	b := counter()
	*a = 5
	fmt.Println(*a, *b)
}
```
```text
5 0
```

`a` and `b` are different variables, so changing one does not touch the other.

## Constructor functions
Go has no `constructor` keyword. A normal function with the name `NewX` (or `newX` for use inside the package) does this job. It returns a pointer when the value will be changed or shared.

## Returning `nil` for "not found"
A returned pointer can also say "there is nothing".

```go
package main

import "fmt"

type Book struct {
	ID    int
	Title string
}

func find(books []Book, id int) *Book {
	for i := range books {
		if books[i].ID == id {
			return &books[i] // address of the item in the slice
		}
	}
	return nil
}

func main() {
	books := []Book{{1, "Go"}, {2, "Java"}}

	if b := find(books, 2); b != nil {
		b.Title = "Java 25"
	}
	fmt.Println(books)
	fmt.Println(find(books, 9) == nil)
}
```
```text
[{1 Go} {2 Java 25}]
true
```

Look at `&books[i]`. With `for _, b := range books { ... return &b }` you would return the address of a **copy**, and the slice would not change.

## Pointer or value?

| Return | Good when | Example |
|---|---|---|
| Value `T` | Small, only read | `func area() int` |
| Pointer `*T` | The caller changes or shares it, or it is big | `func newStudent() *Student` |
| `*T` or `nil` | It may not exist | `func find(id int) *Book` |
| `(T, bool)` | It may not exist, and a copy is fine | `func price(id int) (int, bool)` |
| `(*T, error)` | It can fail, and you want the reason | `os.Open(name)` |

Do not return `*int` only "to be fast". A small copy is cheap, and heap values give the garbage collector more work.

## Common mistakes
- Using the result without a check when it can be `nil`: `invalid memory address or nil pointer dereference`.
- Returning `&b` of a range variable and expecting the slice item to change.
- Returning the value for a pointer type: `cannot use s (variable of struct type Student) as *Student value in return statement`.
- Keeping `&books[i]` and then using `append`. If `append` moves the items to a new array, your pointer still points to the old one.

## Quick practice
1. Is `func f() *int { x := 3; return &x }` safe in Go?
2. Why does `find` return `*Book` and not `Book`?
3. Two calls of `newStudent("Asha")`: same address?

<details><summary>Answers</summary>

1. Yes. `x` stays alive while someone points to it.
2. It can return `nil` for "not found", and the caller can change the real item.
3. No. Each call makes a new `Student`.

</details>

**One line to remember:** returning `&local` is fine in Go; check for `nil` when "nothing" is possible.

---
← [Passing Pointers to a Function](03-passing-pointers-to-a-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [Pointer to an Array as a Function Argument](05-pointer-to-an-array-argument.md) →
