# Packages
**Source:** https://www.geeksforgeeks.org/python/python-packages/

> Notes are in my own words, with my own examples.

A **package** is a **folder of modules**. A module is one `.py` file.

> **The rule:** put modules in a folder with a file `__init__.py`, and import them with dots: `from shop.price import add_tax`.

We build this package:

```
main.py
shop/
├── __init__.py
├── __main__.py
├── price.py
├── bill.py
└── delivery/
    ├── __init__.py
    └── city.py
```

```python
# file: shop/price.py
def add_tax(amount):
    return amount * 105 // 100
```

```python
# file: shop/bill.py
from .price import add_tax


def total(amounts):
    return add_tax(sum(amounts))
```

```python
# file: shop/__init__.py
from .bill import total

SHOP_NAME = "Corner Store"
```

Now `main.py` can use it:

```python
import shop

print(shop.SHOP_NAME)
print(shop.total([100, 300]))
```
```text
Corner Store
420
```

## What does `__init__.py` do?
- It marks the folder as a package.
- It runs once, at the first import of the package.
- Names in it can be used directly: `shop.total`, not only `shop.bill.total`.

It is close to `index.js` in a JavaScript folder. It may also be **empty**, and often is.

**Without it:** Python still accepts the folder as a "namespace package". Write the file anyway. Many tools expect it, and it is clear for the reader.

## A package inside a package
This is a **subpackage**.

```python
# file: shop/delivery/__init__.py
```

```python
# file: shop/delivery/city.py
from ..price import add_tax

FEES = {"Pune": 40, "Delhi": 80}


def fee(city):
    return add_tax(FEES.get(city, 100))
```

```python
from shop.delivery.city import fee

print(fee("Pune"), fee("Goa"))
```
```text
42 105
```

## The import forms

| Code | Then you write |
|---|---|
| `import shop.price` | `shop.price.add_tax(100)` |
| `from shop import price` | `price.add_tax(100)` |
| `from shop.price import add_tax` | `add_tax(100)` |
| `import shop.price as p` | `p.add_tax(100)` |

With `import a.b.c`, the last part must be a module or a package. A function is not allowed there.

## Absolute or relative import?

| | Absolute | Relative |
|---|---|---|
| Example | `from shop.price import add_tax` | `from .price import add_tax` |
| Starts from | The top package | The folder of this file |
| Works in the started file (`main.py`)? | Yes | **No** |
| If you rename the package | You change the imports | Nothing to change |

The dots:

| Dots | Meaning | In JavaScript |
|---|---|---|
| `.price` | Same package | `./price` |
| `..price` | One package up | `../price` |

Both forms are good inside a package. Absolute imports are easier to read.

## Start a package: `__main__.py`
`python3 -m shop` runs the file `shop/__main__.py`.

```python
# file: shop/__main__.py
from . import SHOP_NAME, total

print("Welcome to", SHOP_NAME)
print("Example bill:", total([50, 50]))
```

```bash
python3 -m shop
```
```text
Welcome to Corner Store
Example bill: 105
```

Run it from the folder that **contains** `shop`, not from inside `shop`.

## Packages from other people
**PyPI** is the public store, like npm. **pip** is the install tool. A **virtual environment** is a private folder of packages for one project, like `node_modules`.

```bash
python3 -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
python3 -m pip install requests
python3 -m pip freeze > requirements.txt
python3 -m pip install -r requirements.txt
```

| Line | Does |
|---|---|
| 1 and 2 | Make the environment and turn it on |
| 3 | Install a package |
| 4 | Write the list of installed packages |
| 5 | Install everything from the list, on another computer |

Do not put `.venv` in Git.

## Module, package, library

| Word | Meaning | Example |
|---|---|---|
| Module | One file | `price.py` |
| Package | A folder of modules | `shop/` |
| Library | A loose word: ready code for a topic | `requests`, the standard library |

## Common mistakes
- **Starting a file inside the package directly.** `python3 shop/bill.py` gives `ImportError: attempted relative import with no known parent package`. Use `python3 -m shop.bill`. (Here it also shows a `RuntimeWarning`, because `__init__.py` has already imported `bill`. For a real start file, use `__main__.py`.)
- **Thinking `import shop` loads every module.** It loads only what `__init__.py` imports:

```python error
import shop

shop.delivery
```
```text
AttributeError: module 'shop' has no attribute 'delivery'
```

  Write `import shop.delivery`.
- **Naming your folder like an installed package**, such as `requests/`. Yours is found first.
- **Installing without a virtual environment.** Two projects may need different versions.

## Quick practice
1. What is the difference between a module and a package?
2. In `shop/delivery/city.py`, how do you import from `shop/bill.py` with dots?
3. Which file runs with `python3 -m shop`?

<details><summary>Answers</summary>

1. A module is a file. A package is a folder of modules.
2. `from ..bill import total`
3. `shop/__main__.py`, after `shop/__init__.py`.

</details>

**One line to remember:** a package is a folder with `__init__.py`, and dots in the import follow the folders. For single files, see [Modules](02-modules.md).

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Modules](02-modules.md) →
