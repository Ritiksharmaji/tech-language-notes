# pass Statement
**Source:** https://www.geeksforgeeks.org/python/python-pass-statement/

> Notes are in my own words, with my own examples.

`pass` means **"do nothing"**.

> **The rule:** Python needs at least one line in every block. When you have nothing to write yet, write `pass`.

```python
def send_email():
    pass


send_email()
print("The program still runs")
```
```text
The program still runs
```

## Why Python needs it
JavaScript and Java use `{ }`, so an empty block is easy: `function sendEmail() {}`. Python uses **indentation**, so an empty block would be invisible. `pass` fills the space.

Without it:

```python error
def send_email():

print("Hello")
```
```text
IndentationError: expected an indented block after function definition on line 1
```

A comment is not enough. Python skips comments, so the block is still empty.

| Body of the function | Allowed? | Why |
|---|---|---|
| `pass` | Yes | It is a statement |
| Only `# todo` | **No** | A comment is not a statement |
| Only a docstring `"""Send."""` | Yes | A text value counts as a statement |
| `...` | Yes | A value named Ellipsis. It also does nothing |

## Where you can use it

| Place | Meaning |
|---|---|
| Function | "I will write this later" |
| Class | "Nothing to add" |
| `if` / `else` | "In this case, do nothing" |
| Loop | "Nothing to do for each item" |
| `except` | "Ignore this error" |

**In a class.** Common for your own error types:

```python
class PaymentError(Exception):
    pass


try:
    raise PaymentError("Card was refused")
except PaymentError as error:
    print(error)
```
```text
Card was refused
```

**In an `if`:**

```python
for age in [15, 20]:
    if age < 18:
        pass  # rule for children is not decided yet
    else:
        print(age, "can vote")
```
```text
20 can vote
```

If the empty case will stay empty, turn the condition around: `if age >= 18:`.

**In `except`.** Name the exact error, so that other errors are still seen:

```python
total = 0
for text in ["10", "abc", "5"]:
    try:
        total += int(text)
    except ValueError:
        pass
print(total)
```
```text
15
```

## `pass`, `continue`, `break`, `return`
These are often mixed up. Only `pass` does nothing.

| Word | What happens next |
|---|---|
| `pass` | The next line runs |
| `continue` | Jump to the next round of the loop |
| `break` | Leave the loop |
| `return` | Leave the function |

```python
for n in [1, 2]:
    pass
    print("after pass", n)

for n in [1, 2]:
    continue
    print("after continue", n)
```
```text
after pass 1
after pass 2
```

The second `print` never runs.

## `pass` or `raise NotImplementedError`?
An unfinished function with `pass` returns `None` quietly. You may forget it. If a call would be a bug, stop loudly:

```python error
def refund(order_id):
    raise NotImplementedError("refund is not written yet")


refund(7)
```
```text
NotImplementedError: refund is not written yet
```

## Common mistakes
- Writing only a comment in a block. You get an `IndentationError`.
- Using `pass` to skip a loop item. That is `continue`.
- `except: pass`. It hides **every** error, even a wrong variable name.
- Leaving `pass` after the real code is written. It is harmless, but useless.

## Quick practice
1. What does a function with only `pass` return?
2. Does the line after `pass` run?
3. Which word do you use to skip one item in a loop?

<details><summary>Answers</summary>

1. `None`.
2. Yes.
3. `continue`.

</details>

**One line to remember:** `pass` fills an empty block and does nothing.

---
← [Functions](01-functions.md) | [Section overview](README.md) · [Quick view](notes.md) | [Global and Local Variables](03-global-and-local-variables.md) →
