# Built-in Exceptions
**Source:** https://www.geeksforgeeks.org/python/built-exceptions-python/

> Notes are in my own words, with my own examples.

**Built-in exceptions** are the error types that come with Python. You do not import them.

> **The rule:** the **type** tells you what kind of problem it is, and the **message** tells you the details.

This program causes five errors and prints the type and message of each:

```python
tests = {
    "int('abc')": lambda: int("abc"),
    "'5' + 1": lambda: "5" + 1,
    "[1, 2][9]": lambda: [1, 2][9],
    "{'a': 1}['b']": lambda: {"a": 1}["b"],
    "None.upper()": lambda: None.upper(),
}

for code, run in tests.items():
    try:
        run()
    except Exception as error:
        print(f"{code}\n   {type(error).__name__}: {error}")
```
```text
int('abc')
   ValueError: invalid literal for int() with base 10: 'abc'
'5' + 1
   TypeError: can only concatenate str (not "int") to str
[1, 2][9]
   IndexError: list index out of range
{'a': 1}['b']
   KeyError: 'b'
None.upper()
   AttributeError: 'NoneType' object has no attribute 'upper'
```

`lambda: ...` is a small function without a name. It lets us run the bad code later, inside `try`.

## The ones you will meet most

| Exception | Meaning | Example |
|---|---|---|
| `NameError` | This name does not exist | `print(totl)` |
| `TypeError` | Wrong **type** for this action | `len(5)` |
| `ValueError` | Right type, wrong **value** | `int("abc")` |
| `IndexError` | No such position | `[1, 2][9]` |
| `KeyError` | No such key in the dict | `{}["b"]` |
| `AttributeError` | The value has no such method or field | `None.upper()` |
| `ZeroDivisionError` | Division by zero | `1 / 0` |
| `FileNotFoundError` | No such file | `open("no.txt")` |
| `ModuleNotFoundError` | The module is not installed or misspelled | `import nope` |
| `UnboundLocalError` | A local name is used before it has a value | see below |
| `RecursionError` | A function called itself too many times | |

**TypeError or ValueError?** This is the pair people mix up.

| Call | Error | Why |
|---|---|---|
| `int("abc")` | `ValueError` | Text is allowed, but not this text |
| `int(None)` | `TypeError` | `None` is never allowed |

## The family tree
Exceptions are classes, and some are children of others. This is a part of the tree:

```
BaseException
├── KeyboardInterrupt        (Ctrl+C)
├── SystemExit               (sys.exit())
└── Exception
    ├── ArithmeticError
    │   ├── OverflowError
    │   └── ZeroDivisionError
    ├── AssertionError
    ├── AttributeError
    ├── ImportError
    │   └── ModuleNotFoundError
    ├── LookupError
    │   ├── IndexError
    │   └── KeyError
    ├── NameError
    │   └── UnboundLocalError
    ├── OSError
    │   ├── FileExistsError
    │   ├── FileNotFoundError
    │   ├── PermissionError
    │   └── TimeoutError
    ├── RuntimeError
    │   ├── NotImplementedError
    │   └── RecursionError
    ├── StopIteration
    ├── SyntaxError
    │   └── IndentationError
    ├── TypeError
    └── ValueError
        └── UnicodeError
```

**Catching a parent also catches its children:**

```python
def read(data, key):
    try:
        return data[key]
    except LookupError as error:
        return f"{type(error).__name__}: {error}"

print(read([10, 20], 5))
print(read({"tea": 15}, "milk"))
print(issubclass(FileNotFoundError, OSError))
```
```text
IndexError: list index out of range
KeyError: 'milk'
True
```

`KeyboardInterrupt` and `SystemExit` are **outside** `Exception` on purpose. So `except Exception` does not block Ctrl+C.

## Files: the OSError group
**OSError** means that the operating system said no. The error object has useful fields.

```python
try:
    open("report.txt", encoding="utf-8")
except FileNotFoundError as error:
    print(error)
    print("file:", error.filename)
```
```text
[Errno 2] No such file or directory: 'report.txt'
file: report.txt
```

| Exception | When |
|---|---|
| `FileNotFoundError` | The file or folder is not there |
| `FileExistsError` | `open(name, "x")` and the file already exists |
| `PermissionError` | You are not allowed |
| `IsADirectoryError` | You opened a folder as a file (Linux, macOS) |

## Errors before the program starts
`SyntaxError` and its children come when Python **reads** the file. Nothing runs, so a `try` in the same file cannot catch them.

```python error
print("Hello")
if True
    print("Bye")
```
```text
SyntaxError: expected ':'
```

"Hello" was not printed.

| Message | Usual reason |
|---|---|
| `SyntaxError: '(' was never closed` | A bracket is missing |
| `SyntaxError: unterminated string literal` | A quote is missing |
| `IndentationError: unexpected indent` | Extra spaces |
| `TabError: inconsistent use of tabs and spaces in indentation` | Tabs and spaces are mixed |

## Python often suggests the fix
Read to the end of the line. Newer versions add a hint.

```python error
cart = ["tea"]
cart.push("milk")
```
```text
AttributeError: 'list' object has no attribute 'push'. Did you mean '.append'?
```

This hint for `push` comes from Python 3.15. Older versions show only the first part.

## A local name without a value

```python error
count = 0

def add():
    count += 1

add()
```
```text
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

`count += 1` makes `count` a **local** name in the function, and the local one has no value yet. The fix is in [Global and Local Variables](../02-functions/03-global-and-local-variables.md).

## Which built-in should I raise?

| Situation | Raise |
|---|---|
| Wrong value: negative age | `ValueError` |
| Wrong type: text where a list is needed | `TypeError` |
| A child class must write this method | `NotImplementedError` |
| None of them fits | [Your own exception](03-user-defined-exceptions.md) |

## Common mistakes
- **Printing only `error` for a `KeyError`.** You see just `'milk'`. Print the type too, or use `repr(error)`, which gives `KeyError('milk')`.
- **Comparing the message text**: `if "division" in str(error)`. Messages change between versions. Catch the type.
- **Catching `OSError` when only a missing file is fine.** You then also hide "permission denied".
- **`raise NotImplemented`**: `TypeError: exceptions must derive from BaseException`. The right name is `NotImplementedError`.

## Quick practice
1. `int("4.5")`: `TypeError` or `ValueError`?
2. Which parent catches both `IndexError` and `KeyError`?
3. Does `except Exception` catch Ctrl+C?

<details><summary>Answers</summary>

1. `ValueError`. Text is allowed, but this text is not a whole number.
2. `LookupError`.
3. No. `KeyboardInterrupt` is not a child of `Exception`.

</details>

**One line to remember:** read the last line first, and catch the smallest type that fits.

---
← [Exception Handling](01-exception-handling.md) | [Section overview](README.md) · [Quick view](notes.md) | [User-Defined Exceptions](03-user-defined-exceptions.md) →
