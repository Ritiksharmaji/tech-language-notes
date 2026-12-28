# Directory Management
**Source:** https://www.geeksforgeeks.org/python/python-directory-management/

> Notes are in my own words, with my own examples.

A **directory** is a folder. **Directory management** means creating, listing, copying, moving and deleting folders.

> **The rule:** use `pathlib` to create and list, and `shutil` for work on **whole folders**. Deleting is final: there is no trash.

`shutil` means "shell utilities". It comes with Python.

```python
from pathlib import Path

folder = Path("office/bills/2026")
folder.mkdir(parents=True, exist_ok=True)
(folder / "may.txt").write_text("900", encoding="utf-8")

for path in sorted(Path("office").rglob("*")):
    kind = "folder" if path.is_dir() else "file"
    print(kind, path)
```
```text
folder office/bills
folder office/bills/2026
file office/bills/2026/may.txt
```

All programs on this page work only with folders that they create themselves.

## Create

| Code | Parent folder is missing | Folder is already there |
|---|---|---|
| `p.mkdir()` | **Error** | **Error** |
| `p.mkdir(parents=True)` | Creates it too | **Error** |
| `p.mkdir(exist_ok=True)` | **Error** | Fine |
| `p.mkdir(parents=True, exist_ok=True)` | Creates it too | Fine |

The last line is what you want most of the time.

## List

```python
from pathlib import Path

office = Path("office")
(office / "readme.txt").write_text("hello", encoding="utf-8")

for path in sorted(office.iterdir()):
    print(path.name, path.is_dir())

total = sum(p.stat().st_size for p in office.rglob("*") if p.is_file())
print(total, "bytes in all files")
```
```text
bills True
readme.txt False
8 bytes in all files
```

`iterdir` looks at one level. `rglob("*")` goes into all levels.

## Copy

| Job | Code | Target exists already |
|---|---|---|
| Copy a file | `shutil.copy2(file, target)` | File: **replaced**. Folder: the copy goes into it |
| Copy a whole folder | `shutil.copytree(folder, new)` | **Error**, unless `dirs_exist_ok=True` |

```python
import shutil
from pathlib import Path

shutil.copy2("office/readme.txt", "office/bills")
shutil.copytree("office", "office-backup")

print(sorted(p.name for p in Path("office-backup").rglob("*.txt")))
```
```text
['may.txt', 'readme.txt', 'readme.txt']
```

- `copy2` also keeps the time of the last change. `copy` does not.
- `dirs_exist_ok=True` **mixes** both folders. Files with the same name are replaced.

You can leave some files out:

```python
import shutil
from pathlib import Path

Path("office/draft.tmp").touch()
shutil.copytree("office", "clean", ignore=shutil.ignore_patterns("*.tmp"))
print(Path("clean/draft.tmp").exists(), Path("clean/readme.txt").exists())
```
```text
False True
```

From Python 3.14, a `Path` can copy too: `Path("a").copy("b")` for files and folders, and `copy_into("folder")` to put it inside a folder.

## Move and rename

```python
import shutil
from pathlib import Path

Path("archive").mkdir(exist_ok=True)

shutil.move("clean", "archive")
print(Path("clean").exists(), Path("archive/clean").exists())

Path("archive/clean").rename("archive/may")
print([p.name for p in Path("archive").iterdir()])
```
```text
False True
['may']
```

| Code | Use for |
|---|---|
| `shutil.move(a, b)` | Any move, also to another disk. If `b` is a folder, `a` goes **into** it |
| `Path(a).rename(b)` | A new name on the same disk |
| `Path(a).move(b)`, `move_into(folder)` | Python 3.14+ |

Careful: on Mac and Linux, `rename` replaces an existing **file** without a warning. On Windows you get a `FileExistsError`.

## Delete safely

| Code | Deletes | If it is not empty |
|---|---|---|
| `p.unlink()` | One file | - |
| `p.rmdir()` | One **empty** folder | **Error**, nothing is lost |
| `shutil.rmtree(p)` | The folder and **everything in it** | Deletes all |

`rmtree` asks nothing. A wrong path can cost you all your work. So check first:

1. Build the path from a fixed base folder.
2. Check that the path is **inside** the base, and not the base itself.
3. Print what will be deleted, before you delete.

```python
import shutil
from pathlib import Path

BASE = Path("office-backup").resolve()


def delete_folder(name):
    target = (BASE / name).resolve()
    if target == BASE or not target.is_relative_to(BASE):
        print("refused:", name)
        return
    if not target.is_dir():
        print("not a folder:", name)
        return
    files = [p for p in target.rglob("*") if p.is_file()]
    print("deleting", name, "with", len(files), "files")
    shutil.rmtree(target)


delete_folder("../office")
delete_folder("")
delete_folder("photos")
delete_folder("bills")
print(Path("office").exists(), Path("office-backup/bills").exists())
```
```text
refused: ../office
refused: 
not a folder: photos
deleting bills with 2 files
True False
```

- `..` means "one folder up". `resolve()` works it out, so the trick `../office` is found.
- An empty name would give the base folder itself. That is refused too.

**Safer than deleting:** move the folder into an `archive` folder, and delete it later.

## A folder for a short time
`TemporaryDirectory` makes a new folder and deletes it at the end of the `with` block. It is good for tests and middle results.

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory(dir=".") as name:
    work = Path(name)
    (work / "step1.txt").write_text("x", encoding="utf-8")
    print(work.exists())
print(work.exists())
```
```text
True
False
```

`dir="."` puts it in the current folder. Without it, Python uses the temporary folder of the system.

## Zip a folder

```python
import shutil

shutil.make_archive("office", "zip", root_dir="office")
shutil.unpack_archive("office.zip", "from-zip")

with open("from-zip/readme.txt", encoding="utf-8") as f:
    print(f.read())
```
```text
hello
```

The first argument has no ending. Python adds `.zip`.

For the same jobs in `os` and `pathlib`, see the table in [pathlib Module](05-pathlib-module.md).

## Common mistakes
- **`rmdir` on a folder with files:**

```python error
from pathlib import Path

box = Path("box")
box.mkdir()
(box / "a.txt").touch()
box.rmdir()
```
```text
OSError: [Errno 66] Directory not empty: 'box'
```

This is the Mac message. The number and the words differ on other systems.

- `shutil.rmtree` with a path from a user, without the check above.
- `shutil.rmtree(p, ignore_errors=True)` everywhere. It hides real problems.
- `shutil.copy` for a folder: `IsADirectoryError`. Use `copytree`.
- Deleting files **while** you loop over `iterdir()`. Make a list first: `list(p.iterdir())`.

## Quick practice
1. Which function deletes a folder with all its files?
2. Which two arguments make `mkdir` work in every normal case?
3. `archive` exists. Where does `shutil.move("may", "archive")` put the folder?

<details><summary>Answers</summary>

1. `shutil.rmtree`.
2. `parents=True, exist_ok=True`.
3. In `archive/may`.

</details>

**One line to remember:** `mkdir` creates, `shutil` copies and moves, and check the path twice before `rmtree`.

---
← [pathlib Module](05-pathlib-module.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
