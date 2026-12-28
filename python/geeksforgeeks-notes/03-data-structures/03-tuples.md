# Tuples
**Source:** https://www.geeksforgeeks.org/python/python-tuples/

> Notes are in my own words, with my own examples.

A **tuple** is like a list that you cannot change after you make it.

> **The rule:** the **comma** makes a tuple, and its places are fixed forever.

```python
point = (12, 45)
x, y = point

print(point[0], point[1])
print(x + y)
print(len(point), 45 in point)
```
```text
12 45
57
2 True
```

`x, y = point` is **unpacking**: each value goes into its own name. JavaScript calls it destructuring: `const [x, y] = point`.

## Ways to make one

| Code | Tuple? | Why |
|---|---|---|
| `(1, 2)` | Yes | Two values with a comma |
| `1, 2` | Yes | The brackets are optional |
| `(5,)` | Yes | One value needs a comma |
| `(5)` | **No** | It is only the number 5 in brackets |
| `()` | Yes | Empty |
| `tuple([1, 2])` | Yes | Made from a list |

```python
print(type((5,)))
print(type((5)))
```
```text
<class 'tuple'>
<class 'int'>
```

## Tuple or list?

| | Tuple | List |
|---|---|---|
| Change, add, remove | No | Yes |
| Index, slice, loop, `in` | Yes | Yes |
| Own methods | Only `count` and `index` | Many |
| Dictionary key | Yes, if everything inside is hashable | No |
| Typical use | One record: `("Isha", 25)` | Many equal things: `["Isha", "Kabir"]` |

A slice or `+` still works on a tuple, but it makes a **new** tuple.

## Unpacking
```python
name, *marks, city = ("Isha", 70, 85, 90, "Pune")
print(name, marks, city)

a, b = 1, 2
a, b = b, a
print(a, b)


def low_and_high(numbers):
    return min(numbers), max(numbers)


low, high = low_and_high([8, 3, 11])
print(low, high)
```
```text
Isha [70, 85, 90] Pune
2 1
3 11
```

- `*marks` collects the rest, always as a **list**.
- `a, b = b, a` swaps two values with no extra variable.
- A function that "returns two values" really returns one tuple.

## A tuple as a key
**Hashable** means: Python can turn the value into a fixed number (a hash) and use it to find things quickly. A value is hashable if it never changes in a way that affects equality.

A tuple is hashable only if everything inside it is hashable.

```python
seats = {("A", 1): "Kabir", ("A", 2): "Isha"}
print(seats["A", 2])
```
```text
Isha
```

```python error
seats = {("A", [1, 2]): "Kabir"}
```
```text
TypeError: cannot use 'tuple' as a dict key (unhashable type: 'list')
```

The list inside can change, so the whole tuple cannot be a key.

## "Cannot change" has a limit
The tuple keeps the same **objects**. If one of them is a list, that list can still change.

```python
order = ("Meera", ["tea"])
order[1].append("cake")
print(order)
```
```text
('Meera', ['tea', 'cake'])
```

The tuple still holds the same list. The list grew.

## Names instead of positions
`person[1]` is hard to read. A **named tuple** gives each place a name.

```python
from typing import NamedTuple


class Person(NamedTuple):
    name: str
    age: int


p = Person("Kabir", 25)
print(p.name, p[1])
print(p)
print(p._replace(age=26))
```
```text
Kabir 25
Person(name='Kabir', age=25)
Person(name='Kabir', age=26)
```

It is still a tuple: it unpacks, and it cannot change. `_replace` makes a new one. The older form is `collections.namedtuple("Person", ["name", "age"])`.

## When to use it
- A few values that belong together: a point, a date, a row from a database.
- Dictionary keys and set items made of two or more parts.
- Data that no other code should change.

## Common mistakes
- Forgetting the comma: `("tea")` is a string, not a tuple.
- **Changing a place:**

```python error
point = (12, 45)
point[0] = 10
```
```text
TypeError: 'tuple' object does not support item assignment
```

- Wrong number of names: `a, b = (1, 2, 3)` gives `ValueError: too many values to unpack (expected 2, got 3)`.
- A comma by accident: `price = 50,` makes the tuple `(50,)`.

## Quick practice
1. Is `(7)` a tuple?
2. `first, *rest = (1, 2, 3)`. What is `rest`?
3. Can `(1, [2])` be a dictionary key?

<details><summary>Answers</summary>

1. No, it is the number 7. Write `(7,)`.
2. `[2, 3]`, a list.
3. No. The list inside is not hashable.

</details>

**One line to remember:** a tuple is a fixed record, and the comma makes it.

---
← [Lists](02-lists.md) | [Section overview](README.md) · [Quick view](notes.md) | [Dictionaries](04-dictionaries.md) →
