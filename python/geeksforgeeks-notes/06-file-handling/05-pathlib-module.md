# pathlib Module
**Source:** https://www.geeksforgeeks.org/python/pathlib-module-in-python/

> Notes are in my own words, with my own examples.

**`pathlib`** gives you a `Path` object: a file or folder name that knows useful actions.

> **The rule:** make a path with `Path("folder") / "file.txt"`, then ask it: `.exists()`, `.name`, `.read_text()`.

```python
from pathlib import Path

folder = Path("notes")
folder.mkdir(exist_ok=True)

file = folder / "today.txt"
file.write_text("Learn pathlib", encoding="utf-8")

print(file)
print(file.exists())
print(file.read_text(encoding="utf-8"))
```
```text
notes/today.txt
True
Learn pathlib
```

`/` here does not divide. It **joins** two parts of a path, with the correct sign for the system (`\` on Windows).

## A path is only a name
Making a `Path` does **not** create a file. The file may not exist.

```python
from pathlib import Path

p = Path("ghost.txt")
print(p.name, p.exists())
p.touch()
print(p.exists())
```
```text
ghost.txt False
True
```

`touch()` creates an empty file.

## The parts of a path

```
Path("shop/2026/bill.pdf")
      └───┬───┘ └──┬───┘
       parent     name
```

```python
from pathlib import Path

p = Path("shop/2026/bill.pdf")
print(p.name)
print(p.stem)
print(p.suffix)
print(p.parent)
print(p.parts)
print(p.with_suffix(".txt"))
print(p.with_name("list.pdf"))
```
```text
bill.pdf
bill
.pdf
shop/2026
('shop', '2026', 'bill.pdf')
shop/2026/bill.txt
shop/2026/list.pdf
```

- These are **attributes**, so there are no brackets after `name` or `suffix`.
- `with_suffix` gives a new `Path`. It does not rename the file on the disk.
- For `bill.tar.gz`, `suffix` is only `.gz`, and `suffixes` is `['.tar', '.gz']`.

## Questions you can ask

| Question | Code | Missing file gives |
|---|---|---|
| Is there something? | `p.exists()` | `False` |
| Is it a file? | `p.is_file()` | `False` |
| Is it a folder? | `p.is_dir()` | `False` |
| How big, in bytes? | `p.stat().st_size` | `FileNotFoundError` |
| The full path? | `p.resolve()` | Still works |

## Read and write

| Job | Code |
|---|---|
| Read all text | `p.read_text(encoding="utf-8")` |
| Replace all text | `p.write_text(text, encoding="utf-8")` |
| Read or write bytes | `p.read_bytes()`, `p.write_bytes(data)` |
| Line by line, or append | `with p.open("a", encoding="utf-8") as f:` |

`write_text` works like mode `"w"`: the old content is gone. To add text, use `open("a")`:

```python
from pathlib import Path

log = Path("log.txt")
log.write_text("start\n", encoding="utf-8")
with log.open("a", encoding="utf-8") as f:
    f.write("stop\n")
print(log.read_text(encoding="utf-8").splitlines())
```
```text
['start', 'stop']
```

## Find files

| Code | Finds |
|---|---|
| `p.iterdir()` | Everything directly in the folder |
| `p.glob("*.txt")` | Names that match, only in this folder |
| `p.rglob("*.txt")` | Names that match, in this folder **and all folders below** |

In a pattern, `*` means "any letters".

```python
from pathlib import Path

for name in ["school/math.txt", "school/logo.png", "school/old/art.txt"]:
    p = Path(name)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.touch()

school = Path("school")
print([p.name for p in sorted(school.iterdir())])
print([p.name for p in sorted(school.glob("*.txt"))])
print([str(p) for p in sorted(school.rglob("*.txt"))])
```
```text
['logo.png', 'math.txt', 'old']
['math.txt']
['school/math.txt', 'school/old/art.txt']
```

The order is not fixed, so use `sorted`.

## Paths near your program
A plain name is searched in the folder where you **started** the program. To find a file next to your `.py` file, use `__file__`, the path of this program:

```python
from pathlib import Path

here = Path(__file__).resolve().parent
print((here / "main.py").exists())
```
```text
True
```

`Path.cwd()` is the current folder, and `Path.home()` is the user's home folder.

## `os`, `pathlib` or `shutil`?

| Job | `pathlib` (prefer) | `os` / `os.path` | `shutil` |
|---|---|---|---|
| Join | `Path("a") / "b"` | `os.path.join("a", "b")` | |
| File name | `p.name` | `os.path.basename(p)` | |
| Ending | `p.suffix` | `os.path.splitext(p)[1]` | |
| Exists? | `p.exists()` | `os.path.exists(p)` | |
| List a folder | `p.iterdir()` | `os.listdir(p)` | |
| Search below | `p.rglob("*.txt")` | `os.walk(p)` | |
| Make folders | `p.mkdir(parents=True, exist_ok=True)` | `os.makedirs(p, exist_ok=True)` | |
| Rename | `p.rename(new)` | `os.rename(p, new)` | |
| Delete a file | `p.unlink()` | `os.remove(p)` | |
| Delete an empty folder | `p.rmdir()` | `os.rmdir(p)` | |
| Copy a file | `p.copy(new)` (Python 3.14+) | | `shutil.copy2(p, new)` |
| Copy a whole folder | `p.copy(new)` (Python 3.14+) | | `shutil.copytree(p, new)` |
| Delete a **full** folder | **Not possible** | | `shutil.rmtree(p)` |
| Zip a folder | | | `shutil.make_archive(...)` |
| Environment variables | | `os.environ` | |

| | `os.path` | `pathlib` |
|---|---|---|
| A path is | A text | An object |
| Works with `open` | Yes | Yes |
| You will see it in | Older code | New code |

In short: **`pathlib`** for paths and single files, **[`os`](04-os-module.md)** for the system, **[`shutil`](06-directory-management.md)** for whole folders.

## Common mistakes
- **Joining with two plain texts.** One side must be a `Path`:

```python error
file = "notes" / "today.txt"
```
```text
TypeError: unsupported operand type(s) for /: 'str' and 'str'
```

- `Path("notes") + "/a.txt"`: also a `TypeError`. Use `/`.
- `Path("data") / "/a.txt"` gives `/a.txt`. Do not start the second part with `/`.
- `p.with_suffix("txt")` without the dot: `ValueError: Invalid suffix 'txt'`.
- Text methods, like `p.endswith(".txt")`. A `Path` is not a text. Use `p.suffix`, or `str(p)`.

## Quick practice
1. What is `Path("a/b.txt").stem`?
2. How do you find all `.py` files, also in inner folders?
3. Does `Path("x.txt")` create the file?

<details><summary>Answers</summary>

1. `b`.
2. `Path(".").rglob("*.py")`.
3. No. It is only a name.

</details>

**One line to remember:** a `Path` is a name with actions, and `/` joins the parts.

---
← [os Module](04-os-module.md) | [Section overview](README.md) · [Quick view](notes.md) | [Directory Management](06-directory-management.md) →
