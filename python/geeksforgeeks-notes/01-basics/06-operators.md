# Operators
**Source:** https://www.geeksforgeeks.org/python/python-operators/

> Notes are in my own words, with my own examples.

An **operator** is a sign or word that works on values and gives a result, such as `+`, `==` or `and`.

> **The rule:** maths uses signs (`+ - * /`), but logic uses **words**: `and`, `or`, `not`.

```python
price = 40
count = 3

print(price * count)
print(price * count > 100 and count < 5)
```
```text
120
True
```

## The groups

| Group | Operators | Result |
|---|---|---|
| Arithmetic | `+ - * / // % **` | A number |
| Comparison | `== != < > <= >=` | `True` or `False` |
| Logical | `and or not` | One of the values, or `True` / `False` |
| Assignment | `= += -= *= /= //= %= **=` | Changes a name |
| Membership | `in`, `not in` | `True` or `False` |
| Identity | `is`, `is not` | `True` or `False` |
| Bitwise | `& \| ^ ~ << >>` | A whole number |

## Arithmetic

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `/` | Division, **always** a decimal number | `4 / 2` | `2.0` |
| `//` | Division, rounded **down** | `17 // 5` | `3` |
| `%` | What is left over | `17 % 5` | `2` |
| `**` | Power | `2 ** 10` | `1024` |

In Java, `17 / 5` with two `int` values gives `3`. In Python it gives `3.4`.

"Rounded down" means towards the smaller number. This matters below zero:

```python
print(7 // 2, 7 % 2)
print(-7 // 2, -7 % 2)
print("ab" + "cd", "-" * 5, [0] * 3)
```
```text
3 1
-4 1
abcd ----- [0, 0, 0]
```

- `-7 // 2` is `-4`, not `-3`. JavaScript and Java give `-1` for `-7 % 2`, Python gives `1`.
- `+` also joins texts and lists. `*` repeats them.

## Comparison
Python can **chain** comparisons, as in school maths.

```python
age = 25
print(18 <= age < 60)
print(5 == 5.0)
print(5 == "5")
```
```text
True
True
False
```

`==` never turns text into a number, so there is no `===` in Python.

## Logical

| Operator | Meaning | JavaScript |
|---|---|---|
| `a and b` | Both must be true | `a && b` |
| `a or b` | One is enough | `a \|\| b` |
| `not a` | The opposite | `!a` |

`and` and `or` stop as soon as the answer is clear. They give back one of the **values**:

```python
nickname = ""
print(nickname or "Guest")

items = []
print(len(items) > 0 and items[0] == "tea")
```
```text
Guest
False
```

In the second case `items[0]` is never read, so there is no `IndexError`.

`x or default` also replaces `0` and `""`. If those are real values for you, write `default if x is None else x`.

## Assignment
`count += 1` means `count = count + 1`. There is **no** `++` or `--`.

The operator `:=` (the "walrus") saves a value **inside** an expression:

```python
word = "chapati"
if (length := len(word)) > 5:
    print("Long word:", length)
```
```text
Long word: 7
```

Use it only where it saves a repeated line.

## Membership: in

| Checked value | What `in` looks at |
|---|---|
| List, tuple, set | The items |
| Text | A part of the text |
| Dictionary | The **keys** |

```python
print("tea" in ["tea", "milk"])
print("app" in "apple")
print("Asha" in {"name": "Asha"})
print("name" in {"name": "Asha"})
```
```text
True
True
False
True
```

JavaScript is different here: its `in` checks array **indexes**.

## Identity: is

| | Question |
|---|---|
| `a == b` | Are the **values** equal? |
| `a is b` | Is it the **same object**? |

```python
a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b)
print(a is c)

result = None
print(result is None)
```
```text
True False
True
True
```

Use `is` for `None`. For numbers and text use `==`.

## Bitwise
These work on the **bits** (0 and 1) of a whole number. You need them rarely, for example for flags.

| Example | Bits | Result |
|---|---|---|
| `5 & 3` | `101` and `011` | `1` |
| `5 \| 3` | at least one is 1 | `7` |
| `5 ^ 3` | exactly one is 1 | `6` |
| `~5` | all bits turned | `-6` |
| `1 << 3` | move left 3 places | `8` |

With sets, `&` and `|` have another meaning: common items and all items.

## Which goes first?
From first to last:

`**` → `* / // %` → `+ -` → comparisons, `in`, `is` → `not` → `and` → `or`

```python
print(2 + 3 * 2 ** 2)
print(True or False and False)
print((True or False) and False)
```
```text
14
True
False
```

When you are not sure, use brackets. The reader is not sure either.

## Common mistakes
- **`x++`**: `SyntaxError: invalid syntax`. Write `x += 1`.
- **`&&` or `!x`**: also `SyntaxError: invalid syntax`. Write `and`, `not x`.
- **`if x = 5:`**: `SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?`
- **`if x is 5:`** gives `SyntaxWarning: "is" with 'int' literal. Did you mean "=="?`
- **`if day == "Sat" or "Sun":`** is always true, because `"Sun"` alone counts as true. Write `if day in ("Sat", "Sun"):`.
- **`0.1 + 0.2 == 0.3`** is `False`, as in JavaScript. Use `math.isclose(0.1 + 0.2, 0.3)`.

## Quick practice
1. What are `9 / 3` and `9 // 2`?
2. What does `0 or 10` give?
3. How do you check that `x` is between 1 and 10?

<details><summary>Answers</summary>

1. `3.0` and `4`.
2. `10`. `0` counts as false, so `or` gives the second value.
3. `1 <= x <= 10`

</details>

**One line to remember:** `/` gives a decimal, `//` rounds down, `==` compares values, and `is` is for `None`.

---
← [Variables](05-variables.md) | [Section overview](README.md) · [Quick view](notes.md) | [Keywords](07-keywords.md) →
