# Interfaces — quick view
> Source topics: GeeksforGeeks Go tutorial, section 9. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Interfaces](01-interfaces.md) | A list of methods; have them and you fit |
| 02 | [Multiple Interfaces](02-multiple-interfaces.md) | One **type** fits many interfaces |
| 03 | [Embedding Interfaces](03-embedding-interfaces.md) | One **interface** is built from others |
| 04 | [Polymorphism](04-polymorphism.md) | Same call, the real type decides what runs |

## All in one program

```go
package main

import "fmt"

type Namer interface{ Name() string }
type Pricer interface{ Price() int }

type Item interface { // embedding
	Namer
	Pricer
}

type Tea struct{}
type Cake struct{ Slices int }

func (Tea) Name() string  { return "tea" }
func (Tea) Price() int    { return 10 }
func (Cake) Name() string { return "cake" }
func (c Cake) Price() int { return c.Slices * 30 }

func main() {
	for _, it := range []Item{Tea{}, Cake{2}} { // polymorphism
		fmt.Println(it.Name(), it.Price())
	}
}
```
```text
tea 10
cake 60
```

## Does it fit?

| Method receiver | `T{}` fits? | `&T{}` fits? |
|---|---|---|
| `(t T)` | Yes | Yes |
| `(t *T)` | **No** | Yes |

Name, parameters and results must match exactly. Extra methods are fine.

## An interface value = type + value

| Inside | `== nil`? | Method call |
|---|---|---|
| no type, no value | **Yes** | Panic |
| type `*MyErr`, value `nil` | **No** (the trap) | Runs, with a `nil` receiver |
| type `Dog`, value `Dog{}` | No | Runs |

**Fix for the trap:** write `return nil` in functions that return `error`.

## Getting the type back

| Code | Wrong type gives |
|---|---|
| `v.(int)` | Panic |
| `n, ok := v.(int)` | `0, false` |
| `c, ok := v.(Charger)` | `nil, false` ("can you also charge?") |
| `switch x := v.(type) { case int: ... }` | `default` |

## Multiple, embedding, struct embedding

| | You write | You get |
|---|---|---|
| Multiple interfaces | Methods on one type | The type works in many functions |
| Embedding interfaces | `interface { A; B }` | A longer list of needed methods |
| Embedding structs | `struct { Animal }` | Ready methods, but **no** overriding |

## Go and Java

| | Java | Go |
|---|---|---|
| Join an interface | `implements` | Nothing to write |
| Bigger interface | `extends A, B` | `A` and `B` inside |
| Any type | `Object` | `any` |
| Check the type | `instanceof` | `v.(T)` with `ok`, or a type switch |

## Interfaces you will meet

| Interface | Method |
|---|---|
| `error` | `Error() string` |
| `fmt.Stringer` | `String() string` |
| `io.Reader` | `Read(p []byte) (n int, err error)` |
| `io.Writer` | `Write(p []byte) (n int, err error)` |

## Mistakes to avoid
- `T{}` for an interface when the method has a pointer receiver.
- Returning a `nil` pointer as `error`.
- `v.(T)` without `ok` when you are not sure.
- One big interface. Small ones are easier to fit.
- Passing `[]Rect` as `[]Shape`. Build a new list.

## Practice
1. Which keyword says that a type implements an interface?
2. Can an interface have fields?
3. `func (c *Clicks) Add()`. Does `Clicks{}` fit `interface{ Add() }`?
4. What two parts are in an interface value?
5. Why can `err != nil` be true when you returned a `nil` pointer?
6. What is `any`?
7. `x, ok := v.(string)` with an int inside. What are `x` and `ok`?
8. Multiple interfaces or embedding: `type A interface { B; C }`?
9. Can you store a `Door` in an `Opener` variable?
10. Does struct embedding let you override a method for the inner struct's code?

<details><summary>Answers</summary>

1. None. Having the methods is enough.
2. No, only methods.
3. No. `&Clicks{}` does.
4. A type and a value.
5. The interface holds the type of the pointer, so it is not empty.
6. Another name for `interface{}`. Every type fits.
7. `""` and `false`.
8. Embedding.
9. Yes. Every `Door` has `Open`.
10. No. Use an interface parameter.

</details>
