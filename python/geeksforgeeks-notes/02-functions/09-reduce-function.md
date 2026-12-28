# reduce()
**Source:** https://www.geeksforgeeks.org/python/reduce-in-python/

> Notes are in my own words, with my own examples.

`reduce()` joins all items into **one value**, two at a time.

> **The rule:** `reduce(function, items, start)`. The function gets **the result so far** and **the next item**.

It is not a built-in. You must import it from `functools`.

```python
from functools import reduce


def multiply(so_far, item):
    return so_far * item


print(reduce(multiply, [2, 3, 4]))
```
```text
24
```

## Step by step

| Step | `so_far` | `item` | Result |
|---|---|---|---|
| 1 | 2 | 3 | 6 |
| 2 | 6 | 4 | **24** |

Without a start value, the first item becomes the first `so_far`. It is the same as this loop:

```python
numbers = [2, 3, 4]

so_far = numbers[0]
for item in numbers[1:]:
    so_far = so_far * item
print(so_far)
```
```text
24
```

| | JavaScript | Python |
|---|---|---|
| Write it as | `nums.reduce(fn, 0)` | `reduce(fn, nums, 0)` |
| Function gets | total, item, index, array | total, item |

## The start value

| Items | No start value | With start value `0` |
|---|---|---|
| `[2, 3]` | Begins with 2 | Begins with 0 |
| `[5]` | Gives 5, the function never runs | The function runs once |
| `[]` | **Error** | Gives 0 |

```python
from functools import reduce

print(reduce(lambda a, b: a + b, [5], 100))
print(reduce(lambda a, b: a + b, [], 0))
```
```text
105
0
```

From Python 3.14 you can also write it by name: `reduce(add, items, initial=0)`.

You **need** a start value when the result has a different type from the items. Here the items are words and the result is a number:

```python
from functools import reduce

words = ["tea", "milk", "sugar"]
print(reduce(lambda total, word: total + len(word), words, 0))
```
```text
12
```

## Is there a clearer way? Usually yes

| `reduce` code | Clearer |
|---|---|
| `reduce(lambda a, b: a + b, nums)` | `sum(nums)` |
| `reduce(lambda a, b: a * b, nums)` | `math.prod(nums)` |
| `reduce(lambda a, b: a if a > b else b, nums)` | `max(nums)` |
| `reduce(lambda a, b: a + b, words)` | `"".join(words)` |
| `reduce(lambda a, b: a and b, flags)` | `all(flags)` |
| Count words by their length | A `for` loop, or [Counter](../03-data-structures/08-counter.md) |

```python
import math

nums = [2, 3, 4]
words = ["tea", "milk", "sugar"]

print(sum(nums), math.prod(nums), max(nums))
print("-".join(words))
print(sum(len(word) for word in words))
```
```text
9 24 4
tea-milk-sugar
12
```

`sum` says what it does. With `reduce` the reader must run the steps in the head. This is why `reduce` is not a built-in any more: Python 3 moved it into `functools`.

## When `reduce` is right
Use it when you apply the **same two-item function** many times, and no ready function exists. Example: walk into nested data, one key at a time.

```python
from functools import reduce

settings = {"app": {"theme": {"color": "blue"}}}
path = ["app", "theme", "color"]

print(reduce(lambda data, key: data[key], path, settings))
```
```text
blue
```

The steps: `settings["app"]`, then `["theme"]`, then `["color"]`.

## See every step: `accumulate`
`accumulate` works like `reduce`, but gives **all** the middle results.

```python
from itertools import accumulate

daily_sales = [100, 50, 200]
print(list(accumulate(daily_sales)))
```
```text
[100, 150, 350]
```

This is a running total.

## Common mistakes
- **Forgetting the import:** `NameError: name 'reduce' is not defined`.
- **An empty list with no start value:**

```python error
from functools import reduce

print(reduce(lambda a, b: a + b, []))
```
```text
TypeError: reduce() of empty iterable with no initial value
```

- Mixing up the order. In Python the function comes first, then the items, then the start value.
- Using `reduce` where `sum`, `max` or `join` is enough.

## Quick practice
1. What does `reduce(lambda a, b: a - b, [10, 3, 2])` give?
2. Which function is clearer for adding numbers?
3. What is the result of `reduce(f, [7])`?

<details><summary>Answers</summary>

1. `5`. First 10 - 3 = 7, then 7 - 2 = 5.
2. `sum`.
3. `7`. With one item and no start value, `f` never runs.

</details>

**One line to remember:** `reduce` turns many items into one, but look for `sum`, `max` or `join` first.

---
← [map()](08-map-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [filter()](10-filter-function.md) →
