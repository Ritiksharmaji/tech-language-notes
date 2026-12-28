# Lists
**Source:** https://www.geeksforgeeks.org/python/python-lists/

> Notes are in my own words, with my own examples.

A **list** keeps many values in order, and you can change it at any time.

> **The rule:** a list is ordered, changeable, and allows repeated values of any type.

It is very close to a JavaScript array, or to Java's `ArrayList`.

```python
cart = ["rice", "dal", "ghee"]
cart.append("tea")
cart[1] = "sugar"

print(cart)
print(cart[0], cart[-1])
print(len(cart), "tea" in cart)

for number, item in enumerate(cart, start=1):
    print(number, item)
```
```text
['rice', 'sugar', 'ghee', 'tea']
rice tea
4 True
1 rice
2 sugar
3 ghee
4 tea
```

`enumerate` gives the position and the value together.

## Add and remove

| Need | Code | Note |
|---|---|---|
| Add one at the end | `a.append(x)` | Fast |
| Add many | `a.extend(other)` or `a += other` | One by one at the end |
| Add at a position | `a.insert(0, x)` | Slow at the start: all others move |
| Remove the last | `a.pop()` | Gives the value back |
| Remove at a position | `a.pop(2)` or `del a[2]` | `pop` gives it back, `del` does not |
| Remove by value | `a.remove(x)` | Only the first match |
| Empty it | `a.clear()` | |

```python
a = [1, 2]
a.append([3, 4])
print(a)

b = [1, 2]
b.extend([3, 4])
print(b)
```
```text
[1, 2, [3, 4]]
[1, 2, 3, 4]
```

`append` adds **one** thing. `extend` adds **each** thing.

## Slicing
`a[start:stop:step]`, and `stop` is not included. A slice is always a **new list**.

```python
marks = [55, 60, 72, 81, 90]
print(marks[1:3])
print(marks[-2:])
print(marks[::-1])

marks[1:3] = [100]
print(marks)
```
```text
[60, 72]
[81, 90]
[90, 81, 72, 60, 55]
[55, 100, 81, 90]
```

The last part shows that a slice on the left side replaces that part of the list. The size may change.

## Sorting

| | `a.sort()` | `sorted(a)` |
|---|---|---|
| Changes `a`? | **Yes** | No |
| Gives back | `None` | A new list |
| Works on | Lists only | Anything you can loop over |

`key` is a function. Python calls it for each item and sorts by the answers.

```python
people = [("Meera", 31), ("Kabir", 25), ("Isha", 31)]

print(sorted(people, key=lambda p: p[1]))
print(sorted(people, key=lambda p: p[1], reverse=True))
print(sorted(people, key=lambda p: (-p[1], p[0])))
print(sorted(["bus", "Car", "auto"], key=str.lower))
print(sorted([10, 9, 2]))
```
```text
[('Kabir', 25), ('Meera', 31), ('Isha', 31)]
[('Meera', 31), ('Isha', 31), ('Kabir', 25)]
[('Isha', 31), ('Meera', 31), ('Kabir', 25)]
['auto', 'bus', 'Car']
[2, 9, 10]
```

- Items with an equal key keep their old order. This is called a **stable** sort.
- A tuple as the key means: first by this, then by that. `-p[1]` turns a number around, so big comes first.
- Numbers sort as numbers. JavaScript's `[10, 9, 2].sort()` gives `[10, 2, 9]`, because it compares text.

## Copy: name, shallow, deep
`b = a` does **not** copy. Both names point to the same list.

| Code | Outer list | Inner lists |
|---|---|---|
| `b = a` | Same | Same |
| `b = a.copy()`, `a[:]`, `list(a)` (**shallow**) | New | **Same** |
| `b = copy.deepcopy(a)` (**deep**) | New | New |

```python
import copy

original = [[1, 2], [3, 4]]
same = original
shallow = original.copy()
deep = copy.deepcopy(original)

original.append([5, 6])
original[0][0] = 99

print("same   ", same)
print("shallow", shallow)
print("deep   ", deep)
```
```text
same    [[99, 2], [3, 4], [5, 6]]
shallow [[99, 2], [3, 4]]
deep    [[1, 2], [3, 4]]
```

- `shallow` did not get `[5, 6]`, because its outer list is its own.
- `shallow` did get `99`, because the inner list is shared.
- If the items are only numbers or strings, a shallow copy is enough.

## What is fast, what is slow
A list is one long row of places in memory. `n` is the number of items.

| Action | Speed | Why |
|---|---|---|
| `a[i]` | Fast | Python can go straight to the place |
| `a.append(x)`, `a.pop()` | Fast | Only the end changes |
| `len(a)` | Fast | The size is stored |
| `a.insert(0, x)`, `a.pop(0)` | Slow for a big `n` | Every other item moves one place |
| `x in a`, `a.index(x)`, `a.remove(x)` | Slow for a big `n` | Looks at items one by one |
| `a[:]` | Slow for a big `n` | Copies each item |
| `a.sort()` | Slower than one pass over the list | Must compare many items |

Many "is it in there?" checks: use a [set](05-sets.md). Adding and removing at the start: use a [deque](10-deque.md).

## Common mistakes
- **`a = a.sort()`**. `sort` gives back `None`, so your list is lost. Write `a.sort()` alone.
- **`[[0] * 3] * 2`** makes the same inner list twice:

```python
grid = [[0] * 3] * 2
grid[0][0] = 7
print(grid)

grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 7
print(grid)
```
```text
[[7, 0, 0], [7, 0, 0]]
[[7, 0, 0], [0, 0, 0]]
```

- Removing items while you loop over the same list. Some items are skipped. Make a new list with a [list comprehension](07-list-comprehension.md).
- Mixed types in a sort: `TypeError: '<' not supported between instances of 'str' and 'int'`.
- Position too big: `IndexError: list index out of range`. JavaScript gives `undefined`; Python stops.

## Quick practice
1. `a = [1, 2, 3]`, `b = a`, `b.append(4)`. What is `a`?
2. How do you sort words by length, longest first?
3. Which is faster on a big list: `a.pop()` or `a.pop(0)`? Why?

<details><summary>Answers</summary>

1. `[1, 2, 3, 4]`. Both names point to one list.
2. `sorted(words, key=len, reverse=True)`.
3. `a.pop()`. Nothing has to move.

</details>

**One line to remember:** a list is a changeable row of values, and `b = a` is a second name, not a copy.

---
← [Strings](01-strings.md) | [Section overview](README.md) · [Quick view](notes.md) | [Tuples](03-tuples.md) →
