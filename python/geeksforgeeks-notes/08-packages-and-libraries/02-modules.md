# Modules
**Source:** https://www.geeksforgeeks.org/python/python-modules/

> Notes are in my own words, with my own examples.

A **module** is one `.py` file. Other files can use its functions, classes and variables.

> **The rule:** `import tax` runs the file `tax.py` once, and then you write `tax.name`.

First the module:

```python
# file: tax.py
RATE = 5


def add_tax(price):
    return price + price * RATE / 100
```

Then a program in the same folder that uses it:

```python
import tax

print(tax.RATE)
print(tax.add_tax(200))
```
```text
5
210.0
```

There is no `export` as in JavaScript. Every name at the top level of the file can be imported.

## The import forms

| Form | You write | Use it? |
|---|---|---|
| `import tax` | `tax.add_tax(200)` | Yes, it is clear where the name comes from |
| `import tax as t` | `t.add_tax(200)` | Yes, for long names |
| `from tax import add_tax` | `add_tax(200)` | Yes, for a few names |
| `from tax import add_tax as plus` | `plus(200)` | When two names clash |
| `from tax import *` | `add_tax(200)` | **No**, you cannot see what came in |

```python
import math as m
from tax import add_tax, RATE as percent

print(add_tax(100), percent)
print(m.sqrt(49))
```
```text
105.0 5
7.0
```

| JavaScript | Python |
|---|---|
| `import * as tax from "./tax.js"` | `import tax` |
| `import { addTax } from "./tax.js"` | `from tax import add_tax` |

Write no `.py` and no path in the import.

## `if __name__ == "__main__":`
Every module has a variable `__name__`:

| How the file is used | `__name__` is |
|---|---|
| Started directly: `python3 greet.py` | `"__main__"` |
| Imported: `import greet` | `"greet"` |

```python
# file: greet.py
def hello(name):
    return f"Hello, {name}"


print("name is", __name__)

if __name__ == "__main__":
    print(hello("test"))
```

```python
import greet

print(greet.hello("Isha"))
```
```text
name is greet
Hello, Isha
```

The line `hello("test")` did not run, because the file was imported. If you start `python3 greet.py`, you see `name is __main__` and `Hello, test`.

So put the code that **starts** the program under this `if`. The file then works as a program **and** as a module. In Java, `main` has the same job.

## A module runs only once

```python
# file: loud.py
print("loading")
count = 0
```

```python
import loud
import loud

loud.count += 1
from loud import count
print(count)
```
```text
loading
1
```

Python keeps loaded modules in `sys.modules`. The second `import` only finds the ready one. All files share the same module object.

## Where Python looks

> **The order:** built-in modules → the folder of the started file → the standard library → installed packages (`site-packages`).

The folders are in the list `sys.path`. If the name is nowhere:

```python error
import taxes_2030
```
```text
ModuleNotFoundError: No module named 'taxes_2030'
```

Check three things: the spelling, the folder, and whether it is installed in **this** Python (`python3 -m pip install ...`).

## Look inside a module

```python
import tax

print([name for name in dir(tax) if not name.startswith("_")])
print(tax.__name__)
```
```text
['RATE', 'add_tax']
tax
```

`dir(x)` lists the names. `help(tax)` shows the documentation.

## Kinds of modules

| Kind | Example | Install needed? |
|---|---|---|
| Your own | `tax.py` | No |
| Standard library | `math`, `json`, `random`, `datetime` | No |
| Third-party | `requests`, `pymongo` | Yes, with `pip` |

```python
import json
from datetime import date

print(json.dumps({"item": "tea", "price": 10}))
print(date(2026, 3, 1).strftime("%d %B %Y"))
```
```text
{"item": "tea", "price": 10}
01 March 2026
```

## Common mistakes
- **Your file has the name of a standard module.** If your file is `random.py`, then `import random` finds your file: `AttributeError: module 'random' has no attribute 'randint' (consider renaming ...)`. Rename your file.
- **Two files import each other** (circular import): `ImportError: cannot import name 'x' from 'a'`. Move the shared code to a third file.
- **A name that is not in the module:**

```python error
from tax import remove_tax
```
```text
ImportError: cannot import name 'remove_tax' from 'tax'
```

- **A hyphen in the file name.** `my-tools.py` cannot be imported with `import`. Use `my_tools.py`.
- **Code at the top level that asks for input or does work.** It runs at import. Put it under the `__name__` check.

## Quick practice
1. What is `__name__` in a file that you start directly?
2. After `import math as m`, does `math.pi` work?
3. A module prints a line at its top level. Three files import it. How many times is the line printed in one run?

<details><summary>Answers</summary>

1. `"__main__"`
2. No. Only the name `m` exists.
3. Once.

</details>

**One line to remember:** a module is a file, and it runs once at the first import. For a folder of modules, see [Packages](01-packages.md).

---
← [Packages](01-packages.md) | [Section overview](README.md) · [Quick view](notes.md) | [DSA Libraries](03-dsa-libraries.md) →
