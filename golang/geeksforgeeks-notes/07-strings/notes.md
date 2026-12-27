# Strings — quick view
> Source topics: GeeksforGeeks Go tutorial, strings. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Strings](01-strings.md) | Bytes that never change; `range` gives runes |
| 02 | [Comparing](02-compare-strings.md) | `==` and `<`; `EqualFold` ignores the case |
| 03 | [Concatenating](03-concatenate-strings.md) | `+`, `strings.Join`, `strings.Builder` |
| 04 | [Trimming](04-trim-a-string.md) | Cuts the ends: a set or an exact piece |
| 05 | [Splitting](05-split-a-string.md) | `Split`, `Fields`, `Cut` |
| 06 | [Checking Characters](06-check-characters-present.md) | `Contains`, `ContainsRune`, `ContainsAny` |
| 07 | [Repeating](07-repeat-a-string.md) | `strings.Repeat(s, n)`, n not below 0 |
| 08 | [Finding the Index](08-find-the-index.md) | Byte position, or -1 |
| 09 | [Counting](09-count-repeated-characters.md) | `strings.Count` or `map[rune]int` |

## Bytes, runes, letters

| Text | Bytes `len(s)` | Runes | A reader sees |
|---|---|---|---|
| `cafe` | 4 | 4 | 4 |
| `café` (é as one rune) | 5 | 4 | 4 |
| `नमन` | 9 | 3 | 3 |
| `किताब` | 15 | 5 | 3 |

| Code | Works with |
|---|---|
| `len(s)`, `s[i]`, `s[a:b]`, `strings.Index` | Bytes |
| `for _, r := range s`, `[]rune(s)`, `utf8.RuneCountInString(s)` | Runes |

## I want to ...

| Job | Code |
|---|---|
| Compare | `a == b`, `a < b` |
| Compare without case | `strings.EqualFold(a, b)` |
| Join a list | `strings.Join(list, ", ")` |
| Mix text and numbers | `fmt.Sprintf("%s is %d", name, age)` |
| Remove spaces at the ends | `strings.TrimSpace(s)` |
| Remove an ending | `strings.TrimSuffix(s, ".csv")` |
| Get the words | `strings.Fields(s)` |
| Split `key=value` | `k, v, ok := strings.Cut(s, "=")` |
| Check | `strings.Contains(s, "x")` |
| Find | `strings.Index(s, "x")` |
| Count | `strings.Count(s, "x")` |
| Replace | `strings.ReplaceAll(s, "a", "b")` |

## Set of characters or whole piece?

| Set: any of these characters | Whole piece |
|---|---|
| `Trim`, `TrimLeft`, `TrimRight` | `TrimPrefix`, `TrimSuffix` |
| `ContainsAny` | `Contains` |
| `IndexAny` | `Index` |

## Build in a loop

```go
var b strings.Builder
for _, w := range words {
	b.WriteString(w)
}
s := b.String()
```

## Count every character, fixed order

```go
counts := map[rune]int{}
for _, r := range s {
	counts[r]++
}
for _, r := range slices.Sorted(maps.Keys(counts)) {
	fmt.Printf("%c = %d\n", r, counts[r])
}
```

## Mistakes to avoid
- `len(s)` as the number of letters.
- `s[0] = 'x'`: a string cannot change.
- `"Age: " + 20`: convert with `strconv.Itoa` or use `Sprintf`.
- `TrimRight("basic.csv", ".csv")` gives `basi`.
- `Split("", ",")` has length 1.
- `Index(...) > 0`: misses position 0.
- Not using the result: `strings.TrimSpace(s)` does not change `s`.
- `range` over a map: random order.

## Practice
1. What does `s[0]` give: a character or a byte?
2. `len("नम")`?
3. `strings.Trim("--a-b-", "-")`?
4. `strings.Split("a,,b", ",")` has how many parts?
5. What does `strings.Index("go", "x")` return?
6. `strings.ContainsAny("cab", "xyz")`?
7. `strings.Count("banana", "ana")`?
8. Best way to join 10,000 pieces in a loop?
9. Why can two strings that look like `é` be unequal?
10. What happens with `strings.Repeat("a", -1)`?

<details><summary>Answers</summary>

1. A byte, a number.
2. 6. Each letter takes 3 bytes.
3. `a-b`.
4. 3. The middle one is empty.
5. -1.
6. `false`.
7. 1. Matches don't overlap.
8. `strings.Builder`.
9. One is stored as a single rune, the other as `e` plus an accent rune.
10. The program panics.

</details>
