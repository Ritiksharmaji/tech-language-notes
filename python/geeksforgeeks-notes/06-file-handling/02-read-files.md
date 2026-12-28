# Reading Files
**Source:** https://www.geeksforgeeks.org/python/how-to-read-from-a-file-in-python/

> Notes are in my own words, with my own examples.

**Reading** means taking text (or bytes) from a file into your program.

> **The rule:** loop over the file to get one line at a time. Use `read()` only when the file is small.

All examples use this file. The first program creates it:

```python
with open("marks.txt", "w", encoding="utf-8") as f:
    f.write("Asha 91\nRavi 78\nIsha 85\n")
```

```python
with open("marks.txt", encoding="utf-8") as f:
    for line in f:
        name, mark = line.split()
        print(name, "has", mark)
```
```text
Asha has 91
Ravi has 78
Isha has 85
```

## Four ways to read

| Way | Gives | Whole file in memory? | Use for |
|---|---|---|---|
| `for line in f` | One line each time | **No** | Any size. Best default |
| `f.read()` | One long text | Yes | Small files |
| `f.readline()` | The next line only | No | A title line at the top |
| `f.readlines()` | A list of lines | Yes | Small files, when you need a list |

### `read()`

```python
with open("marks.txt", encoding="utf-8") as f:
    text = f.read()

print(len(text))
print(repr(text))
```
```text
24
'Asha 91\nRavi 78\nIsha 85\n'
```

`repr` shows the hidden `\n` letters. `f.read(4)` would read only 4 characters.

### `readline()`

```python
with open("marks.txt", encoding="utf-8") as f:
    first = f.readline()
    rest = f.read()

print(repr(first))
print(repr(rest))
```
```text
'Asha 91\n'
'Ravi 78\nIsha 85\n'
```

The second read goes on from where the first one stopped. At the end of the file, both give `""`.

### A list of lines

```python
with open("marks.txt", encoding="utf-8") as f:
    print(f.readlines())

with open("marks.txt", encoding="utf-8") as f:
    print(f.read().splitlines())
```
```text
['Asha 91\n', 'Ravi 78\n', 'Isha 85\n']
['Asha 91', 'Ravi 78', 'Isha 85']
```

`splitlines()` removes the `\n`, so it is often nicer.

## Lines keep their `\n`
Each line ends with `\n`, and `print` adds one more. So you see empty lines. Remove it with `rstrip("\n")`, or use `strip()` to remove spaces on both sides too.

```python
with open("marks.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(number, line.rstrip("\n"))
```
```text
1 Asha 91
2 Ravi 78
3 Isha 85
```

## The position in the file
Think of a bookmark. It moves forward while you read. `seek(0)` puts it back at the start.

```python
with open("marks.txt", encoding="utf-8") as f:
    print(len(f.read()))
    print(len(f.read()))
    f.seek(0)
    print(len(f.read()))
```
```text
24
0
24
```

The second `read()` is empty, because the bookmark is at the end.

## The short way with pathlib

```python
from pathlib import Path

text = Path("marks.txt").read_text(encoding="utf-8")
print(text.splitlines()[0])
```
```text
Asha 91
```

It opens, reads everything and closes. See [pathlib Module](05-pathlib-module.md).

## Reading CSV
**CSV** is a table as text: one row per line, with commas between the values. Use the `csv` module, not `split(",")`, because a value may contain a comma itself.

```python
import csv

with open("shop.csv", "w", encoding="utf-8", newline="") as f:
    f.write('item,price\npen,10\n"bag, blue",900\n')

with open("shop.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["item"], "->", int(row["price"]))
```
```text
pen -> 10
bag, blue -> 900
```

- `DictReader` uses the first line as names.
- Every value is **text**. Use `int(...)` or `float(...)`.
- `newline=""` lets the `csv` module handle the line ends itself.

## Reading JSON
`json.load(f)` turns the file into Python values. It is `JSON.parse` for a file.

```python
import json

with open("user.json", "w", encoding="utf-8") as f:
    f.write('{"name": "Asha", "admin": false, "city": null, "marks": [80, 91]}')

with open("user.json", encoding="utf-8") as f:
    user = json.load(f)

print(user["name"], user["marks"][1])
print(user["admin"], user["city"])
```
```text
Asha 91
False None
```

| JSON | Python |
|---|---|
| object, array | dictionary, list |
| `true`, `false` | `True`, `False` |
| `null` | `None` |

`json.load` reads a **file**. `json.loads` (with s) reads a **string**.

## Reading bytes
For images and other non-text files, use `"rb"`. You get `bytes`, not text.

```python
with open("marks.txt", "rb") as f:
    print(f.read(4))
```
```text
b'Asha'
```

## Common mistakes
- **Reading a file that is not there:**

```python error
with open("mark.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
FileNotFoundError: [Errno 2] No such file or directory: 'mark.txt'
```

A plain name is searched in the folder **where you started the program**, not where the `.py` file is.

- Forgetting the `\n` in comparisons: `line == "stop"` is false when the line is `"stop\n"`.
- Calling `read()` twice. The second one gives `""`.
- `read()` on a very big file. It can fill the memory. Loop over the lines.
- Reading an image in text mode: you usually get a `UnicodeDecodeError`. Use `"rb"`.

## Quick practice
1. Which way is best for a 5 GB log file?
2. What does `f.read()` give at the end of the file?
3. What is the type of `row["price"]` from `csv.DictReader`?

<details><summary>Answers</summary>

1. `for line in f`. It keeps only one line in memory.
2. An empty text `""`.
3. Text (`str`).

</details>

**One line to remember:** loop over the lines, strip the `\n`, and read everything at once only for small files.

---
← [File Handling](01-file-handling.md) | [Section overview](README.md) · [Quick view](notes.md) | [Writing and Creating Files](03-write-files.md) →
