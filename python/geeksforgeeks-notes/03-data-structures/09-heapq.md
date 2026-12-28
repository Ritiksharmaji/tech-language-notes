# heapq (Heap Queue)
**Source:** https://www.geeksforgeeks.org/python/heap-queue-or-heapq-in-python/

> Notes are in my own words, with my own examples.

A **heap** is a list arranged so that the **smallest** item is always at the front, ready to take.

> **The rule:** `heap[0]` is always the smallest. The rest of the list is **not** fully sorted.

```python
import heapq

waiting = []
heapq.heappush(waiting, 40)
heapq.heappush(waiting, 10)
heapq.heappush(waiting, 30)
heapq.heappush(waiting, 20)

print(waiting[0])
print(waiting)
print(heapq.heappop(waiting))
print(heapq.heappop(waiting))
print(waiting)
```
```text
10
[10, 20, 30, 40]
10
20
[30, 40]
```

A heap in Python is a **normal list**. The functions in `heapq` keep it in the right shape. Java has a class for this: `PriorityQueue`. JavaScript has nothing built in.

## Why is `[10, 20, 30, 40]` a heap?
Think of a tree. Each parent is smaller than (or equal to) its two children.

```
        10
       /  \
     20    30
    /
  40
```

`[10, 40, 30, 50]` is a heap too, though it is not sorted: 10 is smaller than 40 and 30, and 40 is smaller than 50.

## The functions

| Function | What it does | Speed |
|---|---|---|
| `heap[0]` | Look at the smallest | Fast |
| `heappush(heap, x)` | Add | Fast: only one path in the tree changes |
| `heappop(heap)` | Take out the smallest | Fast: same reason |
| `heapify(a)` | Turn a list into a heap, in place | One pass over the list |
| `heappushpop(heap, x)` | Push, then pop | Faster than two calls |
| `heapreplace(heap, x)` | Pop, then push | Faster than two calls |
| `nsmallest(k, a)`, `nlargest(k, a)` | The k smallest or biggest, sorted | Good for a small k |
| `merge(a, b)` | Joins **sorted** groups, one item at a time | Needs little memory |

```python
import heapq

scores = [70, 15, 90, 40, 85]
print(heapq.nlargest(2, scores))
print(heapq.nsmallest(2, scores))

heapq.heapify(scores)
print(scores[0])

print(list(heapq.merge([1, 4, 9], [2, 3, 10])))
```
```text
[90, 85]
[15, 40]
15
[1, 2, 3, 4, 9, 10]
```

`nlargest` and `nsmallest` also accept `key=`, like `sorted`.

## Priority queue
A **priority queue** gives you the most important job first, not the oldest. Push tuples: `(priority, number, job)`. A small priority number means "do it first".

```python
import heapq
from itertools import count

order = count()
jobs = []


def add(priority, job):
    heapq.heappush(jobs, (priority, next(order), job))


add(2, {"name": "send bill"})
add(1, {"name": "fix the site"})
add(2, {"name": "reply to mail"})

while jobs:
    priority, _, job = heapq.heappop(jobs)
    print(priority, job["name"])
```
```text
1 fix the site
2 send bill
2 reply to mail
```

Why the number in the middle? Tuples are compared from left to right. With an equal priority, Python would compare the next part. Two dicts cannot be compared, so without the number you get an error. The number also keeps the older job first.

```python error
import heapq

jobs = []
heapq.heappush(jobs, (2, {"name": "send bill"}))
heapq.heappush(jobs, (2, {"name": "reply to mail"}))
```
```text
TypeError: '<' not supported between instances of 'dict' and 'dict'
```

## Max-heap: the biggest first
Since Python 3.14 there are functions that end in `_max`. In a max-heap, `heap[0]` is the **biggest**.

```python
import heapq

bids = [300, 950, 500]
heapq.heapify_max(bids)
heapq.heappush_max(bids, 700)

print(bids[0])
print(heapq.heappop_max(bids))
print(heapq.heappop_max(bids))
```
```text
950
950
700
```

| Min-heap | Max-heap (3.14 and newer) |
|---|---|
| `heapify` | `heapify_max` |
| `heappush` | `heappush_max` |
| `heappop` | `heappop_max` |
| `heappushpop` | `heappushpop_max` |
| `heapreplace` | `heapreplace_max` |

**In older versions** people store numbers with a minus sign. The biggest number becomes the smallest:

```python
import heapq

bids = []
for bid in [300, 950, 500]:
    heapq.heappush(bids, -bid)

print(-heapq.heappop(bids))
```
```text
950
```

You will see this trick in many code samples.

## Keep only the top 3
You read a long stream of numbers and want the 3 biggest. Keep a small heap with 3 items. The smallest of them is at the front, ready to be thrown out.

```python
import heapq

top = []
for score in [50, 91, 34, 77, 88, 12, 95]:
    if len(top) < 3:
        heapq.heappush(top, score)
    else:
        heapq.heappushpop(top, score)

print(sorted(top, reverse=True))
```
```text
[95, 91, 88]
```

Only 3 numbers are in memory, even if the stream has millions.

## Heap or sort?

| Need | Use |
|---|---|
| Everything in order, once | `sorted(a)` |
| Only the smallest or biggest one, once | `min(a)`, `max(a)` |
| New items keep coming, always take the smallest | **heap** |
| The top few of many | `nlargest`, `nsmallest` |
| First in, first out | [deque](10-deque.md) |

## Common mistakes
- Printing the heap and expecting sorted order. Only `heap[0]` is certain.
- Using `heap.append(x)` or `heap.pop()`. They ignore the heap rule. Use `heappush` and `heappop`.
- Mixing both kinds: `heappush` on a max-heap breaks the order, with no error message.
- `heappop` on an empty heap: `IndexError: index out of range`. Check `if heap:` first.
- `heapq.heapify(a)` gives back `None`. Do not write `a = heapq.heapify(a)`.

## Quick practice
1. Which item is `heap[0]` in a min-heap?
2. Is `[1, 5, 2, 9]` a valid min-heap?
3. Your code must run on Python 3.12. How do you get a max-heap?

<details><summary>Answers</summary>

1. The smallest.
2. Yes. 1 is smaller than 5 and 2, and 5 is smaller than 9.
3. Push `-x`, and put the minus sign on again after `heappop`.

</details>

**One line to remember:** a heap keeps the smallest item at the front, and only that one is sure.

---
← [Counter](08-counter.md) | [Section overview](README.md) · [Quick view](notes.md) | [deque](10-deque.md) →
