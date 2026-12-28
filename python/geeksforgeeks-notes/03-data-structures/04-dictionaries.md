# Dictionaries
**Source:** https://www.geeksforgeeks.org/python/python-dictionary/

> Notes are in my own words, with my own examples.

A **dictionary** (`dict`) stores pairs: a **key** and its **value**. You give the key and get the value.

> **The rule:** each key exists only once, and a key must be **hashable** (a value that does not change).

```python
stock = {"tea": 12, "rice": 5}
stock["dal"] = 8
stock["tea"] = 10

print(stock)
print(stock["rice"])
print("ghee" in stock)
print(len(stock))
```
```text
{'tea': 10, 'rice': 5, 'dal': 8}
5
False
3
```

A new key adds a pair. An old key gets the new value.

## Compared with JavaScript

| | JS object | Python dict |
|---|---|---|
| Read | `stock.tea` or `stock["tea"]` | Only `stock["tea"]` |
| Key type | Text or symbol | Any hashable value |
| Quotes around text keys | Optional | **Needed** |
| Missing key | `undefined` | `KeyError` |

A Python dict is closer to a JavaScript `Map` or a Java `HashMap`.

## Reading a key that may be missing

| Code | Key missing? |
|---|---|
| `d["x"]` | Error: `KeyError: 'x'` |
| `d.get("x")` | `None` |
| `d.get("x", 0)` | `0` |
| `d.setdefault("x", 0)` | Gives `0` **and stores it** |

```python
stock = {"tea": 12}
print(stock.get("salt"), stock.get("salt", 0))
print(stock)
print(stock.setdefault("salt", 0))
print(stock)
```
```text
None 0
{'tea': 12}
0
{'tea': 12, 'salt': 0}
```

If you often need a default, see [defaultdict](12-defaultdict.md).

## Looping: keys, values, items
```python
prices = {"pen": 10, "book": 60}

for name in prices:
    print(name)

for name, price in prices.items():
    print(f"{name} costs {price}")

print(sum(prices.values()))
```
```text
pen
book
pen costs 10
book costs 60
70
```

A loop over the dict itself gives the **keys**.

## Views are live
`keys()`, `values()` and `items()` give a **view**: a window on the dict, not a copy. When the dict changes, the view changes too.

```python
prices = {"pen": 10}
names = prices.keys()
saved = list(prices)

prices["book"] = 60
print(names)
print(saved)

other = {"book": 55, "bag": 700}
print(prices.keys() & other.keys())
```
```text
dict_keys(['pen', 'book'])
['pen']
{'book'}
```

- For a fixed copy, or for an index like `[0]`, use `list(...)`.
- Key views work with `&`, `|` and `-`, like [sets](05-sets.md).

## Order
A dict keeps the order in which keys were **first added** (guaranteed since Python 3.7). A new value does not move the key. It is not sorted.

```python
marks = {"Ravi": 60, "Asha": 90}
marks["Zoya"] = 75
marks["Ravi"] = 65
print(marks)
print(dict(sorted(marks.items())))
print(dict(sorted(marks.items(), key=lambda pair: pair[1], reverse=True)))
print({"a": 1, "b": 2} == {"b": 2, "a": 1})
```
```text
{'Ravi': 65, 'Asha': 90, 'Zoya': 75}
{'Asha': 90, 'Ravi': 65, 'Zoya': 75}
{'Asha': 90, 'Zoya': 75, 'Ravi': 65}
True
```

For equality, the order does not matter.

## Remove, join, build

| Need | Code |
|---|---|
| Remove and get the value | `d.pop("tea")`, or `d.pop("tea", None)` if it may be missing |
| Remove only | `del d["tea"]` |
| Remove the last added pair | `d.popitem()` |
| Join into a new dict | `a \| b` (on the same key, `b` wins) |
| Add into an old dict | `a.update(b)` or `a \|= b` |
| Build with a loop | `{n: n * n for n in range(3)}` |
| From pairs | `dict([("a", 1), ("b", 2)])` |

## Which values can be keys?
**Hashable** means Python can make a fixed number from the value, and uses it to find the place directly.

| Key | Allowed? | Why |
|---|---|---|
| `"tea"`, `7`, `True`, `None` | Yes | They never change |
| `(1, 2)` | Yes | A tuple of hashable values |
| `[1, 2]` | **No** | A list can change |
| `{"a": 1}` | **No** | A dict can change |
| `frozendict(a=1)` | Yes | A dict that cannot change. New built-in in Python 3.15 |

`1`, `1.0` and `True` are equal, so they are the **same** key.

## Speed
| Action | Speed | Why |
|---|---|---|
| `d[k]`, `d[k] = v`, `k in d`, `del d[k]` | Fast, even with a million keys | The hash leads to the place |
| `v in d.values()` | Slow for a big dict | Checks the values one by one |

The price is memory: a dict needs more than a list.

## Shallow copy
`d.copy()` makes a new outer dict, but inner lists and dicts are shared. For everything new, use `copy.deepcopy(d)`. It is the same idea as in [Lists](02-lists.md).

## Common mistakes
- **A list as a key:**

```python error
places = {[28, 77]: "Delhi"}
```
```text
TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
```

Older Python versions show only the short part: `unhashable type: 'list'`.

- **Changing the size inside a loop.** Loop over a copy: `for k in list(d):`.

```python error
stock = {"tea": 0, "rice": 5}
for name in stock:
    if stock[name] == 0:
        del stock[name]
```
```text
RuntimeError: dictionary changed size during iteration
```

- `stock.tea`: `AttributeError: 'dict' object has no attribute 'tea'`.
- `{}` is an empty **dict**, not an empty set.

## Quick practice
1. `d = {"a": 1, "a": 2}`. What is `d`?
2. How do you read `d["x"]` with 0 as the default, without storing it?
3. Is `90 in marks` a check on keys or on values?

<details><summary>Answers</summary>

1. `{"a": 2}`. A key exists once, and the last value wins.
2. `d.get("x", 0)`.
3. Keys. For values write `90 in marks.values()`.

</details>

**One line to remember:** give the key, get the value, fast; `get` is the safe way when the key may be missing.

---
← [Tuples](03-tuples.md) | [Section overview](README.md) · [Quick view](notes.md) | [Sets](05-sets.md) →
