# Recursion
**Source:** https://www.geeksforgeeks.org/python/recursion-in-python/

> Notes are in my own words, with my own examples.

**Recursion** means a function **calls itself** to solve a smaller part of the same problem.

> **The rule:** you need two parts: a **base case** that stops, and a **recursive case** that calls itself with something **smaller**.

```python
def countdown(n):
    if n == 0:            # base case
        print("Go!")
        return
    print(n)
    countdown(n - 1)      # recursive case: smaller


countdown(3)
```
```text
3
2
1
Go!
```

## How it works
Factorial means `4! = 4 × 3 × 2 × 1`. Notice that `4! = 4 × 3!`. The same problem, only smaller.

```python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)


print(factorial(4))
```
```text
24
```

Each call **waits** for the next one:

```
factorial(4)
  4 * factorial(3)
        3 * factorial(2)
              2 * factorial(1)
                    1            ← base case, now go back
              2 * 1 = 2
        3 * 2 = 6
  4 * 6 = 24
```

The waiting calls are kept on the **call stack**, a pile of unfinished calls.

## Is it good recursion?

| Function body | Stops? | Why |
|---|---|---|
| `if n == 0: return 0` then `f(n - 1)`, with n = 5 | Yes | 5, 4, 3, 2, 1, 0 |
| Only `return f(n - 1)` | **No** | No base case |
| Base case, but it calls `f(n)` | **No** | It never gets smaller |
| Base case `n == 0`, called with `-1` | **No** | -1, -2, ... never meets 0 |

## The limit
Python allows about **1000** waiting calls. After that it stops the program with an error. This protects the memory of your computer.

```python error
def forever(n):
    return forever(n + 1)


forever(1)
```
```text
RecursionError: maximum recursion depth exceeded
```

`sys.getrecursionlimit()` shows the limit. `sys.setrecursionlimit()` can raise it, but a loop is the better answer for a deep problem.

Python also never removes waiting calls for you. Some languages do this when the recursive call is the last step (**tail call**). Python does not.

## Types of recursion

| Type | Meaning | Example |
|---|---|---|
| Direct | The function calls itself | `factorial` |
| Indirect | A calls B, and B calls A | `is_even` below |
| Tree | More than one call in the body | `fib` below |

**Indirect:**

```python
def is_even(n):
    return True if n == 0 else is_odd(n - 1)


def is_odd(n):
    return False if n == 0 else is_even(n - 1)


print(is_even(6), is_even(7))
```
```text
True False
```

## The same work again and again
Each Fibonacci number is the sum of the two before it. The simple version makes **two** calls each time:

```python
calls = 0


def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print(fib(20))
print("calls:", calls)
```
```text
6765
calls: 21891
```

Most of these calls repeat old work. `@cache` remembers each answer, so every `n` is worked out once:

```python
from functools import cache


@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print(fib(20))
print("calls:", fib.cache_info().misses)
```
```text
6765
calls: 21
```

The `@` line is a [decorator](12-decorators.md).

## When to use it
Use recursion when the **data is nested**: folders in folders, comments with replies, lists in lists. You do not know the depth, so a loop is hard to write.

```python
def total(items):
    result = 0
    for item in items:
        if isinstance(item, list):
            result += total(item)
        else:
            result += item
    return result


print(total([1, [2, 3], [4, [5]]]))
```
```text
15
```

| | Loop | Recursion |
|---|---|---|
| Simple counting | **Better** | More memory, slower |
| Nested data | Hard to write | **Better** |
| Limit | None | About 1000 deep |

## Common mistakes
- No base case, or one that is never reached: `RecursionError`.
- Forgetting `return` before the recursive call. The answer is lost, and you get `None`.
- Calling with the same value. It must become smaller.
- Plain recursion for Fibonacci. `fib(20)` already needs 21891 calls.

## Quick practice
1. What is the base case in `factorial`?
2. What does `factorial(3)` return?
3. Write a recursive `add_up(n)` for `1 + 2 + ... + n`.

<details><summary>Answers</summary>

1. `n <= 1`, which returns 1.
2. `6`.
3. `if n == 0: return 0`, then `return n + add_up(n - 1)`.

</details>

**One line to remember:** stop at the base case, and make the problem smaller each time.

---
← [Global and Local Variables](03-global-and-local-variables.md) | [Section overview](README.md) · [Quick view](notes.md) | [*args and **kwargs](05-args-and-kwargs.md) →
