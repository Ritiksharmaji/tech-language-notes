# Arrays and Slices — quick view
> Source topics: GeeksforGeeks Go tutorial, arrays and slices. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Arrays](01-arrays.md) | Fixed length, and the length is part of the type |
| 02 | [Copying an Array](02-copy-an-array.md) | `b := a` copies all values |
| 03 | [Array to a Function](03-pass-an-array-to-a-function.md) | The function gets a full copy |
| 04 | [Slices](04-slices.md) | A window onto an array: start, length, capacity |
| 05 | [Slice Composite Literal](05-slice-composite-literal.md) | `[]int{1, 2, 3}` |
| 06 | [Copying a Slice](06-copy-a-slice.md) | `slices.Clone(a)`; `=` only shares |
| 07 | [Slice to a Function](07-pass-a-slice-to-a-function.md) | Elements are shared, the length is not |
| 08 | [Comparing Slices of Bytes](08-compare-slices-of-bytes.md) | Order: `bytes.Compare` gives -1, 0, 1 |
| 09 | [Equality of Slices of Bytes](09-equality-of-slices-of-bytes.md) | Same or not: `bytes.Equal` |
| 10 | [Sorting Ints](10-sort-a-slice-of-ints.md) | `slices.Sort(s)`, in place |
| 11 | [Trimming Bytes](11-trim-a-slice-of-bytes.md) | Cuts the ends, shares memory |
| 12 | [Splitting Bytes](12-split-a-slice-of-bytes.md) | `bytes.Split` gives `[][]byte` |

## Array or slice?

| | Array `[3]int` | Slice `[]int` |
|---|---|---|
| Length | Fixed | Grows with `append` |
| `b := a` | Copies the values | Shares the values |
| `a == b` | Works, if the elements can be compared | Only `== nil` |
| Function changes `s[0]` | Caller does not see it | Caller sees it |
| Zero value | All zeros | `nil`, length 0 |
| Use it | Size fixed by nature | Nearly always |

## The window

```
array   [ 10 | 20 | 30 | 40 | 50 | 60 ]
s = array[1:4]
             20   30   40              len 3
             20   30   40   50   60    cap 5
```

- `append` with a free place: writes into the **same** array.
- `append` with no free place: **new** bigger array, values copied.
- Small slices double for now. The steps may change between Go versions.
- `s[:2:2]` cuts the capacity, so the next `append` cannot write over your data.

## Make a slice

| Code | len | Note |
|---|---|---|
| `var s []int` | 0 | nil, ready for `append` |
| `[]int{}` | 0 | Not nil, `[]` in JSON |
| `make([]int, 3)` | 3 | Three zeros |
| `make([]int, 0, 3)` | 0 | Room for three |

## Everyday code

```go
s = append(s, 4)           // add
s = append(s, other...)    // add a whole slice
s = slices.Delete(s, 1, 2) // remove index 1
c := slices.Clone(s)       // real copy
slices.Sort(s)             // small to large
slices.Contains(s, 4)      // true or false
last := s[len(s)-1]        // last element
```

## Order or equality?

| Question | `[]byte` | Other slices | Answer |
|---|---|---|---|
| Which comes first? | `bytes.Compare(a, b)` | `slices.Compare(a, b)` | -1, 0, 1 |
| Are they the same? | `bytes.Equal(a, b)` | `slices.Equal(a, b)` | true, false |

A nil slice and an empty slice are equal in all four. `reflect.DeepEqual` says they differ.

## What shares memory?

| Shares | Real copy |
|---|---|
| `b := a` (slice), `a[1:3]`, `arr[:]` | `slices.Clone`, `bytes.Clone`, `copy` |
| Results of `bytes.Trim...`, `bytes.Split`, `bytes.Cut` | `string(b)` |

## Mistakes to avoid
- `append(s, 1)` without `s =`.
- `make([]int, 3)` and then `append`: three zeros come first.
- `copy` into an empty slice: copies 0 elements, no error.
- `append` inside a function without returning the slice.
- `append` to `all[:2]`: writes over `all[2]`.
- `s = slices.Sort(s)`: it returns nothing.
- `bytes.TrimRight(b, ".csv")` for an ending. Use `TrimSuffix`.

## Practice
1. What is the type of `[...]int{1, 2}`?
2. `s := []int{1, 2, 3, 4}[1:2]`. What are `len` and `cap`?
3. Does `b := a` copy the values of a slice?
4. What does `copy(dst, src)` return?
5. A function runs `s[0] = 5`. Does the caller see it?
6. A function runs `s = append(s, 5)`. Is the caller's slice longer?
7. `bytes.Compare([]byte("a"), []byte("b"))`?
8. `bytes.Equal(nil, []byte{})`?
9. How do you sort without changing the original?
10. What does `[]int{2: 5}` contain?

<details><summary>Answers</summary>

1. `[2]int`, an array.
2. Length 1, capacity 3.
3. No. Both look at the same array.
4. The number of copied elements, the smaller of the two lengths.
5. Yes.
6. No. Return the slice.
7. -1.
8. `true`.
9. `slices.Sorted(slices.Values(s))`, or clone and then sort.
10. `[0 0 5]`.

</details>
