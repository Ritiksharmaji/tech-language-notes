# defaultdict
**Source:** https://www.geeksforgeeks.org/python/defaultdict-in-python/

> Notes are in my own words, with my own examples.

A **defaultdict** is a dictionary that makes a start value by itself when a key is missing.

> **The rule:** `defaultdict(function)`. When you read a missing key with `d[key]`, Python calls the function, **stores** the answer, and gives it to you.

```python
from collections import defaultdict

people = [("Pune", "Isha"), ("Delhi", "Kabir"), ("Pune", "Meera")]

by_city = defaultdict(list)
for city, name in people:
    by_city[city].append(name)

print(by_city)
print(by_city["Pune"])
```
```text
defaultdict(<class 'list'>, {'Pune': ['Isha', 'Meera'], 'Delhi': ['Kabir']})
['Isha', 'Meera']
```

There is no "is this key new?" check. For a new city, `list()` makes `[]`, and then `append` works.

## The same work with a normal dict
```python
people = [("Pune", "Isha"), ("Delhi", "Kabir"), ("Pune", "Meera")]

by_city = {}
for city, name in people:
    if city not in by_city:
        by_city[city] = []
    by_city[city].append(name)

print(by_city)
```
```text
{'Pune': ['Isha', 'Meera'], 'Delhi': ['Kabir']}
```

The shorter form for a normal dict is `by_city.setdefault(city, []).append(name)`.

## Which function to give

| Code | Start value | Use it for |
|---|---|---|
| `defaultdict(list)` | `[]` | Groups |
| `defaultdict(int)` | `0` | Counting and sums |
| `defaultdict(set)` | `set()` | Groups with no repeats |
| `defaultdict(float)` | `0.0` | Sums of money or marks |
| `defaultdict(lambda: "none")` | `"none"` | Your own value |
| `defaultdict(lambda: defaultdict(int))` | A new inner defaultdict | Two levels |

You give the function **without** brackets: `list`, not `list()`. Python will call it later.

### Sums
```python
from collections import defaultdict

sales = [("tea", 40), ("rice", 90), ("tea", 25)]
total = defaultdict(int)
for item, money in sales:
    total[item] += money

print(dict(total))
```
```text
{'tea': 65, 'rice': 90}
```

If you only count items, a [Counter](08-counter.md) is shorter.

### Groups with no repeats
```python
from collections import defaultdict

visits = [("Isha", "home"), ("Isha", "cart"), ("Isha", "home")]
pages = defaultdict(set)
for name, page in visits:
    pages[name].add(page)

print(sorted(pages["Isha"]))
```
```text
['cart', 'home']
```

### Two levels
```python
from collections import defaultdict

marks = defaultdict(lambda: defaultdict(int))
marks["Kabir"]["maths"] += 80
marks["Kabir"]["art"] += 65
marks["Isha"]["maths"] += 91

print(marks["Kabir"]["maths"], marks["Isha"]["art"])
```
```text
80 0
```

## Reading adds the key
This is the surprise of a defaultdict. Only `d[key]` makes the key. `get` and `in` do not.

| Code on a missing key | Result | Key added? |
|---|---|---|
| `d["x"]` | The start value | **Yes** |
| `d.get("x")` | `None` | No |
| `"x" in d` | `False` | No |

```python
from collections import defaultdict

stock = defaultdict(int)
print("tea" in stock, stock.get("tea"), len(stock))
print(stock["tea"], len(stock))
print("tea" in stock)
```
```text
False None 0
0 1
True
```

## Which one to choose?

| Need | Use |
|---|---|
| Group or sum in a loop | `defaultdict` |
| Count items | `Counter` |
| A default for one read, nothing stored | `d.get(key, 0)` on a normal dict |
| A missing key is a mistake, and you want to know | Normal dict: it gives a `KeyError` |

## Switch it off when you are done
After filling it, make a normal dict. Then a wrong key gives an error again and is not added by accident.

```python error
from collections import defaultdict

total = defaultdict(int)
total["tea"] += 40

total = dict(total)
print(total["tee"])
```
```text
KeyError: 'tee'
```

## Common mistakes
- **Giving a value, not a function:**

```python error
from collections import defaultdict

total = defaultdict(0)
```
```text
TypeError: first argument must be callable or None
```

- `defaultdict(list())` is the same mistake: `TypeError: first argument must be callable or None`.
- Checking with `if d["x"]:`. This adds `x`. Use `if "x" in d:`.
- Reading a missing key while you loop over the same dict: `RuntimeError: dictionary changed size during iteration`.
- `defaultdict()` with nothing inside has no start value. It gives a `KeyError` like a normal dict.

## Quick practice
1. Which start value does `defaultdict(int)` give?
2. Does `d.get("x")` create the key `x`?
3. You want words grouped by their first letter. Write the line inside `for word in words:`.

<details><summary>Answers</summary>

1. `0`, because `int()` is `0`.
2. No. Only `d["x"]` does.
3. `groups[word[0]].append(word)`, with `groups = defaultdict(list)`.

</details>

**One line to remember:** `defaultdict(list)` for groups, `defaultdict(int)` for sums, and reading a missing key creates it.

---
← [OrderedDict](11-ordereddict.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
