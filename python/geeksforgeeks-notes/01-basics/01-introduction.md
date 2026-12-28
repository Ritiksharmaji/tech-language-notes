# Introduction to Python
**Source:** https://www.geeksforgeeks.org/python/introduction-to-python/

> Notes are in my own words, with my own examples.

**Python** is a general programming language with short, readable code. You write a text file, and a program called the **interpreter** (`python3`) runs it.

> **The rule:** no `{ }` and no `;`. The **spaces at the start of a line** show which lines belong together.

```python
prices = {"tea": 15, "samosa": 20}
total = 0

for item, price in prices.items():
    print(item, price)
    total += price

if total > 30:
    print("Total:", total)
```
```text
tea 15
samosa 20
Total: 35
```

- The two lines with 4 spaces are **inside** the loop.
- `total` has no `let` or `int` before it. The first `=` creates it.
- There is no `main` function to write. Python runs the file from top to bottom.

## Python next to JavaScript and Java

| | JavaScript | Java | Python |
|---|---|---|---|
| Block of code | `{ }` | `{ }` | `:` and 4 spaces |
| End of a statement | `;` (often optional) | `;` | New line |
| Create a variable | `let x = 5` | `int x = 5;` | `x = 5` |
| Types are checked | While running | Before running | While running |
| `"5" + 1` | `"51"` | `"51"` | **Error** |
| Nothing | `null`, `undefined` | `null` | `None` |
| True / false | `true` / `false` | `true` / `false` | `True` / `False` |
| Print | `console.log(x)` | `System.out.println(x)` | `print(x)` |
| Comment | `// text` | `// text` | `# text` |
| Names | `userName` | `userName` | `user_name` |

## Two words you will hear

| Word | Meaning | Python |
|---|---|---|
| **Dynamic** typing | A name can hold any type, and types are checked while the program runs | Yes, like JavaScript |
| **Strong** typing | The language does not quietly turn text into a number, or a number into text | Yes, unlike JavaScript |

Dynamic: the same name can change its type.

```python
box = 5
print(type(box))
box = "five"
print(type(box))
```
```text
<class 'int'>
<class 'str'>
```

Strong: you must convert by yourself.

```python error
print("5" + 1)
```
```text
TypeError: can only concatenate str (not "int") to str
```

Write `int("5") + 1` for 6, or `"5" + str(1)` for `51`.

## What happens when you run a file

```
shop.py  ──►  bytecode  ──►  Python virtual machine  ──►  output
(your text)   (small steps)   (does the steps)
```

- **Bytecode** is a list of small steps made from your code. Java has the same idea in `.class` files, but there you run `javac` first. Python does this by itself.
- A **syntax error** (code Python cannot read) is found before the first line runs.
- Other errors appear only when Python reaches that line.

The second kind is important. Here the first `print` works, then the program stops:

```python error
print("Start")
print(totl)
```
```text
Start
NameError: name 'totl' is not defined
```

When you import your own file, Python may save its bytecode in a folder named `__pycache__`. You can ignore that folder and keep it out of Git.

## Two ways to run Python

| Way | How | Good for |
|---|---|---|
| A file | `python3 shop.py` | Real programs |
| The **REPL**, a prompt that runs each line you type | `python3`, then type after `>>>` | Trying something small |

In the REPL you see a value without `print`. In a file you do not. This is typed by hand, so the checker did not run it:

```python no-run
>>> 7 * 6
42
>>> exit()
```

## A very short history
- Guido van Rossum made Python. The first public version came in 1991.
- The name comes from the comedy group Monty Python, not from the snake.
- **Python 2** is old and got its last update in 2020. If you see `print "hi"` without brackets, it is Python 2 code.
- These notes use **Python 3.15**. A new version comes every October.

## When to use it
Python is a good choice for scripts, data work, machine learning and web backends. For code that runs in the browser, JavaScript is still the normal choice. More in [Applications, Advantages and Disadvantages](03-applications.md).

## Common mistakes
- **No spaces after `:`**: `IndentationError: expected an indented block after 'if' statement on line 1`.
- **Extra spaces at the start of a line**: `IndentationError: unexpected indent`.
- **Small letters in `true`**: `NameError: name 'true' is not defined. Did you mean: 'True'?`
- **Old print**: `SyntaxError: Missing parentheses in call to 'print'. Did you mean print(...)?`
- Using `//` for a comment. In Python `//` is a division that rounds down. See [Operators](06-operators.md).

## Quick practice
1. How does Python know which lines are inside an `if`?
2. What does `"5" + 1` do in Python, and in JavaScript?
3. Line 10 has a wrong variable name. Do lines 1 to 9 run?

<details><summary>Answers</summary>

1. By the spaces at the start of the lines.
2. Python: `TypeError`. JavaScript: `"51"`.
3. Yes. A wrong name is found only when Python reaches the line. A syntax error would stop everything before line 1.

</details>

**One line to remember:** Python uses spaces in place of braces, and it never mixes text and numbers for you.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Installing Python](02-installation.md) →
