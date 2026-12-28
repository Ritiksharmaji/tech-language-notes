# Keywords
**Source:** https://www.geeksforgeeks.org/python/python-keywords/

> Notes are in my own words, with my own examples.

A **keyword** is a word that Python keeps for itself, such as `if` or `class`. It has a fixed meaning in the language.

> **The rule:** you cannot use a keyword as a name for your variable, function or class.

Python can print its own list:

```python
import keyword

print(len(keyword.kwlist))
print(keyword.iskeyword("class"), keyword.iskeyword("name"))
```
```text
35
True False
```

What happens if you try:

```python error
class = "10-B"
```
```text
SyntaxError: invalid syntax
```

The usual fix is a `_` at the end: `class_ = "10-B"`. A better word, like `grade`, is even nicer.

## All 35 keywords by job

| Job | Keywords |
|---|---|
| Values | `True` `False` `None` |
| Logic | `and` `or` `not` `in` `is` |
| Choices | `if` `elif` `else` |
| Loops | `for` `while` `break` `continue` |
| Functions | `def` `return` `lambda` `yield` |
| Classes | `class` |
| Errors | `try` `except` `finally` `raise` `assert` |
| Modules | `import` `from` `as` |
| Scope | `global` `nonlocal` |
| Clean-up of files and similar | `with` |
| Async code | `async` `await` |
| Other | `pass` `del` |

Only `True`, `False` and `None` start with a capital letter.

## Python words for JavaScript and Java words

| JavaScript / Java | Python |
|---|---|
| `null` | `None` |
| `else if` | `elif` |
| `function` | `def` |
| `catch` | `except` |
| `throw` | `raise` |
| `this` | `self` (a normal name, **not** a keyword) |
| `switch` | `match` (a soft keyword, see below) |
| `new` | Nothing. Write `Car()` |
| `const`, `let` | Nothing. Write `x = 5` |

## A few keywords in small examples

### pass: do nothing
A block cannot be empty. `pass` fills the place.

```python
def send_email():
    pass

print(send_email())
```
```text
None
```

More in [pass Statement](../02-functions/02-pass-statement.md).

### del: remove

```python
stock = {"tea": 5, "milk": 0}
del stock["milk"]
print(stock)
```
```text
{'tea': 5}
```

### assert: check something that must be true

```python error
discount = 120
assert discount <= 100, "discount is over 100"
```
```text
AssertionError: discount is over 100
```

Use `assert` for tests and to find your own bugs. Do not use it to check user input, because `python3 -O` turns all asserts off.

### with: use and then close

```python
with open("note.txt", "w", encoding="utf-8") as file:
    file.write("Buy tea")

print(file.closed)
```
```text
True
```

`with` closes the file by itself, even after an error.

## Soft keywords
A **soft keyword** is special only in one place. Everywhere else it is a normal name.

```python
import keyword

print(keyword.softkwlist)
```
```text
['_', 'case', 'lazy', 'match', 'type']
```

| Word | Special when | Since |
|---|---|---|
| `match`, `case`, `_` | In a `match` block | 3.10 |
| `type` | `type UserId = int` gives a type a name | 3.12 |
| `lazy` | `lazy import json` loads the module at first use | 3.15 |

So this is allowed:

```python
match = "India vs Nepal"
print(match)
```
```text
India vs Nepal
```

`lazy import` helps programs with many slow imports to start faster. For normal programs a plain `import` is right.

## Keywords and built-ins are different

| | Keyword | Built-in name |
|---|---|---|
| Example | `for`, `if` | `print`, `list`, `len` |
| What is it? | Part of the grammar | A ready function or type |
| Can you use it as a name? | **No** | Yes, but it hides the original |

```python error
sum = 10 + 20
print(sum)
print(sum([1, 2]))
```
```text
30
TypeError: 'int' object is not callable
```

Python did not complain at `sum = ...`. The problem came later. Names people hide often: `list`, `dict`, `str`, `sum`, `max`, `id`, `input`.

## Common mistakes
- **`true`, `null`** in place of `True`, `None`: `NameError: name 'null' is not defined`.
- **`else if`** in place of `elif`: `SyntaxError: expected ':'`.
- **`True = 1`**: `SyntaxError: cannot assign to True`.
- **A parameter named `from` or `class`**: `SyntaxError: invalid syntax`. Use `from_` or a new word.

## Quick practice
1. Is `self` a keyword?
2. Which of these can be a variable name: `lambda`, `type`, `None`?
3. Why is `list = [1, 2]` a bad idea although it works?

<details><summary>Answers</summary>

1. No. It is a normal name that everybody uses.
2. Only `type`. It is a soft keyword and a built-in, so it is allowed but not nice.
3. It hides the built-in `list`, so `list(...)` fails later.

</details>

**One line to remember:** 35 words belong to Python, and built-in names are free but better left alone.

---
← [Operators](06-operators.md) | [Section overview](README.md) · [Quick view](notes.md) | [Data Types](08-data-types.md) →
