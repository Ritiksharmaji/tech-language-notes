# File Handling
**Source:** https://www.geeksforgeeks.org/python/file-handling-python/

> Notes are in my own words, with my own examples.

**File handling** means your program opens a file on the disk, reads or writes it, and closes it.

> **The rule:** use `with open(name, mode, encoding="utf-8") as f:`. The file is closed for you when the block ends.

```python
with open("shopping.txt", "w", encoding="utf-8") as f:
    f.write("milk\n")
    f.write("bread\n")

with open("shopping.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
milk
bread
```

- `f` is a **file object**. You read and write through it.
- `\n` means "new line". `write` does not add it for you.

This page is about **opening and closing**. Next pages: [Reading Files](02-read-files.md) and [Writing and Creating Files](03-write-files.md).

## The three parts of `open`

| Part | Example | Meaning |
|---|---|---|
| Name | `"shopping.txt"` | Which file. A plain name means "in the current folder" |
| Mode | `"w"` | What you want to do. The default is `"r"`, read |
| Encoding | `encoding="utf-8"` | How letters are stored as bytes |

## Modes

| Mode | Job | File is missing | File exists |
|---|---|---|---|
| `"r"` | Read | **Error** | Starts at the beginning |
| `"w"` | Write | Creates it | **Deletes the old content** |
| `"a"` | Append (add at the end) | Creates it | Keeps the old content |
| `"x"` | Create only | Creates it | **Error** |

`"w"` empties the file as soon as it is **opened**, even if you write nothing:

```python
with open("note.txt", "w", encoding="utf-8") as f:
    f.write("important")

with open("note.txt", "w", encoding="utf-8") as f:
    pass

with open("note.txt", encoding="utf-8") as f:
    print(repr(f.read()))
```
```text
''
```

You can add one more letter to a mode:

| Extra | Meaning | Example |
|---|---|---|
| `b` | **Binary**: raw bytes, for images, PDF, zip | `"rb"`, `"wb"` |
| `t` | Text. This is the default | `"rt"` is the same as `"r"` |
| `+` | Read **and** write | `"r+"` keeps the content, `"w+"` empties it first |

## Why `with`?
A file should be closed after use. Until then, some of your text may still wait in memory, and the system keeps the file busy.

Without `with`, you must do it yourself, also when an error happens:

```python
f = open("log.txt", "w", encoding="utf-8")
try:
    f.write("started")
finally:
    f.close()
print(f.closed)
```
```text
True
```

`with` does the same in less code. It closes the file **even after an error**:

```python
try:
    with open("log.txt", "w", encoding="utf-8") as f:
        f.write("started")
        number = int("abc")
except ValueError:
    print("Something failed")

print("closed:", f.closed)
```
```text
Something failed
closed: True
```

| | Closes at the end | Closes after an error |
|---|---|---|
| `with open(...)` | Yes | Yes |
| `open` + `close()` | Yes | **No**, unless you use `finally` |
| Only `open` | Not at a sure time | Not at a sure time |

It is like `try (var r = ...)` (try-with-resources) in Java.

## Two files at once

```python
with open("names.txt", "w", encoding="utf-8") as f:
    f.write("asha\nravi\n")

with (
    open("names.txt", encoding="utf-8") as source,
    open("upper.txt", "w", encoding="utf-8") as target,
):
    for line in source:
        target.write(line.upper())

with open("upper.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
ASHA
RAVI
```

## Why write `encoding="utf-8"`?
**UTF-8** can store every letter, also Hindi and emoji. From Python 3.15 it is the default. In older versions, the default depends on the computer, and on Windows it was often something else. If you write it, the program works the same everywhere.

## When the file may be missing

```python
try:
    with open("settings.txt", encoding="utf-8") as f:
        text = f.read()
except FileNotFoundError:
    text = "default settings"
print(text)
```
```text
default settings
```

| Error | Usual reason |
|---|---|
| `FileNotFoundError` | Wrong name, wrong folder, or the folder does not exist |
| `FileExistsError` | Mode `"x"`, and the file is already there |
| `IsADirectoryError` | The name is a folder |
| `PermissionError` | You may not read or write it. On Windows also: the name is a folder |

All of them are kinds of `OSError`, so `except OSError` catches them together.

## Common mistakes
- Opening an important file with `"w"`. The old content is gone. Use `"a"` or `"x"`.
- **Using the file after the `with` block:**

```python error
with open("todo.txt", "w", encoding="utf-8") as f:
    f.write("call Asha")

f.write("call Ravi")
```
```text
ValueError: I/O operation on closed file.
```

- Mode `"rw"`. It does not exist: `ValueError: must have exactly one of create/read/write/append mode`. Use `"r+"`.
- An encoding with binary mode: `ValueError: binary mode doesn't take an encoding argument`.
- Windows paths like `"data\new.txt"`. `\n` becomes a new line. Write `"data/new.txt"`, or use [pathlib](05-pathlib-module.md).

## Quick practice
1. Which mode adds text at the end?
2. Which mode fails if the file already exists?
3. Do you need `f.close()` after a `with` block?

<details><summary>Answers</summary>

1. `"a"`.
2. `"x"`.
3. No. `with` has closed it.

</details>

**One line to remember:** `with open(...)` closes the file for you, and `"w"` empties it first.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Reading Files](02-read-files.md) →
