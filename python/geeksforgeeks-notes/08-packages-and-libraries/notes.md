# Packages and Libraries — quick view
> Source topics: GeeksforGeeks Python tutorial, packages section. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Packages](01-packages.md) | A folder of modules with `__init__.py` |
| 02 | [Modules](02-modules.md) | One `.py` file that others can import |
| 03 | [DSA Libraries](03-dsa-libraries.md) | Heap, queue, binary search and more, ready to use |
| 04 | [GUI Libraries](04-gui-libraries.md) | Windows and buttons: Tkinter, Qt, Kivy, wxPython |

## Import forms

| Code | Then you write |
|---|---|
| `import shop.price` | `shop.price.add_tax(5)` |
| `from shop import price` | `price.add_tax(5)` |
| `from shop.price import add_tax` | `add_tax(5)` |
| `from .price import add_tax` | Same package, only **inside** a package |
| `from ..price import add_tax` | One package up |

## A small package

```python
# file: tools/__init__.py
from .text import shout
```

```python
# file: tools/text.py
def shout(words):
    return words.upper() + "!"


if __name__ == "__main__":
    print(shout("only when started directly"))
```

```python
from tools import shout

print(shout("well done"))
```
```text
WELL DONE!
```

## Special names

| Name | Meaning |
|---|---|
| `__init__.py` | Runs at the first import of the package |
| `__main__.py` | Runs with `python3 -m package` |
| `__name__` | `"__main__"` if started directly, else the module name |
| `sys.path` | The folders where Python looks |

## pip and venv

| Command | Does |
|---|---|
| `python3 -m venv .venv` | Makes a private environment |
| `source .venv/bin/activate` | Turns it on |
| `python3 -m pip install NAME` | Installs a package |
| `python3 -m pip install -r requirements.txt` | Installs a list |

## Standard library for DSA

| Need | Use |
|---|---|
| Queue | `collections.deque` |
| Count | `collections.Counter` |
| Group | `collections.defaultdict` |
| Smallest first | `heapq` |
| Search in a sorted list | `bisect` |
| Pairs, running totals | `itertools` |
| Remember results | `functools.cache` |
| gcd, factorial | `math` |

```python
from bisect import bisect_left
from itertools import accumulate, combinations

print(bisect_left([10, 20, 30], 20))
print(list(accumulate([1, 2, 3])), len(list(combinations("abcd", 2))))
```
```text
1
[1, 3, 6] 6
```

## GUI in four steps
1. `window = tk.Tk()`
2. Make widgets: `ttk.Button(window, text="Save", command=save)`
3. Place them: `button.grid(row=0, column=0)`
4. `window.mainloop()`

Tkinter for learning, PySide or PyQt for big programs, Kivy for touch, wxPython for a native look.

## Mistakes to avoid
- A file named `random.py` or `math.py`.
- `python3 shop/bill.py` when the file has relative imports. Use `python3 -m shop.bill`.
- `from x import *`.
- Two modules that import each other.
- `bisect` on an unsorted list, `groupby` without sorting.
- `command=save()` with brackets.
- `time.sleep` in a GUI. Use `after`.

## Practice
1. Module or package: `utils/`?
2. What is `__name__` in an imported file `tax.py`?
3. When does the code in `__init__.py` run?
4. What does `..` mean in `from ..price import x`?
5. How do you start a module inside a package?
6. `import tax` is written in three files. How often does `tax.py` run?
7. Which module gives a fast queue?
8. What must be true for a list before you use `bisect`?
9. What does `@cache` do?
10. What does `mainloop()` do?

<details><summary>Answers</summary>

1. A package. It is a folder.
2. `"tax"`.
3. At the first import of the package.
4. One package up.
5. `python3 -m package.module`
6. Once in one run of the program.
7. `collections`, with `deque`.
8. It must be sorted.
9. It remembers the result for each argument.
10. It shows the window and waits for events.

</details>
