# Functions
**Source:** https://www.geeksforgeeks.org/python/python-functions/

> Notes are in my own words, with my own examples.

A **function** is a named block of code that you can run many times, with different values.

> **The rule:** write `def name(parameters):`, indent the body, and use `return` to give a value back.

```python
def bill(price, quantity):
    return price * quantity


print(bill(40, 3))
print(bill(15, 2))
```
```text
120
30
```

- **Parameter** = the name in the `def` line (`price`).
- **Argument** = the real value in the call (`40`).

| | JavaScript | Python |
|---|---|---|
| Start | `function bill(price) {` | `def bill(price):` |
| Body | inside `{ }` | indented lines |
| No `return` | gives `undefined` | gives `None` |
| Too few arguments | missing ones are `undefined` | **error** |
| Too many arguments | ignored | **error** |

## What a function gives back

| In the body | The caller gets |
|---|---|
| `return x` | `x` |
| `return a, b` | One tuple (a fixed list) with both values |
| `return` alone | `None` |
| No `return` at all | `None` |

```python
def min_max(marks):
    return min(marks), max(marks)


def greet(name):
    print("Hello", name)


low, high = min_max([70, 45, 90])
print(low, high)

result = greet("Asha")
print(result)
```
```text
45 90
Hello Asha
None
```

`greet` **prints** text, but it does not **return** it. So `result` is `None`.

## Ways to pass arguments

| Way | Call | How Python matches |
|---|---|---|
| Positional | `book("Pune", 2)` | By order |
| Keyword | `book(seats=2, city="Pune")` | By name, any order |
| Mixed | `book("Pune", seats=2)` | Positional ones must come first |
| Default | `book("Pune")` | The missing one uses its default |

```python
def book(city, seats=1):
    print(f"{seats} seat(s) to {city}")


book("Pune", 2)
book(seats=3, city="Delhi")
book("Goa")
```
```text
2 seat(s) to Pune
3 seat(s) to Delhi
1 seat(s) to Goa
```

JavaScript has no keyword arguments. There you pass an object, like `book({ seats: 3 })`.

For any number of arguments, see [*args and **kwargs](05-args-and-kwargs.md).

## The default value trap
> **The rule:** a default value is made **once**, when `def` runs. It is not made again for each call.

With a list as the default, all calls share **the same list**:

```python
def add_item(item, cart=[]):
    cart.append(item)
    return cart


print(add_item("pen"))
print(add_item("book"))
```
```text
['pen']
['pen', 'book']
```

The second call should give `['book']`, but the pen is still there. The fix is `None`:

```python
def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart


print(add_item("pen"))
print(add_item("book"))
```
```text
['pen']
['book']
```

| Default | Safe? | Why |
|---|---|---|
| `1`, `"hi"`, `True`, `None` | Yes | These values can never change |
| `[]`, `{}`, `set()` | **No** | They can change, and the change stays |

JavaScript is different: there `cart = []` makes a new array for each call.

## Control how arguments are passed: `/` and `*`

> **The rule:** names **before `/`** are by position only. Names **after `*`** are by keyword only.

```
def f(a, /, b, *, c):
      │     │     └─ keyword only
      │     └─ both ways
      └─ position only
```

```python
def pay(amount, /, currency="INR", *, urgent=False):
    print(amount, currency, urgent)


pay(500)
pay(500, "USD")
pay(500, currency="USD", urgent=True)
```
```text
500 INR False
500 USD False
500 USD True
```

| Call | Works? | Why |
|---|---|---|
| `pay(500, urgent=True)` | Yes | `urgent` is given by name |
| `pay(amount=500)` | **No** | `amount` is before `/` |
| `pay(500, "INR", True)` | **No** | `urgent` is after `*` |

- Use `*` often. `pay(500, urgent=True)` is easy to read, and `pay(500, "INR", True)` is not.
- Use `/` when the name has no meaning for the caller. You can then rename it later without breaking calls.

## Does a function change my variable?
The function gets the **same object**, not a copy.

```python
def change(number, items):
    number = number + 1
    items.append("new")


n = 5
box = ["old"]
change(n, box)
print(n)
print(box)
```
```text
5
['old', 'new']
```

- `number = ...` only gives a new value to the local name. `n` is safe.
- `items.append` changes the object itself. `box` sees it.

This is the same as numbers and arrays in JavaScript.

## Docstring and type hints
A **docstring** is a text on the first line of the body. It explains the function. **Type hints** tell readers and editors the types. Python does **not** check them when the program runs.

```python
def area(width: int, height: int) -> int:
    """Return the area of a rectangle."""
    return width * height


print(area.__doc__)
print(area(3, 4))
print(area("ha", 2))
```
```text
Return the area of a rectangle.
12
haha
```

## Common mistakes
- **Too few arguments:**

```python error
def bill(price, quantity):
    return price * quantity


bill(40)
```
```text
TypeError: bill() missing 1 required positional argument: 'quantity'
```

- Using `[]` or `{}` as a default. Use `None`.
- `print` in place of `return`. The caller then gets `None`.
- `def f(a=1, b)`: `SyntaxError: parameter without a default follows parameter with a default`.
- Calling a function above its `def`. Python runs from top to bottom, so you get a `NameError`. JavaScript moves `function` to the top, Python does not.

## Quick practice
1. What does `print(f())` show if `f` has no `return`?
2. In `def f(a, *, b)`, is `f(1, 2)` allowed?
3. Why is `def f(tags={})` a bad idea?

<details><summary>Answers</summary>

1. `None`.
2. No. `b` is keyword only: `f(1, b=2)`.
3. All calls share one dictionary, so old values stay in it.

</details>

**One line to remember:** `def` makes it, `return` gives the value back, and a default is made only once.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [pass Statement](02-pass-statement.md) →
