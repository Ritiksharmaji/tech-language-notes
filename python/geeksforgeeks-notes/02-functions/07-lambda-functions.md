# Lambda Functions
**Source:** https://www.geeksforgeeks.org/python/python-lambda-anonymous-functions-filter-map-reduce/

> Notes are in my own words, with my own examples.

A **lambda** is a small function **without a name**, written in one line.

> **The rule:** `lambda parameters: expression`. The value of the expression is returned for you. There is no `return`.

An **expression** is code that gives a value, like `x * 2`.

```python
items = [("pen", 10), ("bag", 900), ("book", 200)]

by_price = sorted(items, key=lambda item: item[1])
print(by_price)
```
```text
[('pen', 10), ('book', 200), ('bag', 900)]
```

`sorted` asks the lambda for each item: "what should I compare?" The answer is the price.

| | JavaScript | Python |
|---|---|---|
| One line | `x => x * 2` | `lambda x: x * 2` |
| No parameters | `() => 5` | `lambda: 5` |
| Many lines | `x => { ... }` | **Not possible**, use `def` |

## `lambda` and `def` do the same

```python
def double(x):
    return x * 2


print(double(4))
print((lambda x: x * 2)(4))
```
```text
8
8
```

## What is allowed

| Code | Allowed? | Why |
|---|---|---|
| `lambda a, b: a + b` | Yes | Many parameters, one expression |
| `lambda a, b=2: a * b` | Yes | Defaults work |
| `lambda *n: sum(n)` | Yes | `*args` works |
| `lambda n: "even" if n % 2 == 0 else "odd"` | Yes | This `if/else` gives a value |
| `lambda n: return n` | **No** | `return` is a statement |
| `lambda n: x = n` | **No** | An assignment is a statement |
| Two lines of code | **No** | Only one expression |

```python
label = [(lambda n: "even" if n % 2 == 0 else "odd")(n) for n in [1, 2, 3]]
print(label)
```
```text
['odd', 'even', 'odd']
```

## Where it is useful

### `sorted`, `min`, `max` with `key`
This is the most common use.

```python
students = [
    {"name": "Ravi", "marks": 82},
    {"name": "Asha", "marks": 91},
    {"name": "Isha", "marks": 82},
]

best = max(students, key=lambda s: s["marks"])
print(best["name"])

ranking = sorted(students, key=lambda s: (-s["marks"], s["name"]))
print([s["name"] for s in ranking])
```
```text
Asha
['Asha', 'Isha', 'Ravi']
```

The second lambda returns a tuple: first compare marks (the minus means highest first), then the name.

### With `map`, `filter` and `reduce`

```python
from functools import reduce

nums = [1, 2, 3, 4]
print(list(map(lambda n: n * n, nums)))
print(list(filter(lambda n: n > 2, nums)))
print(reduce(lambda a, b: a * b, nums))
```
```text
[1, 4, 9, 16]
[3, 4]
24
```

| Function | Its job | Page |
|---|---|---|
| `map` | Change every item | [map()](08-map-function.md) |
| `filter` | Keep some items | [filter()](10-filter-function.md) |
| `reduce` | Make one value | [reduce()](09-reduce-function.md) |

For the first two, a comprehension is usually easier to read: `[n * n for n in nums]`.

## Lambda or `def`?

| Situation | Use |
|---|---|
| Short, used once, passed to a function | `lambda` |
| Needs a name | `def` |
| More than one step | `def` |
| Needs an explanation | `def` with a docstring |

`double = lambda x: x * 2` works, but the Python style guide (PEP 8) says to use `def` here. One reason is the name in error messages:

```python
double = lambda x: x * 2


def triple(x):
    return x * 3


print(double.__name__)
print(triple.__name__)
```
```text
<lambda>
triple
```

Sometimes you need no lambda at all. `key=lambda w: len(w)` is just `key=len`.

## The loop trap
A lambda reads its outer variables **when it runs**, not when it is made.

```python
late = [lambda: n for n in range(3)]
print([f() for f in late])

early = [lambda n=n: n for n in range(3)]
print([f() for f in early])
```
```text
[2, 2, 2]
[0, 1, 2]
```

- In `late`, all three read the same `n`. It is 2 at the end.
- In `early`, `n=n` stores the value as a default when each lambda is made.

A `def` inside a loop has the same trap. JavaScript `let` does not, because each round gets a new variable.

## Common mistakes
- **Writing `return`:**

```python error
double = lambda x: return x * 2
```
```text
SyntaxError: invalid syntax
```

- `lambda x: print(x)` with `map`. It returns `None` for each item. Use a `for` loop.
- Long lambdas with many conditions. Write a `def`.
- Forgetting the loop trap above.

## Quick practice
1. Write a lambda that adds 10 to a number.
2. Sort `["Om", "Karan", "Isha"]` by the last letter.
3. Can a lambda contain a `for` loop?

<details><summary>Answers</summary>

1. `lambda n: n + 10`.
2. `sorted(["Om", "Karan", "Isha"], key=lambda w: w[-1])` gives `["Isha", "Om", "Karan"]`: the last letters are a, m, n.
3. No, a loop is a statement. A comprehension is an expression, so that works.

</details>

**One line to remember:** a lambda is one expression, used once, with no `return`.

---
← [First-Class Functions](06-first-class-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [map()](08-map-function.md) →
