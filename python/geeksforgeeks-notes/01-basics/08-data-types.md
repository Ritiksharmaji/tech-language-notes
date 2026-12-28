# Data Types
**Source:** https://www.geeksforgeeks.org/python/python-data-types/

> Notes are in my own words, with my own examples.

A **data type** says what kind of value you have and what you can do with it. You can add numbers, and you can loop over a list.

> **The rule:** in Python the **value** has the type, not the variable name.

```python
values = [7, 2.5, "tea", True, None, [1, 2], (1, 2), {"a": 1}, {1, 2}]

for value in values:
    print(type(value).__name__, "->", value)
```
```text
int -> 7
float -> 2.5
str -> tea
bool -> True
NoneType -> None
list -> [1, 2]
tuple -> (1, 2)
dict -> {'a': 1}
set -> {1, 2}
```

## The types you use every day

| Type | Holds | Example | Can it change? |
|---|---|---|---|
| `int` | Whole number, any size | `42` | No |
| `float` | Decimal number | `3.5` | No |
| `bool` | `True` or `False` | `True` | No |
| `str` | Text | `"Pune"` | No |
| `NoneType` | "No value" | `None` | No |
| `list` | Items in order | `[1, 2]` | **Yes** |
| `tuple` | Items in order, fixed | `(1, 2)` | No |
| `dict` | Key → value | `{"tea": 15}` | **Yes** |
| `set` | Different items, no order | `{1, 2}` | **Yes** |

Less common: `complex` (`2 + 3j`), `bytes` (raw data, `b"ab"`), `range`, `frozenset` (a set that cannot change), and `frozendict` (a dict that cannot change, new in 3.15).

## Numbers

| | JavaScript | Java | Python |
|---|---|---|---|
| Whole number | `number` | `int`, `long` | `int` |
| Biggest whole number | Exact up to 2^53 - 1 | Fixed limit | No fixed limit |
| Decimal | `number` | `double` | `float` |

```python
print(2 ** 100)
print(1_000_000)
print(0.1 + 0.2)
print(True + True)
```
```text
1267650600228229401496703205376
1000000
0.30000000000000004
2
```

- `_` in a number is only for the reader.
- `float` is not exact, as in JavaScript. For money use whole paise, or `decimal.Decimal`.
- `bool` is a kind of `int`: `True` is 1 and `False` is 0.

## Text
Single and double quotes mean the same. There is no separate `char` type.

```python
city = "Pune"
print(city[0], city[-1], len(city))
print(city.upper(), city)
```
```text
P e 4
PUNE Pune
```

`upper()` makes a **new** text. The old one is not changed. More in [Strings](../03-data-structures/01-strings.md).

## Collections: which one?

| You need | Use |
|---|---|
| Items in order that may change | [list](../03-data-structures/02-lists.md) |
| A small fixed group, like `(x, y)` | [tuple](../03-data-structures/03-tuples.md) |
| Find a value by a name | [dict](../03-data-structures/04-dictionaries.md) |
| No repeated items | [set](../03-data-structures/05-sets.md) |

## Mutable and immutable
**Mutable** = the value can change in place. **Immutable** = it cannot; you can only make a new value.

| Mutable | Immutable |
|---|---|
| `list`, `dict`, `set` | `int`, `float`, `bool`, `str`, `tuple`, `None` |

```python error
marks = [70, 80]
marks[0] = 75
print(marks)

word = "tea"
word[0] = "s"
```
```text
[75, 80]
TypeError: 'str' object does not support item assignment
```

Why it matters:

**1. A function can change your list, but not your number.**

```python
def update(count, names):
    count += 1
    names.append("Ravi")

total = 1
people = ["Asha"]
update(total, people)
print(total, people)
```
```text
1 ['Asha', 'Ravi']
```

**2. A dict key must not be able to change.**

```python error
seats = {(1, "A"): "Asha"}
print(seats[(1, "A")])
seats = {[1, "A"]: "Asha"}
```
```text
Asha
TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
```

**Unhashable** means: Python cannot use this value as a key.

**3. A tuple is fixed, but a list inside it is not.**

```python
order = ("Asha", ["tea"])
order[1].append("milk")
print(order)
```
```text
('Asha', ['tea', 'milk'])
```

## Changing one type into another

| Write | Result | Note |
|---|---|---|
| `int("12")` | `12` | |
| `int(3.9)` | `3` | Cuts, does not round |
| `float("2.5")` | `2.5` | |
| `str(12)` | `"12"` | |
| `list("tea")` | `['t', 'e', 'a']` | |
| `set([1, 1, 2])` | `{1, 2}` | Repeats are gone |
| `bool("")` | `False` | Empty = false |
| `bool("False")` | `True` | Any text that is not empty is true |

## Type hints in brief
A **type hint** is a note that says which type you expect. It looks a little like TypeScript.

```python
def total_price(price: float, count: int = 1) -> float:
    return price * count

names: list[str] = ["Asha", "Ravi"]
nickname: str | None = None

print(total_price(12.5, 2), names, nickname)
```
```text
25.0 ['Asha', 'Ravi'] None
```

| Hint | Meaning |
|---|---|
| `count: int` | A whole number |
| `-> float` | The function gives back a decimal number |
| `list[str]` | A list of texts |
| `dict[str, int]` | Text keys, number values |
| `str \| None` | Text or nothing |

**Python does not check hints when the program runs:**

```python
age: int = "twenty"
print(age)
```
```text
twenty
```

Hints help your editor and people who read the code. A separate tool such as `mypy` or `pyright` checks them. Older code writes `List[str]` and `Optional[str]` from `typing`.

## Common mistakes
- **Thinking `{}` is an empty set.** It is an empty **dict**. Write `set()`.
- **`(5)` is not a tuple.** It is the number 5. Write `(5,)`.
- **`int("3.5")`**: `ValueError: invalid literal for int() with base 10: '3.5'`. Write `int(float("3.5"))`.
- **Expecting a hint to stop wrong values.** It does not.
- **`type(x) == int`** for a check. `isinstance(x, int)` is the usual way and also accepts child types, so `True` passes too.

## Quick practice
1. Which are mutable: `str`, `list`, `tuple`, `dict`?
2. What is `type({})`?
3. Does `x: int = "a"` stop the program?

<details><summary>Answers</summary>

1. `list` and `dict`.
2. `dict`.
3. No. Only a type checker complains.

</details>

**One line to remember:** lists, dicts and sets can change in place; numbers, text and tuples cannot.

---
← [Keywords](07-keywords.md) | [Section overview](README.md) · [Quick view](notes.md) | [Conditional Statements](09-conditional-statements.md) →
