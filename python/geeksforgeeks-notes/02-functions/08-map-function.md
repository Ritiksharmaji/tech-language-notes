# map()
**Source:** https://www.geeksforgeeks.org/python/python-map-function/

> Notes are in my own words, with my own examples.

`map()` runs a function on **every item** and gives you the results.

> **The rule:** `map(function, items)`. The same number of items comes out. Put `list(...)` around it to see them.

```python
def with_tax(price):
    return price + price // 10


prices = [100, 250, 40]
print(list(map(with_tax, prices)))
print(prices)
```
```text
[110, 275, 44]
[100, 250, 40]
```

The old list does not change.

| | JavaScript | Python |
|---|---|---|
| Write it as | `prices.map(withTax)` | `map(with_tax, prices)` |
| Gives | A new array | A **map object**, not a list |
| Callback gets | item, index, array | Only the item |

## A map object is lazy
**Lazy** means: it does the work only when someone asks for the next item. It is also used up after one pass.

```python
def double(n):
    print("working on", n)
    return n * 2


result = map(double, [1, 2])
print("nothing has run yet")
print(list(result))
print(list(result))
```
```text
nothing has run yet
working on 1
working on 2
[2, 4]
[]
```

The second `list(result)` is empty, because the items were already taken.

| You want | Works on a map object? | Do this |
|---|---|---|
| A `for` loop | Yes | `for x in result:` |
| `sum(result)`, `max(result)` | Yes | Use it once |
| `result[0]` | **No** | `list(result)[0]` |
| `len(result)` | **No** | `len(list(result))` |
| Loop over it twice | **No** | Save `list(result)` first |

## What you can pass as the function

| Function | Example | Result |
|---|---|---|
| Built-in | `map(int, ["4", "7"])` | 4, 7 |
| Method of a type | `map(str.upper, ["a", "b"])` | A, B |
| Your own | `map(with_tax, prices)` | see above |
| [Lambda](07-lambda-functions.md) | `map(lambda n: n + 1, [1, 2])` | 2, 3 |

The most common use is reading numbers from one line of input:

```python stdin:4_7
a, b = map(int, input("Two numbers: ").split())
print(a + b)
```
```text
Two numbers: 4 7
11
```

`split()` gives `["4", "7"]`, and `map(int, ...)` makes numbers of them.

## Two lists at once
Give the function two parameters and `map` two lists. It stops at the **shortest** list.

```python
prices = [10, 20, 30]
counts = [2, 1]

print(list(map(lambda p, c: p * c, prices, counts)))
```
```text
[20, 20]
```

The 30 is lost without a warning. From Python 3.14, `strict=True` gives an error when the lengths differ:

```python error
prices = [10, 20, 30]
counts = [2, 1]

print(list(map(lambda p, c: p * c, prices, counts, strict=True)))
```
```text
ValueError: map() argument 2 is shorter than argument 1
```

## Is a comprehension clearer?
A **list comprehension** builds a list in one line: `[work for item in items]`. If you would write a lambda, use it in place of `map`.

```python
prices = [100, 250, 40]

print(list(map(lambda p: p - 5, prices)))
print([p - 5 for p in prices])
print([p - 5 for p in prices if p > 50])
```
```text
[95, 245, 35]
[95, 245, 35]
[95, 245]
```

| Situation | Clearer |
|---|---|
| The function already exists: `int`, `str.strip` | `map(int, words)` |
| You need a lambda | Comprehension |
| You also want to skip some items | Comprehension with `if` |
| You need a real list | Comprehension |
| You only want to **do** something, like print | A `for` loop |

More: [List Comprehension](../03-data-structures/07-list-comprehension.md).

## Common mistakes
- **Printing the map object.** You see `<map object at 0x...>`. Add `list(...)`.
- **Using an index:**

```python error
result = map(int, ["4", "7"])
print(result[0])
```
```text
TypeError: 'map' object is not subscriptable
```

- Adding brackets: `map(double(), nums)`. Pass the name `double`.
- Expecting your list to change. `map` gives new values.
- Using the same map object twice. The second time it is empty.

## Quick practice
1. What does `list(map(len, ["hi", "hello"]))` give?
2. Write `list(map(lambda n: n * 3, nums))` as a comprehension.
3. Why does `map(print, names)` show nothing?

<details><summary>Answers</summary>

1. `[2, 5]`.
2. `[n * 3 for n in nums]`.
3. It is lazy. Nobody asks for the items. Use a `for` loop.

</details>

**One line to remember:** `map` changes every item, lazily, and works once.

---
← [Lambda Functions](07-lambda-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [reduce()](09-reduce-function.md) →
