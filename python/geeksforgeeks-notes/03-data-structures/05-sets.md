# Sets
**Source:** https://www.geeksforgeeks.org/python/sets-in-python/

> Notes are in my own words, with my own examples.

A **set** is a group of values where nothing repeats.

> **The rule:** no repeats, no order, no index. Each item must be hashable (a value that does not change).

```python
visitors = {"Isha", "Kabir", "Isha"}
visitors.add("Meera")
visitors.add("Kabir")

print(len(visitors))
print("Meera" in visitors)
print(sorted(visitors))
```
```text
3
True
['Isha', 'Kabir', 'Meera']
```

The order of text items can be different in each run. So this page prints `sorted(...)`, which gives a list.

## Making a set

| Code | Result |
|---|---|
| `{1, 2, 3}` | A set |
| `set([1, 1, 2])` | `{1, 2}` |
| `set("hello")` | The letters h, e, l, o |
| `set()` | An **empty** set |
| `{}` | An empty **dict**, not a set |
| `{n % 3 for n in range(10)}` | A set comprehension: `{0, 1, 2}` |

## Add and remove

| Code | If the item is missing |
|---|---|
| `s.add(x)` | It is added. If it is there already, nothing happens |
| `s.update([x, y])` | Adds each one |
| `s.discard(x)` | Nothing happens |
| `s.remove(x)` | `KeyError` |
| `s.pop()` | Removes some item, you cannot choose. Empty set: `KeyError` |

## Compare two groups
```python
cricket = {"Asha", "Ravi", "Zoya"}
chess = {"Ravi", "Zoya", "Dev"}

print(sorted(cricket | chess))
print(sorted(cricket & chess))
print(sorted(cricket - chess))
print(sorted(cricket ^ chess))
```
```text
['Asha', 'Dev', 'Ravi', 'Zoya']
['Ravi', 'Zoya']
['Asha']
['Asha', 'Dev']
```

| Sign | Method | Meaning |
|---|---|---|
| `a \| b` | `a.union(b)` | In a or b or both |
| `a & b` | `a.intersection(b)` | In both |
| `a - b` | `a.difference(b)` | In a, but not in b |
| `a ^ b` | `a.symmetric_difference(b)` | In only one of them |

The signs need sets on both sides. The methods accept any list too: `a.union([1, 2])`.

## Is it inside?
```python
needed = {"python", "sql"}
kabir = {"python", "sql", "git"}

print(needed <= kabir)
print(needed.issubset(kabir))
print(kabir >= needed)
print(needed.isdisjoint({"java"}))
```
```text
True
True
True
True
```

`a <= b` asks "is everything in a also in b?". `isdisjoint` asks "do they share nothing?".

## Which items are allowed?

| Item | Allowed? | Why |
|---|---|---|
| Number, string, `(1, 2)` | Yes | They do not change |
| `[1, 2]`, `{"a": 1}`, `{1, 2}` | **No** | They can change |
| `frozenset({1, 2})` | Yes | A set that cannot change |

A **frozenset** has `|`, `&`, `in` and so on, but no `add` or `remove`. Use it as a dictionary key or inside another set.

```python
fares = {frozenset({"Delhi", "Agra"}): 450}
print(fares[frozenset({"Agra", "Delhi"})])
```
```text
450
```

The order of the two cities does not matter. With a tuple as the key, it would.

## Why sets are fast
To check `x in a_list`, Python looks at the items one by one. To check `x in a_set`, it computes the hash of `x` and goes to the right place.

| Action on many items | List | Set |
|---|---|---|
| `x in ...` | Slow: one by one | Fast: straight to the place |
| Add one | Fast (`append`) | Fast (`add`) |
| Remove by value | Slow | Fast |
| Keep the order, get item 3 | Yes | **No** |

One check in a small list is fine. Thousands of checks need a set. Build the set **once**, before the loop.

## Remove repeats and keep the order
`set(items)` loses the order. A dict keeps it, and its keys do not repeat:

```python
clicks = ["home", "cart", "home", "help", "cart"]
print(list(dict.fromkeys(clicks)))
```
```text
['home', 'cart', 'help']
```

## Common mistakes
- `s = {}` and then `s.add(1)`: `AttributeError: 'dict' object has no attribute 'add'`. Use `set()`.
- **A list inside a set:**

```python error
points = {[1, 2], [3, 4]}
```
```text
TypeError: cannot use 'list' as a set element (unhashable type: 'list')
```

- `s[0]`: `TypeError: 'set' object is not subscriptable`. A set has no positions.
- `set("tea")` gives three letters. For one word write `{"tea"}`.
- Trusting the print order. It is not a promise, even if it looks sorted with small numbers.

## Quick practice
1. How do you count the different words in a list `words`?
2. `{1, 2, 3} - {2}` is what?
3. `remove` or `discard`, if you do not know whether the item is there?

<details><summary>Answers</summary>

1. `len(set(words))`.
2. `{1, 3}`.
3. `discard`. It gives no error.

</details>

**One line to remember:** use a set for "no repeats" and for a fast "is it in there?".

---
← [Dictionaries](04-dictionaries.md) | [Section overview](README.md) · [Quick view](notes.md) | [Arrays](06-arrays.md) →
