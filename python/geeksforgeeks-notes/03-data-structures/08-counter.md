# Counter
**Source:** https://www.geeksforgeeks.org/python/counters-in-python-set-1/

> Notes are in my own words, with my own examples.

A **Counter** is a dictionary that counts for you: each item is a key, and its count is the value.

> **The rule:** give `Counter` any group of hashable items. A missing item has the count **0**, not an error.

```python
from collections import Counter

orders = ["tea", "coffee", "tea", "juice", "tea", "coffee"]
count = Counter(orders)

print(count)
print(count["tea"])
print(count["milk"])
print(count.most_common(1))
```
```text
Counter({'tea': 3, 'coffee': 2, 'juice': 1})
3
0
[('tea', 3)]
```

**Hashable** means the item does not change: a string, a number, a tuple. See [Dictionaries](04-dictionaries.md).

## The same work by hand

| Way | Code |
|---|---|
| Normal dict | `d[x] = d.get(x, 0) + 1` in a loop |
| [defaultdict](12-defaultdict.md) | `d[x] += 1` in a loop |
| Counter | `Counter(items)`, no loop |

## Ways to make one

| Code | Counts |
|---|---|
| `Counter("banana")` | Letters: a 3, n 2, b 1 |
| `Counter(["x", "y", "x"])` | List items |
| `Counter(text.split())` | Words |
| `Counter({"pen": 4})` or `Counter(pen=4)` | Counts you already know |
| `Counter()` | Empty, ready to fill |

## Useful methods

| Method | Gives |
|---|---|
| `c.most_common(2)` | The 2 biggest, as a list of `(item, count)` |
| `c.most_common()` | All, biggest first |
| `c.total()` | All counts added together |
| `c.elements()` | Each item as often as its count |
| `c.update(more)` | **Adds** to the counts |
| `c.subtract(other)` | Takes away. A count may go below 0 |

```python
from collections import Counter

votes = Counter(["Asha", "Ravi", "Asha"])
votes.update(["Ravi", "Ravi", "Dev"])

print(votes.most_common())
print(votes.total())
print(len(votes))
print(sorted(votes.elements()))
```
```text
[('Ravi', 3), ('Asha', 2), ('Dev', 1)]
6
3
['Asha', 'Asha', 'Dev', 'Ravi', 'Ravi', 'Ravi']
```

- `total()` is the number of votes. `len()` is the number of **different** names.
- `update` on a normal dict replaces a value. On a Counter it adds.
- With equal counts, the item that was seen first comes first.

## Math with counters

```python
from collections import Counter

shelf = Counter(pen=5, book=2)
sold = Counter(pen=3, book=2, bag=1)

print(shelf + sold)
print(shelf - sold)
print(shelf & sold)
print(shelf | sold)

shelf.subtract(sold)
print(shelf)
```
```text
Counter({'pen': 8, 'book': 4, 'bag': 1})
Counter({'pen': 2})
Counter({'pen': 3, 'book': 2})
Counter({'pen': 5, 'book': 2, 'bag': 1})
Counter({'pen': 2, 'book': 0, 'bag': -1})
```

| Sign | Meaning | Keeps 0 and minus counts? |
|---|---|---|
| `a + b` | Add | No |
| `a - b` | Take away | **No** |
| `a & b` | The smaller count | No |
| `a \| b` | The bigger count | No |
| `a.subtract(b)` | Take away, changes `a` | **Yes** |

So use `-` for "what is left", and `subtract` when you want to see what is missing (`bag: -1`).

## Two small uses
**Same letters?** (an anagram)

```python
from collections import Counter

print(Counter("listen") == Counter("silent"))
print(Counter("hello") == Counter("world"))
```
```text
True
False
```

**Can I build this word from these letters?**

```python
from collections import Counter

letters = Counter("aabnrt")
print(Counter("bat") <= letters)
print(Counter("butter") <= letters)
```
```text
True
False
```

`a <= b` means: for each item, `a` does not need more than `b` has.

## When to use it
- "How many of each?" and "Which is the most common?"
- Comparing two groups where the number of repeats matters. A [set](05-sets.md) forgets repeats.

## Common mistakes
- **Setting a count to 0 does not remove the item.**

```python
from collections import Counter

c = Counter("aab")
c["b"] = 0
print(c, "b" in c, len(c))
del c["b"]
print(c)
```
```text
Counter({'a': 2, 'b': 0}) True 2
Counter({'a': 2})
```

- `Counter("tea")` counts letters. For one word write `Counter(["tea"])`.
- `Counter(5)`: `TypeError: 'int' object is not iterable`. It needs a group of items.
- `most_common(1)` gives a **list** with one pair. The name is `most_common(1)[0][0]`.

## Quick practice
1. How do you find the most common word in `text`?
2. `c = Counter("aab")`. What is `c["z"]`?
3. `Counter(a=1) - Counter(a=3)` is what?

<details><summary>Answers</summary>

1. `Counter(text.split()).most_common(1)[0][0]`.
2. `0`, and `z` is not added.
3. `Counter()`, empty. The `-` sign drops counts below 1.

</details>

**One line to remember:** `Counter(items)` answers "how many of each?", and `most_common` answers "which are the biggest?".

---
← [List Comprehension](07-list-comprehension.md) | [Section overview](README.md) · [Quick view](notes.md) | [heapq (Heap Queue)](09-heapq.md) →
