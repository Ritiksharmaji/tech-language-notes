# First-Class Functions
**Source:** https://www.geeksforgeeks.org/python/first-class-functions-python/

> Notes are in my own words, with my own examples.

In Python a function is a **value**, like a number or a text. This is called **first-class**.

> **The rule:** `greet` is the function itself. `greet()` **runs** it and gives its result.

```python
def greet(name):
    return f"Hello {name}"


say = greet            # no brackets: only a second name
print(say("Asha"))
print(say is greet)
```
```text
Hello Asha
True
```

JavaScript works the same way, so callbacks will feel normal.

## What you can do with a function

| Action | Possible? | Example |
|---|---|---|
| Store it in a variable | Yes | `say = greet` |
| Put it in a list or dictionary | Yes | `{"add": add}` |
| Pass it to a function | Yes | `sorted(names, key=len)` |
| Return it from a function | Yes | `return inner` |

All examples below use this idea: **pass the name, without brackets**.

### 1. Keep functions in a dictionary
This can replace a long `if / elif` chain.

```python
def add(a, b):
    return a + b


def multiply(a, b):
    return a * b


actions = {"+": add, "*": multiply}

print(actions["+"](4, 5))
print(actions["*"](4, 5))
```
```text
9
20
```

`actions["+"]` gives the function. Then `(4, 5)` runs it.

### 2. Pass a function

```python
def shout(text):
    return text.upper() + "!"


def whisper(text):
    return text.lower() + "..."


def speak(style, text):
    print(style(text))


speak(shout, "Good Morning")
speak(whisper, "Good Morning")
```
```text
GOOD MORNING!
good morning...
```

`style` is a **callback**: a function that you hand over, and the other function calls it.

Built-in functions do this too. `key` tells `sorted` what to compare:

```python
names = ["Karan", "Om", "Isha"]
print(sorted(names))
print(sorted(names, key=len))
```
```text
['Isha', 'Karan', 'Om']
['Om', 'Isha', 'Karan']
```

### 3. Return a function

```python
def choose(member):
    def member_price(price):
        return price * 0.5

    def normal_price(price):
        return price

    return member_price if member else normal_price


price_for = choose(member=True)
print(price_for(200))
```
```text
100.0
```

A returned function can also remember values. See [Inner Functions](11-inner-functions.md).

## Higher-order function
A function that **takes** or **returns** a function is called a **higher-order function**.

| Function | Higher-order? | Why |
|---|---|---|
| `speak` | Yes | Takes a function |
| `choose` | Yes | Returns a function |
| `sorted` | Yes | Takes `key` |
| `shout` | No | Takes and returns only text |

[map()](08-map-function.md), [filter()](10-filter-function.md) and [reduce()](09-reduce-function.md) are the famous ones.

## Set some arguments early: `partial`
`partial` makes a new function with some values already filled in.

```python
from functools import partial


def power(base, exponent):
    return base ** exponent


square = partial(power, exponent=2)
print(square(5))
```
```text
25
```

It is like `bind` in JavaScript, but without `this`.

## Functions have information
A function is an object, so it has attributes (values stored on it).

```python
def greet(name):
    """Say hello."""
    return f"Hello {name}"


print(greet.__name__)
print(greet.__doc__)
print(callable(greet), callable("greet"))
```
```text
greet
Say hello.
True False
```

`callable(x)` tells you if `x` can be run with `()`.

## Common mistakes
- **Running the function when you want to pass it:**

```python error
def hello():
    print("Hello")


def run(func):
    func()


run(hello())
```
```text
Hello
TypeError: 'NoneType' object is not callable
```

`hello()` runs first and returns `None`. Then `run` tries to call `None`. Write `run(hello)`.

- Forgetting the brackets when you want the result. `print(greet)` shows something like `<function greet at 0x...>`.
- Using a function name for a value, like `add = 5`. The function is lost under that name.

## Quick practice
1. What is the difference between `f` and `f()`?
2. Sort `["bb", "a", "ccc"]` by length, longest first.
3. Is `max` a higher-order function when you use `max(words, key=len)`?

<details><summary>Answers</summary>

1. `f` is the function. `f()` runs it and gives the result.
2. `sorted(["bb", "a", "ccc"], key=len, reverse=True)`.
3. Yes. It takes the function `len`.

</details>

**One line to remember:** a function is a value: pass the name, add `()` only to run it.

---
← [*args and **kwargs](05-args-and-kwargs.md) | [Section overview](README.md) · [Quick view](notes.md) | [Lambda Functions](07-lambda-functions.md) →
