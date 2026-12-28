# Decorators
**Source:** https://www.geeksforgeeks.org/python/decorators-in-python/

> Notes are in my own words, with my own examples.

A **decorator** adds something to a function **without changing its code**.

> **The rule:** a decorator takes a function and returns a new function. `@deco` above `def f` means `f = deco(f)`.

```python
def polite(func):
    def wrapper():
        print("Please wait")
        func()
        print("Thank you")

    return wrapper


@polite
def print_ticket():
    print("Ticket: Pune to Goa")


print_ticket()
```
```text
Please wait
Ticket: Pune to Goa
Thank you
```

If this looks hard, build it in small steps.

## Step 1: a function is a value
You can pass it without running it. (See [First-Class Functions](06-first-class-functions.md).)

```python
def hello():
    print("Hello")


def run_twice(func):
    func()
    func()


run_twice(hello)
```
```text
Hello
Hello
```

## Step 2: an inner function remembers
The inner function can use `func` later. (See [Inner Functions](11-inner-functions.md).)

```python
def hello():
    print("Hello")


def make_twice(func):
    def wrapper():
        func()
        func()

    return wrapper


hello_twice = make_twice(hello)
hello_twice()
```
```text
Hello
Hello
```

Nothing runs inside `make_twice`. It only **returns** a new function. The usual name for it is `wrapper`, because it wraps the old one.

## Step 3: use the old name, then write `@`
Give the new function the **old name**, and you have a decorator. `@make_twice` is only a shorter way to write that line:

```python
def make_twice(func):
    def wrapper():
        func()
        func()

    return wrapper


def hello():
    print("Hello")


hello = make_twice(hello)      # the long way


@make_twice                    # the short way, the same thing
def bye():
    print("Bye")


hello()
bye()
```
```text
Hello
Hello
Bye
Bye
```

## Step 4: arguments and the return value
Our wrapper takes no arguments and returns nothing. Real functions do both. So collect everything, pass it on, and **return the result**. (See [*args and **kwargs](05-args-and-kwargs.md).)

```python
def log(func):
    def wrapper(*args, **kwargs):
        print("start", func.__name__)
        result = func(*args, **kwargs)
        print("end", func.__name__)
        return result

    return wrapper


@log
def bill(price, quantity=1):
    return price * quantity


print(bill(50, quantity=3))
```
```text
start bill
end bill
150
```

## Step 5: keep the name with `functools.wraps`
After decorating, the name `bill` points to `wrapper`. So its name and docstring are lost. `@wraps(func)` copies them back. This is **the pattern to copy** for your own decorators:

```python
from functools import wraps


def my_decorator(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        # before
        result = func(*args, **kwargs)
        # after
        return result

    return wrapper


@my_decorator
def add(a, b):
    """Add two numbers."""
    return a + b


print(add.__name__, "-", add.__doc__)
```
```text
add - Add two numbers.
```

Without the `@wraps(func)` line, it prints `wrapper - None`.

## Step 6: a decorator with its own argument
For `@repeat(3)` you need **one more function outside**. It takes the 3 and returns the decorator.

```python
from functools import wraps


def repeat(times):                      # 1. takes the setting
    def decorator(func):                # 2. takes the function
        @wraps(func)
        def wrapper(*args, **kwargs):   # 3. takes the call's arguments
            for _ in range(times):
                result = func(*args, **kwargs)
            return result

        return wrapper

    return decorator


@repeat(3)
def knock(name):
    print("Knock,", name)


knock("Ravi")
```
```text
Knock, Ravi
Knock, Ravi
Knock, Ravi
```

`@repeat(3)` means `knock = repeat(3)(knock)`.

| You write | Python does | Levels of `def` |
|---|---|---|
| `@log` | `f = log(f)` | 2 |
| `@repeat(3)` | `f = repeat(3)(f)` | 3 |

## More than one decorator
The one **nearest to the function** is applied first.

```python
def bold(func):
    def wrapper():
        return "<b>" + func() + "</b>"

    return wrapper


def italic(func):
    def wrapper():
        return "<i>" + func() + "</i>"

    return wrapper


@bold
@italic
def title():
    return "Menu"


print(title())
```
```text
<b><i>Menu</i></b>
```

It means `title = bold(italic(title))`.

## A real use: check before running

```python
from functools import wraps

current_user = {"name": "Isha", "admin": False}


def admin_only(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if not current_user["admin"]:
            return "Not allowed"
        return func(*args, **kwargs)

    return wrapper


@admin_only
def delete_order(order_id):
    return f"Order {order_id} deleted"


print(delete_order(7))
current_user["admin"] = True
print(delete_order(7))
```
```text
Not allowed
Order 7 deleted
```

Use a decorator when **many functions need the same extra step**: logging, timing, access checks, retry.

Ready ones you will meet:

| Decorator | What it does |
|---|---|
| `@functools.cache` | Remembers results, see [Recursion](04-recursion.md) |
| `@property` | A method that you read like a value |
| `@staticmethod`, `@classmethod` | Special methods in a class |

They look like Java annotations, but they are different. A Java annotation is only a label. A Python decorator **runs** and can replace the function.

## Common mistakes
- **Forgetting `return wrapper`.** The decorator then gives `None`:

```python error
def log(func):
    def wrapper():
        func()


@log
def hello():
    print("Hello")


hello()
```
```text
TypeError: 'NoneType' object is not callable
```

- Forgetting `return result` in the wrapper. The function runs, but the caller gets `None`.
- A wrapper without `*args, **kwargs`: `takes 0 positional arguments but 1 was given`.
- `return wrapper()` with brackets. This runs the function too early.
- `@repeat` without `(3)`, when the decorator needs an argument.

## Quick practice
1. Write `@log` above `def pay()` without using `@`.
2. How many levels of `def` does `@retry(5)` need?
3. What does `@wraps(func)` save?

<details><summary>Answers</summary>

1. `pay = log(pay)`, after the `def`.
2. Three: setting, function, arguments.
3. The name, the docstring and other information of the old function.

</details>

**One line to remember:** `@deco` means `f = deco(f)`: function in, new function out.

---
← [Inner Functions](11-inner-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
