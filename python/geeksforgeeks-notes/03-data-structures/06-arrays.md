# Arrays
**Source:** https://www.geeksforgeeks.org/python/python-arrays/

> Notes are in my own words, with my own examples.

In Python, an **array** is a special list from the `array` module that holds only **one type** of simple value, mostly numbers.

> **The rule:** use a normal list by default. Use `array` when you have very many numbers of one type and want to save memory.

```python
from array import array

temps = array("i", [31, 29, 35])
temps.append(33)
temps[0] = 30

print(temps)
print(temps[-1], len(temps), max(temps))
print(temps.tolist())
```
```text
array('i', [30, 29, 35, 33])
33 4 35
[30, 29, 35, 33]
```

`"i"` is the **type code**: one letter that says what kind of value is stored.

## "Array" can mean three things

| Word | What it is | When |
|---|---|---|
| JavaScript array | Python's **list** | Almost always |
| `array.array` | A tight row of one number type. Comes with Python | Many numbers, raw bytes |
| NumPy array | A separate package. Adds math on the whole array and tables with rows and columns | Data science |

NumPy in one line: `a * 2` doubles every number in a NumPy array, but repeats a list or an `array.array`.

## Type codes

| Code | Holds | Bytes for each |
|---|---|---|
| `"b"` / `"B"` | Small whole number, -128 to 127 / 0 to 255 | 1 |
| `"i"` / `"I"` | Whole number, with minus / without minus | 4 |
| `"q"` / `"Q"` | Big whole number, with minus / without minus | 8 |
| `"f"` | Decimal number, less exact | 4 |
| `"d"` | Decimal number, like Python's `float` | 8 |
| `"w"` | One character of text (since Python 3.13) | 4 |

The size of `"i"` can differ on rare systems. Check it with `itemsize`. The older text code `"u"` is deprecated and will be removed in Python 3.16.

## Array or list?

| | `array.array` | `list` |
|---|---|---|
| Types inside | One simple type | Anything, mixed |
| Import needed | Yes | No |
| Memory | Small: the numbers themselves | Bigger: an address for each number, plus the number objects |
| `append`, `pop`, `insert`, slice, loop | Yes | Yes |
| `sort()` | **No**. Use `sorted(a)` | Yes |
| Checks the type | Yes | No |

How much memory? Here are 1000 whole numbers:

```python
import sys
from array import array

numbers = list(range(1000))
tight = array("i", numbers)

print(tight.itemsize * len(tight))
print(sys.getsizeof(numbers) > 1.5 * sys.getsizeof(tight))
```
```text
4000
True
```

The array needs 4 bytes for each number. The list needs 8 bytes for each address, and the number objects usually take more on top.

Smaller does not mean faster. When you read `tight[5]`, Python must make a number object from the stored bytes. So a plain Python loop over an array is usually not faster than over a list.

## Same actions as a list
```python
from array import array

a = array("i", [5, 8, 5, 2])
a.insert(1, 7)
a.remove(5)
a.extend([1, 1])
print(a)
print(a[1:3])
print(a.index(8), a.count(1))
print(sorted(a))
print(array("i", sorted(a)))
```
```text
array('i', [7, 8, 5, 2, 1, 1])
array('i', [8, 5])
1 2
[1, 1, 2, 5, 7, 8]
array('i', [1, 1, 2, 5, 7, 8])
```

- `remove` takes away only the first match.
- A slice is a new array with the same type code.

## The type is checked
```python error
from array import array

marks = array("i", [70, 80])
marks.append(72.5)
```
```text
TypeError: 'float' object cannot be interpreted as an integer
```

The number must also fit:

```python error
from array import array

small = array("b", [100])
small.append(200)
```
```text
OverflowError: signed char is greater than maximum
```

## Bytes and files
An array is easy to save as raw **bytes** (numbers from 0 to 255, the form in which files store data).

```python
from array import array

prices = array("d", [9.5, 12.25])
raw = prices.tobytes()
print(len(raw))

again = array("d")
again.frombytes(raw)
print(again == prices)
```
```text
16
True
```

The reader must use the same type code and the same kind of system.

## When to use it
- Millions of numbers, and memory is a problem.
- Reading or writing binary data, such as sound samples.
- For math on many numbers, take NumPy instead. For everything else, take a [list](02-lists.md).

## Common mistakes
- `import array` and then `array("i", ...)`: `TypeError: 'module' object is not callable. Did you mean: 'array.array(...)'?`. Write `from array import array`.
- `a + [3]`: `TypeError: can only append array (not "list") to array`. Use `a.extend([3])`.
- Expecting `a * 2` to double the numbers. It repeats the array.
- Using `array` only because other languages have arrays. In Python the everyday choice is a list.

## Quick practice
1. Can `array("i", [1, "two"])` work?
2. Which code would you use for decimal prices?
3. You have 20 names. List or array?

<details><summary>Answers</summary>

1. No. Every value must be a whole number.
2. `"d"`.
3. A list. An `array` cannot hold strings of any length.

</details>

**One line to remember:** Python's everyday array is the list; `array.array` is the memory saver for one number type.

---
← [Sets](05-sets.md) | [Section overview](README.md) · [Quick view](notes.md) | [List Comprehension](07-list-comprehension.md) →
