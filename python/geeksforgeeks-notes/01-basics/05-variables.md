# Variables
**Source:** https://www.geeksforgeeks.org/python/python-variables/

> Notes are in my own words, with my own examples.

A **variable** is a name for a value. In Python the name is like a **label** tied to the value, not a box that holds it.

> **The rule:** `name = value` ties the name to the value. The first time, it also creates the name.

```python
city = "Pune"
temperature = 31
is_raining = False

print(city, temperature, is_raining)

temperature = 28
print(city, temperature)
```
```text
Pune 31 False
Pune 28
```

There is no `let`, `var`, `const` or type before the name.

## Rules for names

| Name | Allowed? | Why |
|---|---|---|
| `user_age` | Yes | Letters and `_` |
| `_count` | Yes | May start with `_` |
| `mark2` | Yes | A digit is fine, but not first |
| `2mark` | **No** | Starts with a digit |
| `user-age` | **No** | `-` means minus |
| `user age` | **No** | No spaces |
| `class` | **No** | It is a [keyword](07-keywords.md) |
| `list` | Yes, but **don't** | It hides the built-in `list` |

`Age` and `age` are two different names.

How Python people write names:

| Thing | Style | Example |
|---|---|---|
| Variable, function | `snake_case` | `total_price` |
| Class | `PascalCase` | `BankAccount` |
| Constant (should not change) | `UPPER_CASE` | `MAX_USERS` |

Python has **no `const`**. `MAX_USERS` is only a sign to other people. Python will let you change it.

## Assigning in different ways

### Several names in one line
This is called **unpacking**. The number of names and values must match.

```python
x, y = 3, 8
print(x, y)

x, y = y, x
print(x, y)

first, *rest = ["Asha", "Ravi", "Meera"]
print(first, rest)
```
```text
3 8
8 3
Asha ['Ravi', 'Meera']
```

- `x, y = y, x` swaps two values. No third variable is needed.
- `*rest` takes everything that is left, like `...rest` in JavaScript.

### The same value for several names

```python
home = away = 0
home += 1
print(home, away)
```
```text
1 0
```

This is safe with numbers. With lists it can surprise you, as the next part shows.

## Names are labels
`b = a` does **not** copy. It puts a second label on the same value.

```python
a = ["tea"]
b = a
b.append("milk")
print(a)
print(a is b)

c = a.copy()
c.append("sugar")
print(a)
print(c)
```
```text
['tea', 'milk']
True
['tea', 'milk']
['tea', 'milk', 'sugar']
```

```
a ──┐
    ├──►  ["tea", "milk"]        c ──►  ["tea", "milk", "sugar"]
b ──┘
```

`is` asks: "is it the same object?" Arrays in JavaScript behave in the same way.

With a number there is no such problem, because a number itself can never change:

```python
a = 5
b = a
b += 1
print(a, b)
```
```text
5 6
```

`b += 1` moves the label `b` to a new value, 6. The label `a` stays on 5. The two groups, **mutable** (can change) and **immutable** (cannot change), are explained in [Data Types](08-data-types.md).

## Finding the type and removing a name

| Write | Meaning |
|---|---|
| `type(x)` | Which type is it? |
| `isinstance(x, int)` | Is it an `int`? Gives `True` or `False` |
| `del x` | Remove the **name** `x` |

```python error
score = 90
print(isinstance(score, int))
del score
print(score)
```
```text
True
NameError: name 'score' is not defined
```

## Where a variable lives
A variable made inside a function lives only there. But an `if` or a `for` does **not** make a new area. This is different from `let` in JavaScript.

```python
for number in range(3):
    last = number * 10

print(number, last)
```
```text
2 20
```

Both names still exist after the loop. More in [Global and Local Variables](../02-functions/03-global-and-local-variables.md).

## Common mistakes
- **Using a name before giving it a value**: `NameError: name 'total' is not defined`. There is no `undefined`.
- **Counting wrong in unpacking**: `a, b = 1, 2, 3` gives `ValueError: too many values to unpack (expected 2, got 3)`.
- **A name that starts with a digit**: `SyntaxError: invalid decimal literal`.
- **`rows = cols = []`** makes one list with two names. Write two lines.
- **`list = [1, 2]`** hides the built-in. Then `list("ab")` gives `TypeError: 'list' object is not callable`.

## Quick practice
1. What is `y` after `x = [1]`, `y = x`, `x.append(2)`?
2. Swap `left` and `right` in one line.
3. Does Python stop you from changing `MAX_USERS`?

<details><summary>Answers</summary>

1. `[1, 2]`. Both names point to the same list.
2. `left, right = right, left`
3. No. Capital letters are only an agreement between people.

</details>

**One line to remember:** a variable is a label, and `b = a` puts two labels on one value.

---
← [Input and Output](04-input-and-output.md) | [Section overview](README.md) · [Quick view](notes.md) | [Operators](06-operators.md) →
