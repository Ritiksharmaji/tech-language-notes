# DSA Libraries
**Source:** https://www.geeksforgeeks.org/python/python-dsa-libraries/

> Notes are in my own words, with my own examples.

**DSA** means data structures and algorithms. Python has many of them ready, so you do not write a heap or a queue yourself.

> **The rule:** look in the standard library first. It needs no install.

```python
from collections import Counter
from heapq import nlargest

votes = ["tea", "coffee", "tea", "juice", "tea", "coffee"]
print(Counter(votes).most_common(2))
print(nlargest(2, [40, 95, 70, 88]))
```
```text
[('tea', 3), ('coffee', 2)]
[95, 88]
```

## Which one do I need?

| I need | Use | Page |
|---|---|---|
| A stack (last in, first out) | A list: `append`, `pop` | [Lists](../03-data-structures/02-lists.md) |
| A queue (first in, first out) | `collections.deque` | [deque](../03-data-structures/10-deque.md) |
| Always the smallest item | `heapq` | [heapq](../03-data-structures/09-heapq.md) |
| To count things | `collections.Counter` | [Counter](../03-data-structures/08-counter.md) |
| To group things | `collections.defaultdict` | [defaultdict](../03-data-structures/12-defaultdict.md) |
| Search in a sorted list | `bisect` | below |
| Combinations, pairs, running totals | `itertools` | below |
| To remember results | `functools.cache` | below |
| gcd, factorial, square root | `math` | below |

## `collections` and `heapq`: a short look

```python
from collections import defaultdict, deque
import heapq

queue = deque(["Asha", "Ravi"])
queue.append("Neha")
print(queue.popleft())

by_letter = defaultdict(list)
for word in ["pen", "bag", "pin"]:
    by_letter[word[0]].append(word)
print(dict(by_letter))

jobs = [(3, "sweep"), (1, "cook"), (2, "wash")]
heapq.heapify(jobs)
print(heapq.heappop(jobs))
```
```text
Asha
{'p': ['pen', 'pin'], 'b': ['bag']}
(1, 'cook')
```

## `bisect`: binary search
**Binary search** halves a **sorted** list again and again. For a million items it needs about 20 steps.

| Function | Gives |
|---|---|
| `bisect_left(a, x)` | The first place where `x` can go |
| `bisect_right(a, x)` | The place after all equal items |
| `insort(a, x)` | Puts `x` in, and the list stays sorted |

```python
from bisect import bisect_left, bisect_right, insort

marks = [40, 55, 55, 70, 90]
print(bisect_left(marks, 55), bisect_right(marks, 55))
insort(marks, 60)
print(marks)


def contains(sorted_list, value):
    i = bisect_left(sorted_list, value)
    return i < len(sorted_list) and sorted_list[i] == value


print(contains(marks, 70), contains(marks, 71))
```
```text
1 3
[40, 55, 55, 60, 70, 90]
True False
```

`right - left` is the number of equal items: `3 - 1 = 2`.

## `itertools`: tools for loops
They give [iterators](../04-oop/09-iterators.md), so use `list(...)` to see the values.

| Function | Gives | How many for n items |
|---|---|---|
| `combinations(x, 2)` | Pairs, order does not matter | n(n−1)/2 |
| `permutations(x, 2)` | Pairs, order matters | n(n−1) |
| `product(x, y)` | Every item of x with every item of y | n × m |
| `accumulate(x)` | Running totals | n |
| `pairwise(x)` | Neighbours | n−1 |
| `chain(x, y)` | One after the other | n + m |

```python
from itertools import accumulate, combinations, pairwise, permutations, product

names = ["A", "B", "C"]
print(list(combinations(names, 2)))
print(len(list(permutations(names, 2))))
print(list(product([1, 2], ["x", "y"])))
print(list(accumulate([10, 20, 5])))
print([b - a for a, b in pairwise([3, 7, 12])])
```
```text
[('A', 'B'), ('A', 'C'), ('B', 'C')]
6
[(1, 'x'), (1, 'y'), (2, 'x'), (2, 'y')]
[10, 30, 35]
[4, 5]
```

