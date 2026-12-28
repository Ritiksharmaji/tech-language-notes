# Functions — quick view
> Source topics: GeeksforGeeks Python tutorial, section 2. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Functions](01-functions.md) | `def` makes it, `return` gives a value back |
| 02 | [pass Statement](02-pass-statement.md) | Fills an empty block, does nothing |
| 03 | [Global and Local Variables](03-global-and-local-variables.md) | Reading looks outward, `=` makes a local |
| 04 | [Recursion](04-recursion.md) | A function calls itself with something smaller |
| 05 | [*args and **kwargs](05-args-and-kwargs.md) | Extra values in a tuple, extra names in a dictionary |
| 06 | [First-Class Functions](06-first-class-functions.md) | A function is a value |
| 07 | [Lambda Functions](07-lambda-functions.md) | One expression, no name, no `return` |
| 08 | [map()](08-map-function.md) | Change every item |
| 09 | [reduce()](09-reduce-function.md) | Many items → one value |
| 10 | [filter()](10-filter-function.md) | Keep the items that pass a test |
| 11 | [Inner Functions](11-inner-functions.md) | Remember outer variables, change them with `nonlocal` |
| 12 | [Decorators](12-decorators.md) | `@deco` means `f = deco(f)` |

## Parameters

```
def f(a, /, b, c=1, *args, d, **kwargs)
      │     │  │     │     │     └─ extra names → dictionary
      │     │  │     │     └─ keyword only
      │     │  │     └─ extra values → tuple
      │     │  └─ has a default
      │     └─ position or keyword
      └─ position only
```

| Star | In `def` | In a call |
|---|---|---|
| `*` | Collects into a tuple | Spreads a list |
| `**` | Collects into a dictionary | Spreads a dictionary |

**Default trap:** a default is made once. Use `None`, not `[]`.

```python
def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart


print(add_item("pen"), add_item("book"))
```
```text
['pen'] ['book']
```

## Which variable changes?

| In the function | Changes |
|---|---|
| `x = 5` | A new local |
| `global x` + `x = 5` | The one at the top of the file |
| `nonlocal x` + `x = 5` | The one in the outer function |
| `items.append(5)` | The object itself, no extra word needed |

Search order: **L**ocal → **E**nclosing → **G**lobal → **B**uilt-in. `if` and `for` make no scope.

## map, filter, reduce

| Function | Gives | Usually clearer |
|---|---|---|
| `map(f, items)` | Same number of items | `[f(x) for x in items]` |
| `filter(test, items)` | Same or fewer | `[x for x in items if test(x)]` |
| `reduce(f, items, start)` | One value | `sum`, `max`, `math.prod`, `"".join` |

- `map` and `filter` are **lazy** and work **once**. Use `list(...)` to keep the items.
- `reduce` needs `from functools import reduce`.
- `map(int, text.split())` is still the short, clear way to read numbers.

## Decorator pattern

```python
from functools import wraps


def log(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)

    return wrapper


@log
def add(a, b):
    return a + b


print(add(2, 3))
```
```text
calling add
5
```

`@repeat(3)` needs one more `def` outside, because `f = repeat(3)(f)`.

## Mistakes to avoid
- `f()` when you want to pass `f`.
- `print` in place of `return`: the caller gets `None`.
- `count += 1` on a global or outer variable: `UnboundLocalError`.
- Recursion with no base case: `RecursionError`.
- Forgetting `return wrapper` or `return result` in a decorator.
- `except: pass`. It hides every error.
- `[lambda: n for n in range(3)]`: all of them give 2.

## Practice
1. What does a function without `return` give?
2. In `def f(a, *, b)`, how must `b` be passed?
3. What does `print(count)` need inside a function to read a global?
4. What are the two parts of every recursion?
5. What type is `kwargs`?
6. What does `list(filter(None, [0, 3, ""]))` give?
7. `m = map(int, ["1"])`. You call `list(m)` twice. What is the second result?
8. When is `reduce` an error on an empty list?
9. What does `nonlocal` do?
10. Write `@a` above `@b` above `def f()` without `@`.

<details><summary>Answers</summary>

1. `None`.
2. By name: `f(1, b=2)`.
3. Nothing. Only `=` needs `global`.
4. A base case, and a call with something smaller.
5. A dictionary.
6. `[3]`.
7. `[]`. It was used up.
8. When there is no start value.
9. It lets an inner function assign a variable of the outer function.
10. `f = a(b(f))`.

</details>
