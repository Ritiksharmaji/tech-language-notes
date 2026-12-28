# Inner Functions
**Source:** https://www.geeksforgeeks.org/python/python-inner-functions/

> Notes are in my own words, with my own examples.

An **inner function** is a function written **inside another function**.

> **The rule:** the inner function can **read** the variables of the outer one. To **change** them with `=`, it needs `nonlocal`.

```python
def order(item):
    def line(text):
        print(f"[{item}] {text}")

    line("packed")
    line("sent")


order("book")
```
```text
[book] packed
[book] sent
```

`line` uses `item`, which belongs to `order`.

## Who can see what?

| Code | Works? | Why |
|---|---|---|
| Inner reads an outer variable | Yes | Python looks outward |
| Outer reads an inner variable | **No** | It is local to the inner function |
| Calling the inner function inside the outer | Yes | It is a local name there |
| Calling the inner function from outside | **No** | `NameError` |
| Returning the inner function, then calling it | Yes | A function is a value |

## Closure: the inner function remembers
A **closure** is an inner function that keeps the outer variables, **even after the outer function has finished**.

```python
def make_discount(percent):
    def apply(price):
        return price - price * percent // 100

    return apply


student = make_discount(20)
festival = make_discount(50)

print(student(1000))
print(festival(1000))
```
```text
800
500
```

- `return apply` has **no brackets**. We return the function, not its result.
- `make_discount(20)` is finished, but `student` still knows `percent` is 20.
- Each call of `make_discount` has its own `percent`.

You can look inside:

```python
def make_discount(percent):
    def apply(price):
        return price - price * percent // 100

    return apply


student = make_discount(20)
print(student.__closure__[0].cell_contents)
```
```text
20
```

You will not need this in normal code. It only shows that the value is really stored.

## `nonlocal`: change the outer variable

```python
def make_counter():
    count = 0

    def next_number():
        nonlocal count
        count += 1
        return count

    return next_number


ticket = make_counter()
print(ticket(), ticket(), ticket())

other = make_counter()
print(other())
```
```text
1 2 3
1
```

Each counter has its own `count`. No other code can touch it.

Without `nonlocal`, the `=` makes a new local variable, and it fails:

```python error
def make_counter():
    count = 0

    def next_number():
        count += 1
        return count

    return next_number


ticket = make_counter()
ticket()
```
```text
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

| In the inner function | Need `nonlocal`? |
|---|---|
| `print(count)` | No, only reading |
| `count = 5` or `count += 1` | **Yes** |
| `items.append(5)` | No, the list is changed, not the name |

JavaScript needs no such word, because `let` or `const` already shows where a variable is made. Python has no `let`, so `=` is not clear.

## `global` or `nonlocal`?

| Word | Changes the variable of |
|---|---|
| `global x` | The top of the file |
| `nonlocal x` | The function around this one |

```python
x = "file"


def outer():
    x = "outer"

    def inner():
        nonlocal x
        x = "changed"

    inner()
    print(x)


outer()
print(x)
```
```text
changed
file
```

More about `global`: [Global and Local Variables](03-global-and-local-variables.md).

## Why use inner functions
- **Hide a helper** that only one function needs.
- **Make functions** with a stored setting, like `make_discount`.
- **Keep a small state** without a global and without a class.
- **Write [decorators](12-decorators.md)**. They are closures around a function.

If you need several values and several functions, a [class](../04-oop/02-classes-and-objects.md) is clearer.

## The value is read late
A closure keeps the **variable**, not a copy of its value.

```python
def outer():
    city = "Pune"

    def show():
        print(city)

    city = "Goa"
    return show


outer()()
```
```text
Goa
```

`outer()()` means: call `outer`, then call the function that it returned. In loops this gives the trap shown in [Lambda Functions](07-lambda-functions.md).

## Common mistakes
- **Calling the inner function from outside:**

```python error
def outer():
    def inner():
        print("hi")


inner()
```
```text
NameError: name 'inner' is not defined
```

- `return apply()` in place of `return apply`.
- Forgetting `nonlocal` before `+=`.
- `nonlocal` for a variable at the top of the file: `SyntaxError: no binding for nonlocal 'x' found`. Use `global`.

## Quick practice
1. What is a closure?
2. Which word do you need for `total += price` in an inner function?
3. Write `make_adder(n)`, so that `make_adder(5)(3)` gives 8.

<details><summary>Answers</summary>

1. An inner function that remembers the variables of the outer function.
2. `nonlocal total`.
3. `def make_adder(n):` with an inner `def add(x): return x + n`, then `return add`.

</details>

**One line to remember:** an inner function remembers its outer variables, and `nonlocal` lets it change them.

---
← [filter()](10-filter-function.md) | [Section overview](README.md) · [Quick view](notes.md) | [Decorators](12-decorators.md) →
