# Functions and Methods — quick view
> Source topics: GeeksforGeeks Go tutorial, functions and methods. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Functions](01-functions.md) | `func name(a int) int`: the type comes after the name |
| 02 | [Variadic Functions](02-variadic-functions.md) | `nums ...int` = any number of values, a slice inside |
| 03 | [Anonymous Functions](03-anonymous-functions.md) | A function without a name; it remembers outer variables |
| 04 | [main and init](04-main-and-init.md) | Package variables → `init` → `main` |
| 05 | [Function Arguments](05-function-arguments.md) | Go always passes a copy |
| 06 | [Multiple Values](06-multiple-return-values.md) | `value, err := f()`, then check `err` |
| 07 | [Named Returns](07-named-return-parameters.md) | Results with names are ready-made variables |
| 08 | [Blank Identifier](08-blank-identifier.md) | `_` throws a value away |
| 09 | [defer](09-defer.md) | Run at the end of the function, last one first |
| 10 | [Methods](10-methods.md) | A function with a receiver: value = copy, pointer = original |
| 11 | [Same Name](11-methods-with-same-name.md) | Different types may share a method name |

## Can the function change my data?

| I pass | Copied | Change seen outside? |
|---|---|---|
| `int`, `string`, `bool` | The value | No |
| Array, struct | Everything | No |
| Pointer | The address | Yes, with `*p = ...` |
| Slice | The header | Items: yes. `append`: no, return it |
| Map | The reference | Entries: yes. A new map: no |

## The error pattern

```go
n, err := strconv.Atoi(text)
if err != nil {
	return err
}
// use n here
```

- `nil` = no problem.
- The error is the last result.
- `value, ok` = the same idea with a `bool`, for example with maps.

## defer in three rules

| Rule | Example |
|---|---|
| Runs when the **function** ends, not the block | In a loop, all calls wait for the end |
| Last in, first out | `defer a(); defer b()` → `b`, then `a` |
| Arguments are read now | `defer f(x)` = `x` now; `defer func() { f(x) }()` = `x` at the end |

It also runs after a panic. It does **not** run after `os.Exit`.

## Value or pointer receiver?

| | `(a Account)` | `(a *Account)` |
|---|---|---|
| Gets | A copy | The address |
| Can change the original? | No | **Yes** |
| Good for | Small, read only | Changing, big structs, locks |
| `Account{}` fits an interface with this method? | Yes | **No**, use `&Account{}` |

## What Go does not have

| Missing | Use |
|---|---|
| Default parameter values | A second function, or a struct with settings |
| Overloading | Different names, or `...T` |
| Named function inside a function | `f := func() { ... }` |
| `try / catch` for normal problems | `value, err` |
| `this` | The receiver name |

## Old → new

| Older | Now |
|---|---|
| `i := i` inside a loop, for closures | Not needed since Go 1.22: each turn has its own `i` |
| Only functions and types can be generic | Methods can be generic too, since Go 1.27 |

## Mistakes to avoid

| Mistake | The compiler says |
|---|---|
| One variable for two results | `assignment mismatch: 1 variable but f returns 2 values` |
| `err` stored, not checked | `declared and not used: err` |
| A path without a result | `missing return` |
| `sum(list)` for `sum(nums ...int)` | `cannot use list (variable of type []int) as int value` |
| `_ := f()` | `no new variables on left side of :=` |
| `defer func() { ... }` without `()` | `expression in defer must be function call` |
| Value receiver that should change data | **Nothing.** The change is just lost |

## Practice
1. What is `nums` inside `func f(nums ...int)`?
2. How do you pass the slice `list` to it?
3. Does Go have call by reference?
4. A function does `s = append(s, 1)`. Does the caller see the new item?
5. Which runs first: `init` or package variables?
6. `defer fmt.Print(1)`, then `defer fmt.Print(2)`. Output?
7. `x := 1; defer fmt.Println(x); x = 5`. Output?
8. When must a method have a pointer receiver?
9. Can `Dog` have `Sound()` and `Sound(n int)`?
10. How do you skip the index in a `range` loop?

<details><summary>Answers</summary>

1. A slice, `[]int`.
2. `f(list...)`.
3. No. It always copies, but the copy can be an address.
4. No. Return the slice.
5. Package variables.
6. `21`.
7. `1`. The argument was read on the `defer` line.
8. When it must change the original value, or when the value must not be copied.
9. No. Go has no overloading.
10. `for _, v := range list`.

</details>