`groupby` groups only **neighbours**, so sort first:

```python
from itertools import groupby

words = ["ant", "bee", "cat", "goat", "duck"]
words.sort(key=len)
for size, group in groupby(words, key=len):
    print(size, list(group))
```
```text
3 ['ant', 'bee', 'cat']
4 ['goat', 'duck']
```

## `functools`: remember results
`@cache` keeps every answer. This is **memoization**, the main trick of dynamic programming.

```python
from functools import cache

calls = 0


@cache
def ways(steps):
    """Ways to climb the stairs with 1 or 2 steps at a time."""
    global calls
    calls += 1
    if steps <= 1:
        return 1
    return ways(steps - 1) + ways(steps - 2)


print(ways(30), calls)
```
```text
1346269 31
```

Without `@cache` the same call needs more than a million calls. The arguments must be hashable: a tuple works, a list does not.

`reduce` is also in `functools`: see [reduce()](../02-functions/09-reduce-function.md).

## `math`

```python
import math

print(math.gcd(12, 18), math.lcm(4, 6))
print(math.factorial(5), math.comb(5, 2))
print(math.isqrt(50), math.inf > 10 ** 100)
```
```text
6 12
120 10
7 True
```

- `comb(5, 2)` = how many pairs from 5 items. `isqrt` = whole square root.
- `math.inf` is a good start value when you look for a minimum.

## All together: shortest path
**Dijkstra's algorithm** finds the cheapest way in a graph. `heapq` does the hard part.

```python
import heapq
import math

roads = {
    "Home": [("Park", 2), ("Mall", 6)],
    "Park": [("Mall", 3), ("Office", 8)],
    "Mall": [("Office", 1)],
    "Office": [],
}


def cheapest(start, goal):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        cost, place = heapq.heappop(heap)
        if place == goal:
            return cost
        if cost > best[place]:
            continue
        for neighbour, extra in roads[place]:
            new = cost + extra
            if new < best.get(neighbour, math.inf):
                best[neighbour] = new
                heapq.heappush(heap, (new, neighbour))
    return None


print(cheapest("Home", "Office"))
```
```text
6
```

The way is Home → Park → Mall → Office: 2 + 3 + 1.

## Third-party libraries
These need `pip install`. I did not run them for this page.

Install these with `pip`, only when the standard library is not enough.

| Library | For |
|---|---|
| `numpy` | Fast arrays and matrices |
| `networkx` | Graphs and graph algorithms |
| `sortedcontainers` | A list, set or dictionary that stays sorted |
| `scipy` | Scientific algorithms |

## Common mistakes
- `bisect` on a list that is not sorted. There is no error, only a wrong answer.
- `list.pop(0)` for a queue. It moves all other items. Use `deque.popleft()`.
- `groupby` without sorting first.
- Printing an `itertools` result: you see `<itertools.combinations object ...>`. Use `list(...)`.
- A list as an argument of a cached function:

```python error
from functools import cache


@cache
def total(numbers):
    return sum(numbers)


total([1, 2])
```
```text
TypeError: unhashable type: 'list'
```

## Quick practice
1. Which tool gives you the 3 smallest prices from a long list?
2. How many pairs does `combinations(range(4), 2)` give?
3. Why is `bisect` faster than `in` for a big sorted list?

<details><summary>Answers</summary>

1. `heapq.nsmallest(3, prices)`
2. 6
3. It halves the list each time. `in` checks the items one by one.

</details>

**One line to remember:** `collections` stores, `heapq` gives the smallest, `bisect` searches, `itertools` combines, `functools.cache` remembers.

---
← [Modules](02-modules.md) | [Section overview](README.md) · [Quick view](notes.md) | [GUI Libraries](04-gui-libraries.md) →
