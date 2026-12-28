# Exception Handling — quick view
> Source topics: GeeksforGeeks Python tutorial, section 5. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Exception Handling](01-exception-handling.md) | Small `try`, and catch only what you expect |
| 02 | [Built-in Exceptions](02-built-in-exceptions.md) | The type says the kind, the message says the details |
| 03 | [User-Defined Exceptions](03-user-defined-exceptions.md) | A class with `Exception` as parent |

## The blocks

| Block | Runs when |
|---|---|
| `try` | Always, until an error |
| `except` | A matching error happened |
| `else` | No error happened |
| `finally` | Always |

```python
class LowStockError(Exception):
    """Not enough items in the shop."""

def sell(stock, text):
    try:
        count = int(text)
    except ValueError:
        return "not a number"
    else:
        if count > stock:
            raise LowStockError(f"only {stock} left")
        return f"sold {count}"
    finally:
        print("checked", repr(text))

print(sell(5, "2"))
print(sell(5, "two"))
try:
    sell(5, "9")
except LowStockError as error:
    print("Sorry,", error)
```
```text
checked '2'
sold 2
checked 'two'
not a number
checked '9'
Sorry, only 5 left
```

## Which error is it?

| Error | Means | Example |
|---|---|---|
| `NameError` | Unknown name | `print(totl)` |
| `TypeError` | Wrong type | `"5" + 1` |
| `ValueError` | Right type, wrong value | `int("abc")` |
| `IndexError` | No such position | `[1][5]` |
| `KeyError` | No such key | `{}["b"]` |
| `AttributeError` | No such method or field | `None.upper()` |
| `FileNotFoundError` | No such file | `open("no.txt")` |
| `ModuleNotFoundError` | Module not found | `import nope` |

## Parents catch children

| Parent | Some children |
|---|---|
| `LookupError` | `IndexError`, `KeyError` |
| `OSError` | `FileNotFoundError`, `PermissionError` |
| `ArithmeticError` | `ZeroDivisionError` |
| `Exception` | Nearly all, but **not** `KeyboardInterrupt` and `SystemExit` |

Order: child first, parent after it.

## raise

| Write | Meaning |
|---|---|
| `raise ValueError("text")` | Start an error |
| `raise` | Send the same error on |
| `raise New() from error` | New error, keep the cause |
| `raise New() from None` | New error, hide the old one |
| `error.add_note("row 3")` | Add a line to the message |

## JavaScript → Python

| JavaScript | Python |
|---|---|
| `catch (e)` | `except ValueError as e:` |
| `throw new Error("x")` | `raise ValueError("x")` |
| `e.message` | `str(e)` |
| `class A extends Error` | `class A(Exception):` |

## Mistakes to avoid
- `except:` or `except Exception: pass`. Errors become invisible.
- Many lines inside `try`.
- `except Exception` above `except ValueError`. The second never runs.
- `return` inside `finally`.
- Using `error` after its `except` block. The name is gone.
- `raise "text"`. Raise an exception object.
- `BaseException` as the parent of your class.

## Practice
1. Which line of a traceback do you read first?
2. When does `else` run?
3. `int(None)`: which error?
4. How do you catch two types in one line?
5. Which types does `except:` catch that `except Exception:` does not?
6. How do you send the same error on?
7. What does `from None` do?
8. Can a `try` catch a `SyntaxError` in its own file?
9. Do you need your own exception for a negative price?

<details><summary>Answers</summary>

1. The last one.
2. When `try` had no error.
3. `TypeError`.
4. `except (ValueError, TypeError):`
5. For example `KeyboardInterrupt` and `SystemExit`.
6. A plain `raise` inside `except`.
7. It hides the first error in the traceback.
8. No. The file does not start at all.
9. No. `ValueError` is enough.

</details>
