# OrderedDict
**Source:** https://www.geeksforgeeks.org/python/ordereddict-in-python/

> Notes are in my own words, with my own examples.

An **OrderedDict** is a dictionary with a few extra tools for the **order** of its keys.

> **The rule:** a normal dict already keeps the order, so use a normal dict. Take `OrderedDict` only when you must **move** keys, or when the order must count in `==`.

```python
from collections import OrderedDict

plain = {"b": 1, "a": 2, "c": 3}
ordered = OrderedDict(plain)

print(list(plain))
print(list(ordered))
print(ordered)
```
```text
['b', 'a', 'c']
['b', 'a', 'c']
OrderedDict({'b': 1, 'a': 2, 'c': 3})
```

Both keep the order in which the keys were added.

## Why does it exist?
Long ago, a normal dict did not promise any order. `OrderedDict` was the way to get one. Since Python 3.7 every dict keeps the order in which keys were added. So most old reasons are gone.

## Is a normal dict enough?

| You need | Normal dict enough? | Why |
|---|---|---|
| Loop in the order of adding | **Yes** | Guaranteed since 3.7 |
| JSON output in your order | **Yes** | `json.dumps` follows the dict |
| Sort by key or value | **Yes** | `dict(sorted(d.items()))` |
| Remove the **last** pair | **Yes** | `d.popitem()` |
| Loop backwards | **Yes** | `reversed(d)`, since 3.8 |
| Move a key to the end | Works, a bit clumsy | `d[k] = d.pop(k)` |
| Move a key to the **front** | **No** simple way | `move_to_end(k, last=False)` |
| Remove the **first** pair often | Better with OrderedDict | `popitem(last=False)` |
| `==` that also checks the order | **No** | OrderedDict does it |

## The three differences

### 1. `move_to_end`
```python
from collections import OrderedDict

tasks = OrderedDict(wash=1, cook=2, read=3)
tasks.move_to_end("wash")
print(list(tasks))

tasks.move_to_end("read", last=False)
print(list(tasks))
```
```text
['cook', 'read', 'wash']
['read', 'cook', 'wash']
```

`last=False` means "to the front".

### 2. `popitem` can choose the end
```python
from collections import OrderedDict

tasks = OrderedDict(wash=1, cook=2, read=3)
print(tasks.popitem())
print(tasks.popitem(last=False))
print(tasks)
```
```text
('read', 3)
('wash', 1)
OrderedDict({'cook': 2})
```

A normal dict only removes the last pair:

```python error
tasks = {"wash": 1, "cook": 2}
tasks.popitem(last=False)
```
```text
TypeError: dict.popitem() takes no keyword arguments
```

### 3. Equality checks the order
```python
from collections import OrderedDict

print({"a": 1, "b": 2} == {"b": 2, "a": 1})
print(OrderedDict(a=1, b=2) == OrderedDict(b=2, a=1))
print(OrderedDict(a=1, b=2) == {"b": 2, "a": 1})
```
```text
True
False
True
```

| Compare | Order counts? |
|---|---|
| dict and dict | No |
| OrderedDict and OrderedDict | **Yes** |
| OrderedDict and dict | No |

## A real use: a small cache
A **cache** keeps recent answers so they are not computed again. An **LRU** cache throws out the one that was **not used for the longest time** (least recently used).

```python
from collections import OrderedDict


class Cache:
    def __init__(self, size):
        self.size = size
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.size:
            self.data.popitem(last=False)


cache = Cache(2)
cache.put("delhi", 31)
cache.put("pune", 27)
cache.get("delhi")
cache.put("goa", 33)
print(list(cache.data))
```
```text
['delhi', 'goa']
```

- The end of the dict is "used just now". The front is "not used for a long time".
- `pune` was thrown out, because `delhi` was read after it.
- To cache the answers of a function, Python has this ready: `@functools.lru_cache(maxsize=100)`.

## Speed and memory
OrderedDict stores extra links between the keys. That makes `move_to_end` and `popitem(last=False)` fast, but it needs more memory than a dict. This is one more reason to take a normal dict by default.

## Common mistakes
- Using it only "to keep the order". A dict does that.
- Thinking it **sorts** the keys. It keeps the order of adding.
- Thinking a new value moves the key. `d["wash"] = 9` leaves `wash` in its place. Use `move_to_end`.
- `move_to_end("x")` with a missing key: `KeyError: 'x'`.

## Quick practice
1. You want to print settings in the order you wrote them. Which type?
2. How do you remove the oldest pair of an OrderedDict?
3. `OrderedDict(a=1, b=2) == {"b": 2, "a": 1}`: true or false?

<details><summary>Answers</summary>

1. A normal dict.
2. `d.popitem(last=False)`.
3. True. The order counts only between two OrderedDicts.

</details>

**One line to remember:** a dict keeps the order; an OrderedDict can also **change** it and compare it.

---
← [deque](10-deque.md) | [Section overview](README.md) · [Quick view](notes.md) | [defaultdict](12-defaultdict.md) →
