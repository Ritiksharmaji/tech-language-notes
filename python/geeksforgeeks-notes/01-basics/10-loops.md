# Loops
**Source:** https://www.geeksforgeeks.org/python/loops-in-python/

> Notes are in my own words, with my own examples.

A **loop** runs the same lines again and again. Python has two loops: `for` and `while`.

> **The rule:** `for` takes the items of something one by one. `while` repeats as long as a condition is true.

```python
for fruit in ["mango", "banana"]:
    print(fruit)

seconds = 3
while seconds > 0:
    print(seconds)
    seconds -= 1
print("Go!")
```
```text
mango
banana
3
2
1
Go!
```

| You want | Use |
|---|---|
| Every item of a list, text, dict or file | `for` |
| Repeat a known number of times | `for` with `range` |
| Repeat until something happens | `while` |

Python has no `for (let i = 0; ...)` and no `do ... while`.

## What you can loop over
Anything you can take items from is called an **iterable**.

| Value | You get |
|---|---|
| List, tuple | Each item |
| Text | Each character |
| Dict | Each **key** |
| Dict with `.items()` | Key and value |
| Set | Each item, order not promised |
| File | Each line |

```python
stock = {"tea": 5, "milk": 2}

for name, count in stock.items():
    print(name, count)
```
```text
tea 5
milk 2
```

`for x in list` is like `for (const x of list)` in JavaScript, **not** like `for ... in`.

## range: numbers in order

| Write | Numbers |
|---|---|
| `range(4)` | 0, 1, 2, 3 |
| `range(2, 5)` | 2, 3, 4 |
| `range(0, 10, 3)` | 0, 3, 6, 9 |
| `range(3, 0, -1)` | 3, 2, 1 |

The end number is **never** included.

```python
for row in range(1, 4):
    print("*" * row)
```
```text
*
**
***
```

## enumerate: item and position
When you need the number **and** the item, do not count by yourself.

```python
players = ["Asha", "Ravi", "Meera"]

for position, player in enumerate(players, start=1):
    print(position, player)
```
```text
1 Asha
2 Ravi
3 Meera
```

Without `start=1` it begins at 0. Beginners often write `for i in range(len(players))`. It works, but `enumerate` is easier to read.

## zip: two lists together

```python
names = ["Asha", "Ravi", "Meera"]
marks = [81, 74]

for name, mark in zip(names, marks):
    print(name, mark)
```
```text
Asha 81
Ravi 74
```

Meera is missing! `zip` stops at the **shortest** list and says nothing. If the lengths must be equal, ask for a check:

```python error
names = ["Asha", "Ravi", "Meera"]
marks = [81, 74]

for name, mark in zip(names, marks, strict=True):
    print(name, mark)
```
```text
Asha 81
Ravi 74
ValueError: zip() argument 2 is shorter than argument 1
```

## break and continue

| Word | Meaning |
|---|---|
| `break` | Leave the loop now |
| `continue` | Skip the rest of this round, go to the next |

```python
for number in range(1, 10):
    if number % 2 == 0:
        continue
    if number > 7:
        break
    print(number, end=" ")
print()
```
```text
1 3 5 7 
```

In nested loops, `break` leaves only the **inner** loop. Python has no labels like Java. Put the loops in a function and use `return`.

## else on a loop
JavaScript and Java do not have this. The `else` block runs when the loop ended **without** `break`.

| The loop | Does `else` run? |
|---|---|
| Went through all items | Yes |
| Had no items | Yes |
| Was left with `break` | **No** |

Read it as "**no break**". It is good for searching:

```python
def find(name, people):
    for person in people:
        if person == name:
            print("Found", name)
            break
    else:
        print(name, "is not here")

find("Ravi", ["Asha", "Ravi"])
find("John", ["Asha", "Ravi"])
```
```text
Found Ravi
John is not here
```

Without `else` you would need an extra variable like `found = False`. `while` can have `else` too.

## while True
Python has no `do ... while`. When the work must happen at least once, use `while True` with a `break`:

```python stdin:hello|stop
while True:
    text = input("Say something (stop to end): ")
    if text == "stop":
        break
    print("You said", text)
```
```text
Say something (stop to end): hello
You said hello
Say something (stop to end): stop
```

## Building a list
A short loop that fills a list can be one line, a **list comprehension**:

```python
prices = [10, 25, 40]
doubled = [price * 2 for price in prices if price > 10]
print(doubled)
```
```text
[50, 80]
```

More in [List Comprehension](../03-data-structures/07-list-comprehension.md).

## Common mistakes
- **Looping over a number**: `for i in 5` gives `TypeError: 'int' object is not iterable`. Write `range(5)`.
- **Never changing the condition** of a `while`. It runs forever. Stop it with Ctrl+C, which shows `KeyboardInterrupt`.
- **Adding or removing dict keys while looping over it**: `RuntimeError: dictionary changed size during iteration`. Loop over `list(stock)`.
- **Removing from a list while looping over it.** There is no error, but items are skipped:

```python
numbers = [1, 2, 2, 3]
for n in numbers:
    if n == 2:
        numbers.remove(n)
print(numbers)
print([n for n in [1, 2, 2, 3] if n != 2])
```
```text
[1, 2, 3]
[1, 3]
```

- **`else` in the wrong place.** Under `for` it means "no break". Under `if` it means "not true". Check the spaces.

## Quick practice
1. Which numbers does `range(1, 6, 2)` give?
2. How do you get index and item together?
3. A `for` loop runs `break`. Does its `else` run?

<details><summary>Answers</summary>

1. 1, 3, 5.
2. `for i, item in enumerate(items):`
3. No.

</details>

**One line to remember:** loop over the items directly, use `enumerate` for positions, `zip` for pairs, and read loop `else` as "no break".

---
← [Conditional Statements](09-conditional-statements.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
