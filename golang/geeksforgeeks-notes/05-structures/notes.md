# Structures — quick view
> Source topics: GeeksforGeeks Go tutorial, structures. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Structures](01-structures.md) | A fixed group of fields; `=` copies all of them |
| 02 | [Structure Equality](02-structure-equality.md) | `==` compares all fields, if every field allows it |
| 03 | [Nested Structure](03-nested-structure.md) | A struct as a named field: `u.Home.City` |
| 04 | [Anonymous Structure and Field](04-anonymous-structure-and-field.md) | Type without a name; field without a name |
| 05 | [Promoted Fields](05-promoted-fields.md) | Embed `Engine`, then `c.Power` works |
| 06 | [Promoted Methods](06-promoted-methods.md) | Methods move up too, but work on the inner value |
| 07 | [Function as a Field](07-function-as-a-field.md) | Each value brings its own function |

## Make one

```go
b := Book{Title: "Maps", Pages: 90} // best: with names
var z Book                          // all zero values
p := &Book{Title: "Maps"}           // pointer
fmt.Printf("%+v\n", b)              // print with field names
```

## Does `==` work?

| Field in the struct | `==` allowed? |
|---|---|
| Number, `string`, `bool` | Yes |
| Pointer | Yes, compares the address |
| Array, inner struct | Yes, if everything inside allows it |
| `any`, interface | Yes, but it can panic |
| **Slice, map, function** | **No** |

```
invalid operation: a == b (struct containing []int cannot be compared)
```

Then write an `Equal` method with `slices.Equal` or `maps.Equal`. `reflect.DeepEqual` is mostly for tests.

## Named field or embedded?

| | `Home Address` | `Address` |
|---|---|---|
| Name | Nested | Embedded (anonymous field) |
| Read the city | `u.Home.City` | `u.City` or `u.Address.City` |
| Methods move up? | No | **Yes** |
| Says | "has a home address" | "has everything an address has" |

## Rules for embedding
- Same name outside and inside → the **outer** wins.
- Same name in two embedded types → `ambiguous selector`, when you use it.
- `Car` with `Engine` inside is **not** an `Engine`. Pass `c.Engine`.
- An inner method never calls the outer version.

## Method or function field?

| | Method | Function field |
|---|---|---|
| Belongs to | The type | One value |
| Can be `nil`? | No | **Yes**, check it |
| Can be replaced? | No | Yes |

## Old → new

| Older | Now |
|---|---|
| `Car{Engine: Engine{Power: 80}}` is the only way | `Car{Power: 80}` also works, from Go 1.27 |
| Own loop to compare two slices | `slices.Equal(a, b)` |

## Mistakes to avoid

| Mistake | What happens |
|---|---|
| No comma after the last field in a many-line literal | `unexpected newline in composite literal; possibly missing comma or }` |
| `m["x"].Pages = 5` for a map of structs | `cannot assign to struct field m["x"].Pages in map` |
| A struct that contains itself | `invalid recursive type`. Use a pointer |
| Calling a function field that is `nil` | Panic |
| Reading through a `nil` inner pointer | Panic |
| Thinking `b := a` also copies slices and maps inside | They are shared |

## Practice
1. What does `b := a` do with a struct?
2. Which three field types switch off `==`?
3. `p` and `q` point to two equal structs. What is `p == q`?
4. How do you compare what they point to?
5. What is the field name of the embedded type `time.Time`?
6. `Car` and its embedded `Engine` both have `ID`. What is `c.ID`?
7. Can you pass a `Car` to `func test(e Engine)`?
8. When do you choose `Office *Address` and not `Office Address`?
9. When is an anonymous struct a good choice?
10. What must you check before calling a function field?

<details><summary>Answers</summary>

1. It copies all the fields.
2. Slice, map, function.
3. `false`. The addresses differ.
4. `*p == *q`.
5. `Time`.
6. The `ID` of `Car`.
7. No. Pass `c.Engine`.
8. When the address may be missing, or is shared.
9. For small data used in one place, such as a test table.
10. That it is not `nil`.

</details>
