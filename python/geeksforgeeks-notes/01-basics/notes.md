# Basics — quick view
> Source topics: GeeksforGeeks Python tutorial, section 1. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Introduction](01-introduction.md) | Spaces in place of braces; types are checked while running |
| 02 | [Installing](02-installation.md) | One Python per computer, one `.venv` per project |
| 03 | [Applications](03-applications.md) | Quick to write, slower to run |
| 04 | [Input and Output](04-input-and-output.md) | `input()` is always text; print with f-strings |
| 05 | [Variables](05-variables.md) | A name is a label on a value |
| 06 | [Operators](06-operators.md) | `/` decimal, `//` rounds down, `is` for `None` |
| 07 | [Keywords](07-keywords.md) | 35 words you cannot use as names |
| 08 | [Data Types](08-data-types.md) | The value has the type; some values can change |
| 09 | [Conditional Statements](09-conditional-statements.md) | The first true block wins |
| 10 | [Loops](10-loops.md) | `for` over items, `while` on a condition |

## JavaScript → Python

| JavaScript | Python |
|---|---|
| `let x = 5` | `x = 5` |
| `null` | `None` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `===` | `==` |
| `x++` | `x += 1` |
| `else if` | `elif` |
| `a ? b : c` | `b if a else c` |
| `` `Hi ${n}` `` | `f"Hi {n}"` |
| `for (const x of list)` | `for x in list:` |
| `switch` | `match` |
| `npm install` + `node_modules` | `pip install` + `.venv` |

## Types

| Can change | Cannot change |
|---|---|
| `list`, `dict`, `set` | `int`, `float`, `bool`, `str`, `tuple`, `None` |

- `b = a` puts two labels on one value. Copy a list with `a.copy()`.
- A dict key must be a value that cannot change.
- Counts as false: `False`, `None`, `0`, `0.0`, `""`, `[]`, `()`, `{}`, `set()`.
- `{}` is an empty dict. `(5,)` is a tuple, `(5)` is a number.
- Type hints are notes. Python does not check them.

## Operators

| Expression | Result |
|---|---|
| `7 / 2` | `3.5` |
| `7 // 2` | `3` |
| `-7 // 2` | `-4` |
| `7 % 2` | `1` |
| `2 ** 3` | `8` |
| `1 < 5 < 9` | `True` |
| `"" or "Guest"` | `"Guest"` |
| `"a" in {"a": 1}` | `True` (checks keys) |

## Code reminders

```python
names = ["Asha", "Ravi"]
marks = [81, 47]

for i, (name, mark) in enumerate(zip(names, marks), start=1):
    result = "pass" if mark >= 50 else "fail"
    print(f"{i}. {name:<6}{mark:>4} {result}")

for mark in marks:
    if mark > 90:
        break
else:
    print("Nobody is above 90")

match "add tea".split():
    case ["add", item]:
        print("Added", item)
    case _:
        print("Unknown")
```
```text
1. Asha    81 pass
2. Ravi    47 fail
Nobody is above 90
Added tea
```

| Loop tool | Gives |
|---|---|
| `range(2, 5)` | 2, 3, 4 |
| `enumerate(x, start=1)` | Number and item |
| `zip(a, b)` | Pairs, stops at the shorter one |
| `else` after a loop | Runs if there was no `break` |

## Virtual environment

```
python3 -m venv .venv
source .venv/bin/activate
python -m pip install requests
```

PowerShell: `.venv\Scripts\Activate.ps1`. Leave with `deactivate`. Do not commit `.venv`.

## Mistakes to avoid
- `input() + 1` without `int()`.
- `if x == "a" or "b":` is always true.
- `is` for numbers and text. Use `==`.
- Naming a variable `list`, `sum` or `str`.
- Removing items from a list while looping over it.
- `case limit:` does not compare with your variable. It overwrites it.
- Installing packages without a venv.

## Practice
1. What does `input()` give when the user types `5`?
2. What is `10 / 5`?
3. `a = [1]`, `b = a`, `b.append(2)`. What is `a`?
4. Is `match` a normal keyword?
5. What is `bool("0")`?
6. Which numbers are in `range(3)`?
7. When does the `else` of a loop run?
8. Does Python stop `age: int = "x"`?
9. Why can a list not be a dict key?
10. Do threads make CPU-heavy Python code faster in the normal build?

<details><summary>Answers</summary>

1. The text `"5"`.
2. `2.0`.
3. `[1, 2]`.
4. No, a soft keyword. It is special only in a `match` block.
5. `True`. The text is not empty.
6. 0, 1, 2.
7. When the loop ended without `break`.
8. No.
9. It can change.
10. No. Only one thread runs Python code at a time.

</details>
