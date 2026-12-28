# Input and Output
**Source:** https://www.geeksforgeeks.org/python/input-and-output-in-python/

> Notes are in my own words, with my own examples.

`print()` shows text on the screen. `input()` waits for the user to type a line and gives it to you.

> **The rule:** `input()` **always** gives text (`str`). Convert it when you need a number.

```python stdin:Asha|20
name = input("Your name: ")
age = int(input("Your age: "))

print(f"{name} will be {age + 1} next year.")
```
```text
Your name: Asha
Your age: 20
Asha will be 21 next year.
```

- `input("Your name: ")` shows the question, then waits for Enter.
- `int(...)` turns `"20"` into `20`.
- `f"..."` is an **f-string**: text with values inside `{ }`.

## Converting the input

| You need | Write | `"12"` becomes |
|---|---|---|
| Text | `input()` | `"12"` |
| Whole number | `int(input())` | `12` |
| Decimal number | `float(input())` | `12.0` |
| Several words | `input().split()` | `["12"]` |

If you forget to convert, `*` repeats the text:

```python stdin:4
count = input("How many? ")
print(count * 3)
print(int(count) * 3)
```
```text
How many? 4
444
12
```

### Several values on one line
`split()` cuts the text at the spaces. `map(int, ...)` runs `int` on each part.

```python stdin:12_30
hours, minutes = map(int, input("Hours and minutes: ").split())
print(hours * 60 + minutes, "minutes")
```
```text
Hours and minutes: 12 30
750 minutes
```

For values with commas, use `split(",")`.

## Options of print()

| Option | Meaning | Default |
|---|---|---|
| `sep` | What goes **between** the values | one space |
| `end` | What goes **after** the last value | new line |
| `file` | Where the text goes | the screen |

```python
print("tea", "coffee", "milk")
print("2026", "12", "28", sep="-")
print("Loading", end="...")
print("done")
print()
print("after an empty line")
```
```text
tea coffee milk
2026-12-28
Loading...done

after an empty line
```

Errors can go to a separate stream with `print("bad file", file=sys.stderr)`. This is like `console.error`.

## f-strings
An f-string is like a template literal in JavaScript.

| JavaScript | Python |
|---|---|
| `` `Hi ${name}` `` | `f"Hi {name}"` |
| `price.toFixed(2)` | `f"{price:.2f}"` |

After a `:` you can say **how** to show the value.

| Format | Meaning | Example | Result |
|---|---|---|---|
| `:.2f` | 2 digits after the point | `f"{3.14159:.2f}"` | `3.14` |
| `:,` | Commas in big numbers | `f"{1234567:,}"` | `1,234,567` |
| `:03d` | Fill with zeros to width 3 | `f"{7:03d}"` | `007` |
| `:.1%` | As a percentage | `f"{0.256:.1%}"` | `25.6%` |
| `:<8` | Left, width 8 | `f"{'tea':<8}"` | `tea` + 5 spaces |
| `:>8` | Right, width 8 | `f"{'tea':>8}"` | 5 spaces + `tea` |
| `=` | Name and value, for finding bugs | `f"{x=}"` | `x=5` |

A small bill uses three of them:

```python
bill = [("Tea", 15), ("Sandwich", 80.5)]

for item, price in bill:
    print(f"{item:<10}{price:>8.2f}")

total = sum(price for _, price in bill)
print(f"{total=}")
```
```text
Tea          15.00
Sandwich     80.50
total=95.5
```

Older code uses `"Hi {}".format(name)` or `"Hi %s" % name`. You will read them, but write f-strings.

## When the user types something wrong
`int("abc")` stops the program with an error. `try` / `except` catches it, and the loop asks again.

```python stdin:abc|25
while True:
    text = input("Age: ")
    try:
        age = int(text)
        break
    except ValueError:
        print("Please type a whole number.")

print("Saved:", age)
```
```text
Age: abc
Please type a whole number.
Age: 25
Saved: 25
```

More in [Exception Handling](../05-exception-handling/01-exception-handling.md).

## When to use input()
Use it for small programs and practice. Real tools usually take values from the command line, a file or a web request. For passwords use `getpass.getpass()`, because it does not show the typed text.

## Common mistakes
- **Doing maths with the raw text**: `input() + 1` gives `TypeError: can only concatenate str (not "int") to str`.
- **`int("3.5")`**: `ValueError: invalid literal for int() with base 10: '3.5'`. Use `float`.
- **Wrong number of values**: `a, b = input().split()` with one word gives `ValueError: not enough values to unpack (expected 2, got 1)`.
- **Forgetting the `f`**: `print("Hi {name}")` prints `{name}` as it is.
- **Using `eval(input())`** to get a number. It runs anything the user types, which is dangerous.

## Quick practice
1. The user types `7`. What does `print(input() * 2)` show?
2. How do you print `a/b/c` from three values?
3. How do you show `2.5` as `2.50`?

<details><summary>Answers</summary>

1. `77`. The input is text.
2. `print("a", "b", "c", sep="/")`
3. `f"{2.5:.2f}"`

</details>

**One line to remember:** input is always text, so convert it first and print it with an f-string.

---
← [Applications, Advantages and Disadvantages](03-applications.md) | [Section overview](README.md) · [Quick view](notes.md) | [Variables](05-variables.md) →
