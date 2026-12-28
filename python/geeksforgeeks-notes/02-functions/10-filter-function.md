# filter()
**Source:** https://www.geeksforgeeks.org/python/filter-in-python/

> Notes are in my own words, with my own examples.

`filter()` **keeps** the items that pass a test, and drops the others.

> **The rule:** `filter(test, items)`. If `test(item)` is true, the item stays. The items themselves never change.

```python
def passed(mark):
    return mark >= 40


marks = [35, 80, 40, 12]
print(list(filter(passed, marks)))
```
```text
[80, 40]
```

| Mark | `passed(mark)` | Kept? |
|---|---|---|
| 35 | False | No |
| 80 | True | **Yes** |
| 40 | True | **Yes** |
| 12 | False | No |

In JavaScript this is `marks.filter(passed)`.

## `filter` or `map`?

| | `map` | `filter` |
|---|---|---|
| The function returns | The new value | Yes or no |
| Number of items | The same | The same or fewer |
| The values | Changed | Not changed |

The common mix-up, in one program:

```python
nums = [1, 2, 3, 4]
print(list(map(lambda n: n > 2, nums)))
print(list(filter(lambda n: n > 2, nums)))
```
```text
[False, False, True, True]
[3, 4]
```

`map` gives the **answers**. `filter` gives the **items**.

## Lazy, and only once
Like [map()](08-map-function.md), `filter` gives a lazy object, not a list. It has no `len` and no index, and it is empty after one pass.

```python
big = filter(lambda n: n > 10, [5, 20, 30])
for n in big:
    print(n)
print(list(big))
```
```text
20
30
[]
```

## The test can return any value
Python asks: is it **truthy** (counts as true) or **falsy** (counts as false)?

| Falsy values | Truthy |
|---|---|
| `False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`, `()` | Everything else |

Watch out: `[]` and `{}` are falsy in Python, but truthy in JavaScript.

**With `None` as the test**, `filter` drops all falsy items:

```python
answers = ["yes", "", None, "no", 0]
print(list(filter(None, answers)))
```
```text
['yes', 'no']
```

Be careful: `0` is dropped too. If 0 is a real value, test only for `None`:

```python
temperatures = [21, 0, None, -3]
print(list(filter(None, temperatures)))
print([t for t in temperatures if t is not None])
```
```text
[21, -3]
[21, 0, -3]
```

**With a ready method:**

```python
codes = ["12", "a7", "305"]
print(list(filter(str.isdigit, codes)))
```
```text
['12', '305']
```

## Filter a dictionary
Looping over a dictionary gives only the keys. Use `.items()`, or simply a comprehension:

```python
stock = {"pen": 0, "book": 12, "bag": 3}

print(dict(filter(lambda pair: pair[1] > 0, stock.items())))
print({name: count for name, count in stock.items() if count > 0})
```
```text
{'book': 12, 'bag': 3}
{'book': 12, 'bag': 3}
```

The second line is easier: `count` says more than `pair[1]`.

## Is a comprehension clearer?

```python
prices = [100, 250, 40]

print(list(map(lambda p: p * 2, filter(lambda p: p > 50, prices))))
print([p * 2 for p in prices if p > 50])
```
```text
[200, 500]
[200, 500]
```

| Situation | Clearer |
|---|---|
| The test already exists: `str.isdigit`, `passed` | `filter(passed, marks)` |
| You need a lambda | Comprehension with `if` |
| Keep some **and** change them | Comprehension |
| Count the matches | `sum(1 for m in marks if m >= 40)` |
| Only the **first** match | `next((m for m in marks if m >= 40), None)` |

```python
marks = [35, 80, 40, 12]
print(sum(1 for m in marks if m >= 40))
print(next((m for m in marks if m >= 40), None))
print(next((m for m in marks if m > 90), None))
```
```text
2
80
None
```

`next` stops at the first match, like `find` in JavaScript. The `None` is the answer when nothing matches.

To keep the items that **fail** the test, use `not` in a comprehension: `[m for m in marks if not passed(m)]`.

## Common mistakes
- Forgetting `list(...)`. You see `<filter object at 0x...>`.
- **Calling `len` on it:**

```python error
print(len(filter(None, [1, 0, 2])))
```
```text
TypeError: object of type 'filter' has no len()
```

- A test function with no `return`. It gives `None`, so every item is dropped.
- `filter(None, numbers)` when 0 is a real value.
- Trying to change items with `filter`. That is the job of `map`.

## Quick practice
1. What does `list(filter(None, [0, 1, "", "a"]))` give?
2. Write `list(filter(lambda w: len(w) > 3, words))` as a comprehension.
3. Can `filter` return more items than it got?

<details><summary>Answers</summary>

1. `[1, 'a']`.
2. `[w for w in words if len(w) > 3]`.
3. No. The same number or fewer.

</details>

**One line to remember:** `filter` asks yes or no, and keeps the yes items.

---
← [reduce()](09-reduce-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [Inner Functions](11-inner-functions.md) →
