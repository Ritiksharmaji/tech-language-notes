# Global and Local Variables
**Source:** https://www.geeksforgeeks.org/python/global-local-variables-python/

> Notes are in my own words, with my own examples.

A **local** variable is made inside a function and lives only there. A **global** variable is made outside all functions.

> **The rule:** a function can **read** a global freely. If it **assigns** (`=`) a name, that name is **local**, unless you write `global`.

```python
shop = "Asha Stores"      # global


def show():
    city = "Pune"         # local
    print(shop, city)


show()
print(shop)
```
```text
Asha Stores Pune
Asha Stores
```

**Scope** is the word for "the part of the program where a name can be used".

## The cases

| Inside the function | Needs `global`? | Result |
|---|---|---|
| `print(count)` | No | Reads the global |
| `count = 5` | No | Makes a **new local**. The global stays the same |
| `global count` then `count = 5` | Yes | Changes the global |
| `count += 1` without `global` | - | **Error** |
| `items.append(1)` | No | Changes the global list. There is no `=` |

**A local with the same name hides the global:**

```python
count = 1


def change():
    count = 100
    print("inside:", count)


change()
print("outside:", count)
```
```text
inside: 100
outside: 1
```

**`global` changes the real one:**

```python
count = 1


def change():
    global count
    count = 100


change()
print(count)
```
```text
100
```

**Changing a list needs no `global`**, because the name still points to the same list:

```python
cart = []


def add(item):
    cart.append(item)


add("pen")
print(cart)
```
```text
['pen']
```

## The surprising error
Python decides "local or global" for the **whole function** before it runs. One `=` anywhere makes the name local everywhere in that function.

```python error
count = 1


def increase():
    count += 1


increase()
```
```text
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

`count += 1` means `count = count + 1`. The `=` makes `count` local, and the local one has no value yet.

## Blocks do not make a scope
In JavaScript, `let` lives inside `{ }`. In Python, only functions (and classes, modules, comprehensions) make a scope. `if` and `for` do **not**.

```python
for n in range(3):
    last = n * 10

print(n, last)
```
```text
2 20
```

| | JavaScript `let` | Python |
|---|---|---|
| Made in `if` or `for` | Ends with the block | Lives on after it |
| Made in a function | Local | Local |
| `x = 5` in a function, `x` also outside | Changes the outer one | Makes a new local |

## Where Python looks for a name: LEGB
Python looks in this order and stops at the first match:

| Letter | Scope | Example |
|---|---|---|
| **L** | Local | Inside this function |
| **E** | Enclosing | The function around this function |
| **G** | Global | The top of the file |
| **B** | Built-in | `len`, `print`, `sum` |

```python
name = "global"


def outer():
    name = "enclosing"

    def inner():
        name = "local"
        print(name)

    inner()
    print(name)


outer()
print(name)
```
```text
local
enclosing
global
```

To change the **enclosing** variable, you use `nonlocal`. See [Inner Functions](11-inner-functions.md).

## Better than `global`
Any function can change a global, so bugs are hard to find. Pass the value in, and return the new one:

```python
def increase(count):
    return count + 1


count = 1
count = increase(count)
print(count)
```
```text
2
```

Globals are fine for **constants**, values that never change. Write them in capitals: `MAX_SEATS = 50`.

## Common mistakes
- `count += 1` without `global`: `UnboundLocalError`.
- Thinking `count = 5` in a function changes the global.
- Using a local outside: `NameError: name 'city' is not defined`.
- Naming a variable `list`, `sum` or `max`. It hides the built-in one, and then `sum([1, 2])` fails with `TypeError: 'int' object is not callable`.
- Writing `global x` after using `x` in that function: `SyntaxError: name 'x' is used prior to global declaration`.

## Quick practice
1. `x = 1` is global. A function does `x = 2`. What is the global `x` after the call?
2. Do you need `global` for `my_dict["a"] = 1`?
3. Is a variable made inside an `if` visible after the `if`?

<details><summary>Answers</summary>

1. Still `1`. The function made its own local `x`.
2. No. This changes the dictionary, it does not assign the name `my_dict`.
3. Yes, if the `if` block ran.

</details>

**One line to remember:** reading looks outward, but `=` makes a local.

---
← [pass Statement](02-pass-statement.md) | [Section overview](README.md) · [Quick view](notes.md) | [Recursion](04-recursion.md) →
