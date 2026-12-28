# Exception Handling
**Source:** https://www.geeksforgeeks.org/python/python-exception-handling/

> Notes are in my own words, with my own examples.

An **exception** is an error that happens while the program runs. If nobody handles it, the program stops. **Exception handling** means: you decide what happens next.

> **The rule:** put the risky line in `try`, and catch only the error you **expect** in `except`.

```python
def to_number(text):
    try:
        return int(text)
    except ValueError:
        print(f"{text!r} is not a number, using 0")
        return 0

print(to_number("25"))
print(to_number("abc"))
```
```text
25
'abc' is not a number, using 0
0
```

`!r` in an f-string shows the value with its quotes.

## Reading an error message
Without `try`, Python prints a **traceback**: the list of calls that led to the error. Read it from the **bottom**.

```python error
def average(marks):
    return sum(marks) / len(marks)

print(average([]))
```
```text
Traceback (most recent call last):
return sum(marks) / len(marks)
ZeroDivisionError: division by zero
```

This is shortened; the real one also has file names and line numbers.

| Part | Meaning |
|---|---|
| Last line, before `:` | The type: `ZeroDivisionError` |
| Last line, after `:` | The message: `division by zero` |
| Lines above | Where it happened. The lowest one is the exact place |

## The four blocks

| Block | Runs when | JavaScript |
|---|---|---|
| `try` | Always, until an error | `try` |
| `except` | A matching error happened | `catch` |
| `else` | **No** error happened | does not exist |
| `finally` | **Always**, at the end | `finally` |

```python
def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
    else:
        print("Result:", result)
    finally:
        print("Finished")

divide(10, 4)
divide(10, 0)
```
```text
Result: 2.5
Finished
Cannot divide by zero
Finished
```

- **Why `else`?** It keeps `try` small. An error inside `else` is not caught by the `except` above it.
- **Why `finally`?** For clean-up that must happen, like closing a connection. For files, `with` does it for you.

## Catching different errors
Python tries the `except` lines from top to bottom and uses the first that fits.

```python
def price_of(stock, name, count):
    try:
        return stock[name] / count
    except KeyError as error:
        return f"no such item: {error}"
    except (ZeroDivisionError, TypeError) as error:
        return f"bad count: {error}"

stock = {"tea": 30}
print(price_of(stock, "tea", 2))
print(price_of(stock, "milk", 2))
print(price_of(stock, "tea", 0))
print(price_of(stock, "tea", "2"))
```
```text
15.0
no such item: 'milk'
bad count: division by zero
bad count: unsupported operand type(s) for /: 'int' and 'str'
```

| Write | Catches |
|---|---|
| `except ValueError:` | One type |
| `except (ValueError, TypeError):` | Two types |
| `except ValueError as error:` | One type, and you can read the error |
| `except Exception:` | Almost everything. See below |
| `except:` | Everything, even Ctrl+C. **Avoid** |

Since Python 3.14 you may leave out the brackets, `except ValueError, TypeError:`, but only without `as`. With brackets it works everywhere.

In JavaScript there is one `catch` and you check the type inside. Python is closer to Java here.

## raise: start an error yourself
`raise` is like `throw`. Use it when your function gets a value it cannot work with.

```python error
def set_age(age):
    if age < 0:
        raise ValueError(f"age cannot be negative, got {age}")
    return age

print(set_age(20))
print(set_age(-3))
```
```text
20
ValueError: age cannot be negative, got -3
```

A plain `raise` inside `except` sends the **same** error on. Use it to write a log line and still let the caller know:

```python error
try:
    int("ten")
except ValueError:
    print("log: bad number in the form")
    raise
```
```text
log: bad number in the form
ValueError: invalid literal for int() with base 10: 'ten'
```

## raise ... from: keep the reason
Sometimes a small error should become a clearer one. `from` keeps the first error as the **cause**.

```python error
def load_port(settings):
    try:
        return int(settings["port"])
    except ValueError as error:
        raise RuntimeError("the port setting is wrong") from error

load_port({"port": "80a"})
```
```text
ValueError: invalid literal for int() with base 10: '80a'
The above exception was the direct cause of the following exception:
RuntimeError: the port setting is wrong
```

| Write in `except` | What the reader sees |
|---|---|
| `raise New() from error` | Both errors: "was the direct cause of" |
| `raise New()` | Both errors: "During handling of the above exception, another exception occurred" |
| `raise New() from None` | Only the new error |

Without `from`, it looks as if your `except` block itself had a bug. So write `from error`.

## What not to catch

| Do not | Why |
|---|---|
| `except:` with nothing after it | It also catches Ctrl+C (`KeyboardInterrupt`) and `sys.exit()` |
| `except Exception: pass` | The error is gone and nobody knows |
| `NameError`, `SyntaxError`, most `TypeError` | These are bugs. Fix the code |
| Any error you cannot do something useful about | Let it go up to someone who can |

This is how a hidden error hurts. The word `prise` is a typing mistake:

```python
def total(items):
    try:
        return sum(item["prise"] for item in items)
    except Exception:
        return 0

print(total([{"price": 40}, {"price": 60}]))
```
```text
0
```

The answer is wrong, and there is no message. Without the `try` you would see `KeyError: 'prise'` at once.

`except Exception` is fine in **one** place: the outer edge of a program, such as a web server or a job runner. There, write the full error to a log with `logging.exception("job failed")`.

## Check first, or try first?

| Style | Example | Good when |
|---|---|---|
| Check first | `if name in stock:` | The check is simple |
| Try first | `try: stock[name]` | The check could be out of date, like "does the file exist?" |

Python people often try first. For a dict, `stock.get(name, 0)` is simpler than both.

## Common mistakes
- **Too much inside `try`.** Then you do not know which line failed. One or two lines are best.
- **A wide type first.** `except Exception:` above `except ValueError:` means the second never runs. Python does **not** warn you.
- **`return` inside `finally`.** It hides errors and other returns. Python 3.14 and later show `SyntaxWarning: 'return' in a 'finally' block`.
- **Using `error` after the block.** Python deletes the name: `NameError: name 'error' is not defined`.
- **`raise "bad value"`**: `TypeError: exceptions must derive from BaseException`. Raise an exception, not text.

## Quick practice
1. Which block runs only when there was no error?
2. What is wrong with `except: pass`?
3. What does `from error` add?

<details><summary>Answers</summary>

1. `else`.
2. It hides every error, even Ctrl+C.
3. It keeps the first error as the cause, so the traceback shows both.

</details>

**One line to remember:** keep `try` small, catch the error you expect, and let the others be seen.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Built-in Exceptions](02-built-in-exceptions.md) →
