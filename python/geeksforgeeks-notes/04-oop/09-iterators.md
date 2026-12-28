# Iterators
**Source:** https://www.geeksforgeeks.org/python/iterators-in-python/

> Notes are in my own words, with my own examples.

An **iterator** is an object that **gives you values one by one**, and remembers where it stopped.

> **The rule:** `iter(x)` gives an iterator, `next(it)` gives the next value, and `StopIteration` means "no more".

```python
colours = ["red", "green"]
it = iter(colours)

print(next(it))
print(next(it))
print(next(it, "no more"))
```
```text
red
green
no more
```

The second value of `next` is what you get at the end. Without it, `next` raises `StopIteration`.

## Iterable or iterator?

| | Iterable | Iterator |
|---|---|---|
| Meaning | You **can** loop over it | It **does** the walking |
| Method | `__iter__` | `__iter__` and `__next__` |
| Examples | list, string, dict, `range` | `iter(list)`, `zip`, `map`, open file, generator |
| `next(x)` works? | No | Yes |
| Loop over it twice? | Yes | **No**, it is empty after one time |

Think of a book and a bookmark. The book is the iterable. The bookmark is the iterator.

```python error
next([1, 2])
```
```text
TypeError: 'list' object is not an iterator
```

## What a `for` loop really does
These two programs do the same work:

```python
for letter in "hi":
    print(letter)
```
```text
h
i
```

```python
it = iter("hi")
while True:
    try:
        letter = next(it)
    except StopIteration:
        break
    print(letter)
```
```text
h
i
```

So `for` works with **every** object that `iter` accepts.

## An iterator is used up

```python
prices = map(int, ["10", "20"])
print(sum(prices))
print(sum(prices))
```
```text
30
0
```

`map` gives an iterator. The first `sum` took all the values. Use `list(...)` if you need them again.

## Write your own iterator
Two methods are needed. `__iter__` returns the iterator, and `__next__` returns one value or raises `StopIteration`.

```python
class Countdown:
    def __init__(self, start):
        self.now = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.now == 0:
            raise StopIteration
        self.now -= 1
        return self.now + 1


for n in Countdown(3):
    print(n)
```
```text
3
2
1
```

In JavaScript, `next()` returns `{ value, done }`. Python returns the value, and an exception means "done".

## The short way: a generator
A **generator** is a function with `yield`. Python makes the iterator for you.

> **The rule:** `return` ends a function. `yield` gives one value and **pauses**.

```python
def countdown(start):
    while start > 0:
        yield start
        start -= 1


print(list(countdown(3)))

it = countdown(2)
print(next(it), next(it))
```
```text
[3, 2, 1]
2 1
```

It is the same idea as `function*` in JavaScript. For most jobs, write a generator and not a class.

You can see the pauses:

```python
def steps():
    print("start")
    yield 1
    print("again")
    yield 2


for value in steps():
    print("got", value)
```
```text
start
got 1
again
got 2
```

### Make your class loopable
Put `yield` in `__iter__`. Every loop then gets a new iterator, so you can loop many times.

```python
class Playlist:
    def __init__(self, songs):
        self.songs = songs

    def __iter__(self):
        for number, song in enumerate(self.songs, start=1):
            yield f"{number}. {song}"


mix = Playlist(["Rain", "Hills"])
print(list(mix))
print(list(mix))
```
```text
['1. Rain', '2. Hills']
['1. Rain', '2. Hills']
```

### Generator expression
Like a [list comprehension](../03-data-structures/07-list-comprehension.md), but with round brackets. It keeps no list in memory.

```python
print(sum(n * n for n in range(1, 4)))
```
```text
14
```

## Why use iterators
- **Memory:** only one value exists at a time. Good for large files.
- **Lazy:** a value is calculated only when it is asked for.
- **No end needed:** the values may go on forever.

```python
from itertools import islice


def even_numbers():
    n = 0
    while True:
        yield n
        n += 2


print(list(islice(even_numbers(), 5)))
```
```text
[0, 2, 4, 6, 8]
```

`islice` takes only the first 5 values. More tools like this are in [DSA Libraries](../08-packages-and-libraries/03-dsa-libraries.md).

## Common mistakes
- Looping over the same iterator twice. The second loop gets nothing, and there is no error.
- `list(...)` on an endless generator. It never stops.
- `len(generator)`: `TypeError: object of type 'generator' has no len()`.
- Calling `countdown(3)` and expecting it to run. It only makes a generator. The code starts at the first `next`.
- Changing a dictionary while you loop over it: `RuntimeError: dictionary changed size during iteration`. Loop over `list(d)`.

## Quick practice
1. Is a list an iterator?
2. What does `next(it, 0)` give when `it` is empty?
3. Turn `[x * 2 for x in data]` into a generator expression.

<details><summary>Answers</summary>

1. No. It is an iterable. `iter(my_list)` gives an iterator.
2. `0`
3. `(x * 2 for x in data)`

</details>

**One line to remember:** an iterable is the book, an iterator is the bookmark, and `yield` is the easy way to make one.

---
← [Encapsulation](08-encapsulation.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
