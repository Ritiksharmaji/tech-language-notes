# User-Defined Exceptions
**Source:** https://www.geeksforgeeks.org/python/user-defined-exceptions-python-examples/

> Notes are in my own words, with my own examples.

A **user-defined exception** is an error type that you make yourself, for a problem in **your** program, such as "not enough money".

> **The rule:** write a class with `Exception` as its parent, and end its name with `Error`.

```python
class OutOfStockError(Exception):
    """The shop does not have this item now."""

def buy(stock, item):
    if stock.get(item, 0) == 0:
        raise OutOfStockError(f"{item} is sold out")
    stock[item] -= 1
    return f"You bought {item}"

shop = {"tea": 1, "milk": 0}

for item in ("tea", "milk"):
    try:
        print(buy(shop, item))
    except OutOfStockError as error:
        print("Sorry:", error)
```
```text
You bought tea
Sorry: milk is sold out
```

The class has only a **docstring** (the text in `"""`). That is enough. The message and everything else come from `Exception`.

| | JavaScript | Java | Python |
|---|---|---|---|
| Make | `class MyError extends Error {}` | `class MyException extends Exception` | `class MyError(Exception):` |
| Start | `throw new MyError("x")` | `throw new MyException("x")` | `raise MyError("x")` |
| Catch | `catch (e)` + `instanceof` | `catch (MyException e)` | `except MyError as e:` |
| Must a method list it? | No | Yes, for checked exceptions | No |

## Do you need your own?

| Situation | Own exception? | Why |
|---|---|---|
| A negative age | No | `ValueError` says it well |
| Not enough money in the account | Yes | The caller will handle this case separately |
| Your library is used by others | Yes | They can catch all your errors with one name |
| You only want a different message | No | Put the text in a built-in exception |

Ask: **will someone write `except ThisError`?** If not, a built-in is enough.

## Adding data to the exception
The handler often needs values, not only text. Save them in `__init__`, the method that runs when the object is made.

```python
class NotEnoughMoneyError(Exception):
    """The account has less money than needed."""

    def __init__(self, balance, needed):
        self.balance = balance
        self.needed = needed
        super().__init__(f"balance is {balance}, but {needed} is needed")

def withdraw(balance, amount):
    if amount > balance:
        raise NotEnoughMoneyError(balance, amount)
    return balance - amount

try:
    withdraw(500, 800)
except NotEnoughMoneyError as error:
    print(error)
    print("Please add", error.needed - error.balance)
```
```text
balance is 500, but 800 is needed
Please add 300
```

- `super().__init__(...)` gives the message to the parent, so `print(error)` shows it.
- `error.needed` is a number you can use. You do not have to cut it out of the text.

## A small family of exceptions
Make one parent for the whole program, and put the others under it.

```python
class ShopError(Exception):
    """Parent of all errors in this shop."""

class PaymentError(ShopError):
    """The payment did not work."""

class AddressError(ShopError):
    """The address is wrong."""

def order(problem):
    if problem == "card":
        raise PaymentError("card was refused")
    if problem == "pin":
        raise AddressError("PIN code has 5 digits")
    return "order placed"

for problem in ("card", "pin", None):
    try:
        print(order(problem))
    except PaymentError as error:
        print("Try another card:", error)
    except ShopError as error:
        print("Shop problem:", error)
```
```text
Try another card: card was refused
Shop problem: PIN code has 5 digits
order placed
```

The caller can choose:

| Write | Catches |
|---|---|
| `except PaymentError` | Only payment problems |
| `except ShopError` | All three classes |

Put the child **before** the parent. The first line that fits is used.

## Hiding inner details with from
Your function may use a dict or a database inside. The caller should see **your** error, with the inner one kept as the cause.

```python error
class UnknownUserError(Exception):
    """There is no user with this id."""

users = {1: "Asha"}

def get_user(user_id):
    try:
        return users[user_id]
    except KeyError as error:
        raise UnknownUserError(f"no user with id {user_id}") from error

print(get_user(1))
print(get_user(7))
```
```text
Asha
KeyError: 7
The above exception was the direct cause of the following exception:
UnknownUserError: no user with id 7
```

Later you can change the dict to a database, and the callers stay the same. More about `from` in [Exception Handling](01-exception-handling.md).

The cause is also saved on the object as `error.__cause__`.

## Adding a note
`add_note()` adds a line to any exception, without a new class. It is useful when you learn more on the way up.

```python error
rows = ["10", "20", "3o"]

for number, row in enumerate(rows, start=1):
    try:
        int(row)
    except ValueError as error:
        error.add_note(f"in row {number}")
        raise
```
```text
ValueError: invalid literal for int() with base 10: '3o'
in row 3
```

## Common mistakes
- **`BaseException` as the parent.** Then `except Exception` does not catch it. Use `Exception`.
- **Forgetting `super().__init__(message)`.** The message you built is lost, and `print(error)` shows the raw arguments, for example `(500, 800)`.
- **Making a class for everything.** Five classes that nobody catches are only extra code.
- **Forgetting `raise`.** The line `OutOfStockError("tea")` alone makes an object and throws it away. No error happens.
- **Naming it like a built-in**, for example your own `TimeoutError`. It hides the original.

## Quick practice
1. What is the smallest own exception you can write?
2. `CardError` is a child of `ShopError`. Does `except ShopError` catch it?
3. Which built-in is enough for "marks must be 0 to 100"?

<details><summary>Answers</summary>

1. `class CardError(Exception):` with a docstring or `pass` inside.
2. Yes. A parent catches its children.
3. `ValueError`.

</details>

**One line to remember:** make your own exception only when someone will catch it by name.

---
← [Built-in Exceptions](02-built-in-exceptions.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
