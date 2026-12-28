# Strings
**Source:** https://www.geeksforgeeks.org/python/python-string/

> Notes are in my own words, with my own examples.

A **string** (`str`) is text: a row of characters in quotes.

> **The rule:** a string never changes. Every string method gives you a **new** string, so save the result.

```python
city = "jaipur"
nice = city.capitalize()

print(city)
print(nice)
print(len(nice))
print(f"{nice} has {len(nice)} letters")
```
```text
jaipur
Jaipur
6
Jaipur has 6 letters
```

`len(x)` is a function, not a property. In JavaScript you write `city.length`.

## Ways to write a string

| Form | Use it for | Example |
|---|---|---|
| `'...'` or `"..."` | Normal text. Both are the same | `"it's ok"` |
| `"""..."""` | Text on many lines | A letter, a docstring |
| `f"..."` | Values inside text | `f"Hi {name}"` |
| `r"..."` | Backslash stays a backslash | `r"C:\new"` |

There is no separate type for one character. `"a"` is a string of length 1. In Java `'a'` is a `char`; in Python it is a `str`.

```python
print(r"C:\new")
print("""Dear Meera,
Your order is ready.""")
```
```text
C:\new
Dear Meera,
Your order is ready.
```

## Index and slice
An **index** is a position. It starts at 0. A negative index counts from the end. A **slice** is a part: `s[start:stop:step]`, and `stop` is **not** included.

```
 P   Y   T   H   O   N
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

```python
word = "PYTHON"
print(word[0], word[-1])
print(word[1:4])
print(word[:2], word[2:])
print(word[::2])
print(word[::-1])
print(word[2:100])
```
```text
P N
YTH
PY THON
PTO
NOHTYP
THON
```

| Slice | Meaning |
|---|---|
| `word[1:4]` | Positions 1, 2, 3 |
| `word[:2]` | From the start |
| `word[2:]` | To the end |
| `word[::2]` | Every second character |
| `word[::-1]` | Backwards |

A slice that is too long is fine. A single index that is too big is an error.

## f-strings: values inside text
After `:` you can say how the value should look.

```python
item = "Tea"
price = 1234.5
share = 0.256

print(f"{item:<8}|{item:>8}|{item:^8}|")
print(f"{price:.2f}")
print(f"{price:,.2f}")
print(f"{share:.1%}")
print(f"{7:03d}")
print(f"{price=}")
```
```text
Tea     |     Tea|  Tea   |
1234.50
1,234.50
25.6%
007
price=1234.5
```

You may also meet the older ways: `"Hi {}".format(name)` and `"Hi %s" % name`.

## Useful methods

| Need | Method | Example | Result |
|---|---|---|---|
| Change case | `upper()`, `lower()`, `title()` | `"new delhi".title()` | `"New Delhi"` |
| Remove outer spaces | `strip()` | `"  hi ".strip()` | `"hi"` |
| Replace | `replace(old, new)` | `"a-b-c".replace("-", "/")` | `"a/b/c"` |
| Find, or -1 | `find(x)` | `"mango".find("z")` | `-1` |
| Count | `count(x)` | `"banana".count("a")` | `3` |
| Start or end | `startswith`, `endswith` | `"a.py".endswith(".py")` | `True` |
| Cut a start or end | `removeprefix`, `removesuffix` | `"a.py".removesuffix(".py")` | `"a"` |
| Only digits? | `isdecimal()` | `"42".isdecimal()` | `True` |

To ask "is it inside?", use `in`: `"an" in "mango"` is `True`.

## Split and join
`split` cuts text into a list. `join` makes one string from a list. `join` belongs to the **separator**, not to the list.

```python
line = "rice,dal,ghee"
items = line.split(",")
print(items)
print(" + ".join(items))
print("  many   spaces here ".split())
```
```text
['rice', 'dal', 'ghee']
rice + dal + ghee
['many', 'spaces', 'here']
```

| | JavaScript | Python |
|---|---|---|
| Split | `line.split(",")` | `line.split(",")` |
| Join | `items.join(" + ")` | `" + ".join(items)` |

`split()` with nothing inside cuts at any spaces and drops empty parts.

## Building long text
Because a string never changes, `text += part` in a loop may copy the text again and again. For many parts, collect them in a list and join once.

```python
rows = []
for n in range(1, 4):
    rows.append(f"row {n}")
print("\n".join(rows))
```
```text
row 1
row 2
row 3
```

## Common mistakes
- **Trying to change one character.** Build a new string instead: `"c" + word[1:]`.

```python error
word = "bat"
word[0] = "c"
```
```text
TypeError: 'str' object does not support item assignment
```

- Forgetting to save the result: `name.strip()` alone changes nothing. Write `name = name.strip()`.
- Adding text and a number: `"Age: " + 20` gives `TypeError: can only concatenate str (not "int") to str`. Use an f-string. Python does not convert for you as JavaScript does.
- Joining numbers: `",".join([1, 2])` gives `TypeError: sequence item 0: expected str instance, int found`.
- `strip("abc")` removes any of the **characters** a, b, c from both ends, not the word "abc". For a word use `removeprefix`.

## Quick practice
1. What is `"NOTEBOOK"[4:]`?
2. How do you reverse a string?
3. `name = "ravi"`, then `name.upper()`. What is `name` now?

<details><summary>Answers</summary>

1. `"BOOK"`.
2. `text[::-1]`.
3. Still `"ravi"`. The new string was not saved.

</details>

**One line to remember:** strings never change; every method returns a new one.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Lists](02-lists.md) →
