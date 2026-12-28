# *args and **kwargs
**Source:** https://www.geeksforgeeks.org/python/args-kwargs-python/

> Notes are in my own words, with my own examples.

`*args` and `**kwargs` let a function accept **any number** of arguments.

> **The rule:** `*args` collects extra **positional** values into a **tuple**. `**kwargs` collects extra **named** values into a **dictionary**.

A **tuple** is a list that cannot change. A **dictionary** is like a JavaScript object: keys and values.

```python
def show(*args, **kwargs):
    print(args)
    print(kwargs)


show(1, 2, city="Pune", seats=3)
```
```text
(1, 2)
{'city': 'Pune', 'seats': 3}
```

Only the **stars** matter. The names `args` and `kwargs` are a habit. `*marks` works too.

## `*args`: many values

```python
def average(*marks):
    if not marks:
        return 0
    return sum(marks) / len(marks)


print(average(70, 80, 90))
print(average(50))
print(average())
```
```text
80.0
50.0
0
```

With no values, `marks` is an empty tuple `()`.

## `**kwargs`: many named values

```python
def make_user(name, **details):
    user = {"name": name}
    user.update(details)
    return user


print(make_user("Ravi"))
print(make_user("Isha", age=22, city="Goa"))
```
```text
{'name': 'Ravi'}
{'name': 'Isha', 'age': 22, 'city': 'Goa'}
```

`name` has its own parameter, so it does not go into `details`.

## The star has two jobs

| Where | Job | Example |
|---|---|---|
| In `def` | **Collect** many values into one | `def f(*args, **kwargs)` |
| In a call | **Spread** one into many values | `f(*my_list, **my_dict)` |

```python
def bill(item, price, quantity):
    print(item, price * quantity)


values = ["pen", 10, 3]
bill(*values)

order = {"item": "book", "price": 200, "quantity": 2}
bill(**order)
```
```text
pen 30
book 400
```

| | JavaScript | Python |
|---|---|---|
| Collect | `function f(...args)` | `def f(*args)` |
| Spread a list | `f(...list)` | `f(*list)` |
| Named values | pass an object | `**kwargs` |
| Join lists | `[...a, ...b]` | `[*a, *b]` |
| Join objects | `{...a, ...b}` | `{**a, **b}` |

```python
a = [1, 2]
b = [3]
print([*a, *b])

defaults = {"color": "blue", "size": "M"}
choice = {"size": "L"}
print({**defaults, **choice})
```
```text
[1, 2, 3]
{'color': 'blue', 'size': 'L'}
```

The later value wins. `defaults | choice` does the same.

## The order in `def`

```
def f(normal, *args, keyword_only, **kwargs)
```

```python
def order(customer, *items, gift=False, **notes):
    print(customer, items, gift, notes)


order("Kabir")
order("Asha", "tea", "cake", gift=True, table=4)
```
```text
Kabir () False {}
Asha ('tea', 'cake') True {'table': 4}
```

Names after `*items` can only be given by name. So `gift` never takes a cake by accident. A plain `*` does the same with no collecting. See [Functions](01-functions.md).

| Definition or call | Allowed? | Why |
|---|---|---|
| `def f(*args, **kwargs)` | Yes | Correct order |
| `def f(**kwargs, *args)` | **No** | `**kwargs` must be last |
| `def f(*a, *b)` | **No** | Only one `*` |
| `f(a=1, 2)` | **No** | Positional values come first |

## When to use it
- `*args`: equal values, like marks to add. `print` works this way.
- `**kwargs`: extra options that you only store or pass on.
- **Both**: when you wrap another function and pass everything on. [Decorators](12-decorators.md) need this.

```python
def log_call(func, *args, **kwargs):
    print("calling", func.__name__)
    return func(*args, **kwargs)


print(log_call(max, 4, 9, 2))
print(log_call(sorted, [3, 1, 2], reverse=True))
```
```text
calling max
9
calling sorted
[3, 2, 1]
```

If you know the names, write normal parameters. A spelling mistake then gives an error. `**kwargs` accepts the wrong name quietly.

## Common mistakes
- **Passing a list without the star.** The function gets one value, the list:

```python error
def total(*nums):
    return sum(nums)


total([1, 2, 3])
```
```text
TypeError: unsupported operand type(s) for +: 'int' and 'list'
```

- A dictionary key that is not a parameter: `TypeError: f() got an unexpected keyword argument 'c'`.
- The same argument twice, like `f(1, **{"a": 1})`: `TypeError: f() got multiple values for argument 'a'`.
- Trying `args.append(5)`. A tuple has no `append`. Use `list(args)`.

## Quick practice
1. What is the type of `args`? And of `kwargs`?
2. `nums = [4, 8]`. How do you pass both numbers to `total` from this page?
3. What does `{**{"a": 1}, **{"a": 2}}` give?

<details><summary>Answers</summary>

1. A tuple, and a dictionary.
2. `total(*nums)`.
3. `{'a': 2}`. The later one wins.

</details>

**One line to remember:** one star = a tuple of values, two stars = a dictionary of names.

---
← [Recursion](04-recursion.md) | [Section overview](README.md) · [Quick view](notes.md) | [First-Class Functions](06-first-class-functions.md) →
