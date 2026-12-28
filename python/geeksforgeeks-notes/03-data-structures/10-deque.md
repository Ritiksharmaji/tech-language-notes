# deque
**Source:** https://www.geeksforgeeks.org/python/deque-in-python/

> Notes are in my own words, with my own examples.

A **deque** (say "deck", short for double-ended queue) is a list-like row that is fast at **both** ends.

> **The rule:** add or remove at the left or the right end: fast. Reach into the middle: slow.

```python
from collections import deque

line = deque(["Asha", "Ravi"])
line.append("Zoya")
line.appendleft("Dev")
print(line)

print(line.popleft())
print(line.pop())
print(line)
```
```text
deque(['Dev', 'Asha', 'Ravi', 'Zoya'])
Dev
Zoya
deque(['Asha', 'Ravi'])
```

## Left and right

| | Left end | Right end |
|---|---|---|
| Add one | `appendleft(x)` | `append(x)` |
| Remove and get | `popleft()` | `pop()` |
| Add many | `extendleft(group)` | `extend(group)` |
| Look only | `d[0]` | `d[-1]` |

| | JavaScript array | Python deque |
|---|---|---|
| Remove the first | `a.shift()` | `d.popleft()` |
| Add at the start | `a.unshift(x)` | `d.appendleft(x)` |

`extendleft` adds the items one by one, so they end up in reverse:

```python
from collections import deque

d = deque([3])
d.extendleft([2, 1])
print(d)
```
```text
deque([1, 2, 3])
```

## Queue and stack

| Name | Rule | Code |
|---|---|---|
| **Queue** | First in, first out, like a ticket line | `append` + `popleft` |
| **Stack** | Last in, first out, like a pile of plates | `append` + `pop` |

```python
from collections import deque

tickets = deque()
tickets.append("T1")
tickets.append("T2")
tickets.append("T3")

while tickets:
    print("serving", tickets.popleft())
```
```text
serving T1
serving T2
serving T3
```

For a stack, a normal [list](02-lists.md) is just as good, because it only uses the right end.

## Keep only the last few: `maxlen`
With `maxlen`, the deque has a limit. When it is full, a new item pushes one out at the **other** end.

```python
from collections import deque

recent = deque(maxlen=3)
for page in ["home", "shop", "cart", "pay"]:
    recent.append(page)

print(recent)
print(list(recent))
```
```text
deque(['shop', 'cart', 'pay'], maxlen=3)
['shop', 'cart', 'pay']
```

Good for "last 10 searches" or "last 5 lines of a file": `deque(file, maxlen=5)`.

## Rotate
`rotate(1)` moves the last item to the front. `rotate(-1)` moves the first item to the end.

```python
from collections import deque

turn = deque(["Isha", "Kabir", "Meera"])
turn.rotate(-1)
print(turn)
turn.rotate(2)
print(turn)
```
```text
deque(['Kabir', 'Meera', 'Isha'])
deque(['Meera', 'Isha', 'Kabir'])
```

## Deque or list?

| Action | List | Deque | Why |
|---|---|---|---|
| Add or remove at the right | Fast | Fast | Only the end changes |
| Add or remove at the left | **Slow** | Fast | In a list, all others must move |
| Read `x[0]`, `x[-1]` | Fast | Fast | |
| Read the middle of a big one | Fast | **Slow** | A deque is many small blocks in a chain. It must walk along them |
| Slice `x[1:3]` | Yes | **No** | |
| Sort | `x.sort()` | `sorted(x)` gives a list | |

For a list with 20 items you will not feel the difference. For 100,000 items and many `pop(0)` calls you will.

## Moving average
The average of the last 3 numbers, each time a new number comes:

```python
from collections import deque

window = deque(maxlen=3)
for rain in [10, 20, 30, 40]:
    window.append(rain)
    if len(window) == 3:
        print(list(window), sum(window) / 3)
```
```text
[10, 20, 30] 20.0
[20, 30, 40] 30.0
```

## Common mistakes
- **A slice of a deque.** Use `list(d)[0:2]`.

```python error
from collections import deque

d = deque([1, 2, 3])
print(d[0:2])
```
```text
TypeError: sequence index must be integer, not 'slice'
```

- `popleft()` on an empty deque: `IndexError: pop from an empty deque`. Check `if d:` first.
- `d.insert(1, x)` on a full deque with `maxlen`: `IndexError: deque already at its maximum size`.
- `deque("tea")` makes three letters. For one word write `deque(["tea"])`.
- Adding or removing inside `for x in d:` gives `RuntimeError: deque mutated during iteration`. Use `while d:`.

## Quick practice
1. Which two methods make a queue?
2. `d = deque([1, 2, 3], maxlen=3)`, then `d.appendleft(0)`. What is in `d`?
3. You often read `x[5000]`. List or deque?

<details><summary>Answers</summary>

1. `append` and `popleft`.
2. `0, 1, 2`. The 3 fell out at the right end.
3. List. A deque is slow in the middle.

</details>

**One line to remember:** use a deque when you work at both ends, above all for `popleft`.

---
← [heapq (Heap Queue)](09-heapq.md) | [Section overview](README.md) · [Quick view](notes.md) | [OrderedDict](11-ordereddict.md) →
