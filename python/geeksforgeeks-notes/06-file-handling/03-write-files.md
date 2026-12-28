# Writing and Creating Files
**Source:** https://www.geeksforgeeks.org/python/writing-to-file-in-python/

> Notes are in my own words, with my own examples.

**Writing** means putting text (or bytes) from your program into a file.

> **The rule:** `"w"` replaces everything, `"a"` adds at the end, `"x"` only creates. You add every `\n` yourself.

```python
with open("diary.txt", "w", encoding="utf-8") as f:
    f.write("Monday: rain\n")

with open("diary.txt", "a", encoding="utf-8") as f:
    f.write("Tuesday: sun\n")

with open("diary.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
Monday: rain
Tuesday: sun
```

## Which mode?
Say `diary.txt` contains `old`, and you write `new`:

| Mode | The file after it | Use for |
|---|---|---|
| `"w"` | `new` | A report that you make again each time |
| `"a"` | `oldnew` | Logs, history |
| `"x"` | `old`, with an error | A file that must never be replaced |
| `"r+"` | `new` (written **over** the first 3 letters) | Rarely needed |

If the file does not exist, `"w"`, `"a"` and `"x"` create it. `"r+"` gives an error. All of them need the **folder** to exist.

## Create a file safely with `"x"`

```python
for attempt in [1, 2]:
    try:
        with open("invoice-7.txt", "x", encoding="utf-8") as f:
            f.write("Total: 900")
        print("created")
    except FileExistsError:
        print("already there, not touched")
```
```text
created
already there, not touched
```

This is safer than checking first and then using `"w"`. Another program could create the file between the check and the write.

To make an empty file, use `Path("empty.txt").touch()`.

## Ways to write

| Way | Adds `\n`? | Takes |
|---|---|---|
| `f.write(text)` | No | One text |
| `f.writelines(list)` | **No**, in spite of its name | Many texts |
| `print(..., file=f)` | **Yes** | Any values |

```python
names = ["Asha", "Ravi"]

with open("a.txt", "w", encoding="utf-8") as f:
    f.writelines(names)

with open("b.txt", "w", encoding="utf-8") as f:
    f.writelines(name + "\n" for name in names)

with open("c.txt", "w", encoding="utf-8") as f:
    for name in names:
        print(name, len(name), file=f)

for file_name in ["a.txt", "b.txt", "c.txt"]:
    with open(file_name, encoding="utf-8") as f:
        print(repr(f.read()))
```
```text
'AshaRavi'
'Asha\nRavi\n'
'Asha 4\nRavi 4\n'
```

## Only text goes into a text file

```python error
with open("price.txt", "w", encoding="utf-8") as f:
    f.write(250)
```
```text
TypeError: write() argument must be str, not int
```

Use `f.write(str(250))` or an f-string: `f.write(f"{250}\n")`.

## Change something in the middle
You cannot insert text into a file. Read all of it, change it, and write it again:

```python
with open("prices.txt", "w", encoding="utf-8") as f:
    f.write("pen 10\nbag 900\n")

with open("prices.txt", encoding="utf-8") as f:
    text = f.read()

with open("prices.txt", "w", encoding="utf-8") as f:
    f.write(text.replace("bag 900", "bag 850"))

with open("prices.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
pen 10
bag 850
```

If the program stops during the second write, the data is lost. For important files, write a new file first, and then put it in place of the old one:

```python
from pathlib import Path

target = Path("settings.txt")
target.write_text("theme=light", encoding="utf-8")

new = Path("settings.tmp")
new.write_text("theme=dark", encoding="utf-8")
new.replace(target)

print(target.read_text(encoding="utf-8"), new.exists())
```
```text
theme=dark False
```

`write_text` is the short way to open, write and close. It works like mode `"w"`, so it replaces the old content.

## Writing CSV
`csv.writer` adds the commas, and the quotes where they are needed.

```python
import csv

rows = [["item", "price"], ["pen", 10], ["bag, blue", 900]]

with open("shop.csv", "w", encoding="utf-8", newline="") as f:
    csv.writer(f).writerows(rows)

with open("shop.csv", encoding="utf-8") as f:
    print(f.read())
```
```text
item,price
pen,10
"bag, blue",900
```

Without `newline=""`, Windows shows an empty line after every row.

## Writing JSON

```python
import json

user = {"name": "आशा", "admin": True, "city": None}

with open("user.json", "w", encoding="utf-8") as f:
    json.dump(user, f, indent=2, ensure_ascii=False)

with open("user.json", encoding="utf-8") as f:
    print(f.read())
```
```text
{
  "name": "आशा",
  "admin": true,
  "city": null
}
```

- `indent=2` makes it easy to read.
- `ensure_ascii=False` keeps Hindi letters. Without it you get codes like `\u0906`. Both are correct JSON.
- `json.dump` writes to a **file**. `json.dumps` (with s) gives a **string**.

| Python value | In JSON |
|---|---|
| dictionary, list, text, number, `True`, `None` | Works |
| tuple | Becomes a list |
| set, date | **Error**: `TypeError: Object of type set is not JSON serializable` |

## When does the text reach the disk?
Python collects small writes in memory first. This is called a **buffer**. Closing the file writes the rest. `f.flush()` hands it over earlier, for example in a log that another program is reading.

## Common mistakes
- `"w"` when you wanted `"a"`. The old text is gone.
- Forgetting `\n`. All lines stick together.
- Writing a number without `str(...)`.
- **Writing into a folder that does not exist.** `open` creates files, never folders:

```python error
with open("reports/may.txt", "w", encoding="utf-8") as f:
    f.write("ok")
```
```text
FileNotFoundError: [Errno 2] No such file or directory: 'reports/may.txt'
```

Create the folder first: `Path("reports").mkdir(exist_ok=True)`. See [Directory Management](06-directory-management.md).

- Adding JSON objects to a file with `"a"`. Two objects in a row are not valid JSON. Load the list, append, and dump it again.

## Quick practice
1. You run a program twice. It writes `hi` with mode `"a"`. What is in the file?
2. Which way of writing adds the new line for you?
3. What does `json.dump` do with a tuple?

<details><summary>Answers</summary>

1. `hihi`.
2. `print(..., file=f)`.
3. It becomes a JSON array. You get a list when you load it.

</details>

**One line to remember:** `"w"` replaces, `"a"` adds, `"x"` creates, and `\n` is your job.

---
← [Reading Files](02-read-files.md) | [Section overview](README.md) · [Quick view](notes.md) | [os Module](04-os-module.md) →
