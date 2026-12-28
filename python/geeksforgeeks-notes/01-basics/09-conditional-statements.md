# Conditional Statements
**Source:** https://www.geeksforgeeks.org/python/conditional-statements-in-python/

> Notes are in my own words, with my own examples.

A **conditional statement** runs some lines only when a condition is true.

> **The rule:** Python checks from top to bottom and runs only the **first** block that is true.

```python
marks = 72

if marks >= 90:
    print("Excellent")
elif marks >= 60:
    print("Good")
elif marks >= 35:
    print("Passed")
else:
    print("Failed")
```
```text
Good
```

72 is also more than 35, but "Passed" is not printed. Python stopped at the first match.

## The forms

| Form | Use it for |
|---|---|
| `if` | Do something, or do nothing |
| `if` / `else` | Two ways |
| `if` / `elif` / `else` | Three or more ways |
| `a if test else b` | Choose one of two **values** |
| `match` / `case` | Compare one value with several shapes |

Compared with JavaScript: no `( )` around the condition, `:` in place of `{`, and `elif` in place of `else if`.

## One-line choice
JavaScript writes `test ? a : b`. Python puts the test in the **middle**.

```python
age = 16
ticket = 50 if age < 18 else 100
print(ticket)
```
```text
50
```

Use it for short values only. For long logic, a normal `if` is easier to read.

## What counts as false?
You may put any value after `if`. These count as **false**:

| Value | Example |
|---|---|
| `False`, `None` | |
| Zero | `0`, `0.0` |
| Empty text | `""` |
| Empty collection | `[]`, `()`, `{}`, `set()` |

Everything else in daily use is true. **JavaScript is different:** there `[]` and `{}` are true.

```python
cart = []

if not cart:
    print("Your cart is empty")
if "0":
    print("The text '0' is true")
```
```text
Your cart is empty
The text '0' is true
```

Take care when `0` is a real value. `if price:` is false for a free item. Write `if price is not None:`.

## Nested if, and how to avoid it
An `if` inside an `if` works, but it gets hard to read. Two simple ways out:

**Join the tests with `and`:**

```python
age = 20
has_id = True

if age >= 18 and has_id:
    print("You can enter")
```
```text
You can enter
```

**Leave the function early:**

```python
def ship(order):
    if not order["paid"]:
        return "Waiting for payment"
    if not order["items"]:
        return "Nothing to ship"
    return f"Shipping {len(order['items'])} items"

print(ship({"paid": False, "items": ["pen"]}))
print(ship({"paid": True, "items": ["pen", "book"]}))
```
```text
Waiting for payment
Shipping 2 items
```

## match: compare with shapes
`match` came in Python 3.10. It looks like `switch`, but it can do more.

```python
def describe(status):
    match status:
        case 200:
            return "OK"
        case 301 | 302:
            return "Moved"
        case 404:
            return "Not found"
        case _:
            return "Something else"

for code in (200, 302, 500):
    print(code, describe(code))
```
```text
200 OK
302 Moved
500 Something else
```

| | `switch` in JavaScript | `match` in Python |
|---|---|---|
| Falls into the next case | Yes, without `break` | **No** |
| Several values in one case | Two `case` lines | `case 301 \| 302:` |
| Default | `default:` | `case _:` |
| Looks inside lists and dicts | No | **Yes** |

### Looking inside the value
A `case` can describe the shape and give names to the parts.

```python
def run(command):
    match command.split():
        case ["add", item]:
            return f"Added {item}"
        case ["move", item, place]:
            return f"Moved {item} to {place}"
        case ["add", *items] if items:
            return f"Added {len(items)} items"
        case _:
            return "I don't understand"

print(run("add tea"))
print(run("move tea shelf"))
print(run("add tea milk sugar"))
print(run("add"))
```
```text
Added tea
Moved tea to shelf
Added 3 items
I don't understand
```

- `["add", item]` means: exactly 2 parts, the first is `"add"`, and the second gets the name `item`.
- `*items` takes all the rest.
- `if items` after the shape is an extra test, called a **guard**.

It works for dicts too. Extra keys are allowed.

```python
event = {"type": "click", "x": 10, "y": 20, "button": "left"}

match event:
    case {"type": "click", "x": x, "y": y}:
        print("Clicked at", x, y)
    case {"type": "key"}:
        print("Key pressed")
```
```text
Clicked at 10 20
```

## if or match?

| Situation | Use |
|---|---|
| Ranges: `marks >= 60` | `if` |
| Different variables in each test | `if` |
| One value, many fixed choices | `match` |
| JSON or commands with different shapes | `match` |
| Only "key gives value" | A dict: `prices.get("tea", 0)` |

## Common mistakes
- **No `:`** at the end: `SyntaxError: expected ':'`.
- **Nothing inside the block**: `IndentationError: expected an indented block after 'if' statement on line 1`. Use `pass` for now.
- **Wrong order of `elif`.** With `marks >= 35` first, 95 gives "Passed".
- **`if color == "red" or "blue":`** is always true. Write `if color in ("red", "blue"):`.
- **A plain name in `case`.** `case limit:` does not compare with your variable `limit`. It accepts anything and **overwrites** `limit`. If more cases follow: `SyntaxError: name capture 'limit' makes remaining patterns unreachable`. Use a value, or a name with a dot like `Color.RED`.

## Quick practice
1. What does `"yes" if [] else "no"` give?
2. Does `match` need `break`?
3. Write one line that sets `size` to `"big"` if `n > 10`, else `"small"`.

<details><summary>Answers</summary>

1. `"no"`. An empty list counts as false.
2. No. Only one case runs.
3. `size = "big" if n > 10 else "small"`

</details>

**One line to remember:** the first true block wins, empty means false, and `match` compares shapes.

---
← [Data Types](08-data-types.md) | [Section overview](README.md) · [Quick view](notes.md) | [Loops](10-loops.md) →
