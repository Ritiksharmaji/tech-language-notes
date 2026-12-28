# List Comprehension
**Source:** https://www.geeksforgeeks.org/python/python-list-comprehension/

> Notes are in my own words, with my own examples.

A **list comprehension** builds a new list from another group of values, in one line.

> **The rule:** `[what_to_keep for item in group if condition]`. The `if` part is optional.

```python
prices = [40, 120, 75, 300]

with_tax = []
for p in prices:
    with_tax.append(p + 10)
print(with_tax)

with_tax = [p + 10 for p in prices]
print(with_tax)
```
```text
[50, 130, 85, 310]
[50, 130, 85, 310]
```

Both do the same work. The second one says it in one line.

## Read it in this order

```
[ p + 10      for p in prices      if p > 50 ]
  3. keep     1. take each one     2. only if
```

| | JavaScript | Python |
|---|---|---|
| Change each | `a.map(p => p + 10)` | `[p + 10 for p in a]` |
| Keep some | `a.filter(p => p > 50)` | `[p for p in a if p > 50]` |
| Both | `a.filter(...).map(...)` | `[p + 10 for p in a if p > 50]` |

Python also has `map()` and `filter()`, but a comprehension is usually easier to read.

## The types

| Type | Form |
|---|---|
| Change each | `[f(x) for x in a]` |
| Keep some | `[x for x in a if test]` |
| Choose one of two values | `[x if test else y for x in a]` |
| Two loops | `[(x, y) for x in a for y in b]` |
| Table (list of lists) | `[[0 for c in range(3)] for r in range(2)]` |

### `if` at the end, or `if ... else` at the start?

```python
marks = [35, 80, 52, 20]

print([m for m in marks if m >= 40])
print(["pass" if m >= 40 else "fail" for m in marks])
```
```text
[80, 52]
['fail', 'pass', 'pass', 'fail']
```

- `if` at the **end** is a filter. The new list can be shorter.
- `if ... else` at the **start** chooses a value. The new list has the same length.

### Two loops
The loops run in the order you read them: the left one is the outer loop.

```python
sizes = ["S", "M"]
colours = ["red", "blue"]
print([f"{s}-{c}" for s in sizes for c in colours])

table = [[1, 2, 3], [4, 5, 6]]
print([n for row in table for n in row])
print([[row[i] for row in table] for i in range(3)])
```
```text
['S-red', 'S-blue', 'M-red', 'M-blue']
[1, 2, 3, 4, 5, 6]
[[1, 4], [2, 5], [3, 6]]
```

- The second line makes a table **flat**: one simple list.
- The third line turns rows into columns.

Python 3.15 also allows `[*row for row in table]` for the flat list. In older versions it is a syntax error, so the two-loop form is safer.

## The same idea with other brackets

| Brackets | You get | Example |
|---|---|---|
| `[...]` | List | `[n * n for n in range(4)]` |
| `{...}` | [Set](05-sets.md) | `{len(w) for w in words}` |
| `{k: v ...}` | [Dict](04-dictionaries.md) | `{w: len(w) for w in words}` |
| `(...)` | **Generator**: gives values one by one, no list in memory | `sum(n * n for n in range(4))` |

```python
words = ["tea", "rice", "dal"]
print({w: len(w) for w in words})
print(sorted({len(w) for w in words}))
print(sum(len(w) for w in words))
```
```text
{'tea': 3, 'rice': 4, 'dal': 3}
[3, 4]
10
```

`(...)` does not make a tuple. For a tuple write `tuple(n * n for n in range(4))`.

## The loop name stays inside
```python
n = "outside"
squares = [n * n for n in range(4)]
print(squares, n)
```
```text
[0, 1, 4, 9] outside
```

The `n` in the comprehension is separate. Your outer `n` is safe. A normal `for` loop would change it.

## When to use it
- **Yes:** a new list, one simple change, one simple test.
- **No:** three loops, long conditions, or `try`. Write a normal loop.
- **No:** when you only want an action, like printing. `[print(x) for x in a]` builds a useless list of `None`.
- With huge data, use `(...)` inside `sum`, `max` or `any`, so no full list is stored.

## Common mistakes
- **`if` without `else` at the start:**

```python error
print([m if m > 40 for m in [35, 80]])
```
```text
SyntaxError: expected 'else' after 'if' expression
```

- **A pair without brackets.** Write `[(n, n * n) for n in ...]`.

```python error
print([n, n * n for n in range(3)])
```
```text
SyntaxError: did you forget parentheses around the comprehension target?
```

- Loops in the wrong order: `[n for n in row for row in table]` gives a `NameError`, because `row` is not known yet.
- Changing the old list in the comprehension. It should only build a new one.

## Quick practice
1. Write the even numbers from 1 to 10 as a list.
2. Make `{"a": 1, "b": 2}` from `pairs = [("a", 1), ("b", 2)]` with a comprehension.
3. What is the length of `["x" if n else "y" for n in [0, 1, 0]]`?

<details><summary>Answers</summary>

1. `[n for n in range(1, 11) if n % 2 == 0]`.
2. `{key: value for key, value in pairs}`.
3. 3. `if ... else` at the start does not remove anything.

</details>

**One line to remember:** `[keep for item in group if test]`: a small loop that builds a list.

---
← [Arrays](06-arrays.md) | [Section overview](README.md) · [Quick view](notes.md) | [Counter](08-counter.md) →
