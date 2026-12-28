# os Module
**Source:** https://www.geeksforgeeks.org/python/os-module-python-examples/

> Notes are in my own words, with my own examples.

The **`os` module** lets your program talk to the **operating system**: files, folders, environment variables and processes.

> **The rule:** use `os` for the **system** (environment, process, current folder). For **paths and files**, prefer [pathlib](05-pathlib-module.md).

```python
import os

with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("hello")

print(os.path.exists("hello.txt"))
print(os.path.getsize("hello.txt"), "bytes")
print(sorted(os.listdir(".")))
```
```text
True
5 bytes
['hello.txt', 'main.py']
```

`"."` means the current folder. `main.py` is the program itself. The order of `listdir` is not fixed, so we use `sorted`.

## What is inside

| Group | Examples | Better way today |
|---|---|---|
| Environment | `os.environ`, `os.getenv` | `os` is right |
| Process and machine | `os.getpid`, `os.cpu_count`, `os.name` | `os` is right |
| Current folder | `os.getcwd`, `os.chdir` | `Path.cwd()` to read it |
| Paths | `os.path.join`, `os.path.exists` | `pathlib` |
| Files and folders | `os.remove`, `os.mkdir`, `os.rename` | `pathlib` |
| Run a command | `os.system` | `subprocess.run` |

## Environment variables
An **environment variable** is a named text that lives outside your program. Secrets and settings are often passed this way. It is `process.env` in Node.js.

```python
import os

os.environ["APP_MODE"] = "test"

print(os.environ["APP_MODE"])
print(os.getenv("APP_PORT"))
print(os.getenv("APP_PORT", "8000"))
```
```text
test
None
8000
```

| Code | Variable is missing |
|---|---|
| `os.environ["APP_PORT"]` | `KeyError: 'APP_PORT'` |
| `os.getenv("APP_PORT")` | `None` |
| `os.getenv("APP_PORT", "8000")` | Your default |

- Values are always **text**. Use `int(os.getenv("APP_PORT", "8000"))`.
- A change in `os.environ` is seen by your program and by programs that it starts. Your terminal does not see it.

## The current folder
The **current working directory** is the folder where relative names like `"hello.txt"` are searched.

```python
import os

start = os.getcwd()
os.makedirs("data", exist_ok=True)

os.chdir("data")
print(os.path.basename(os.getcwd()))

os.chdir(start)
print(os.path.exists("data"))
```
```text
data
True
```

`chdir` changes it for the **whole program**, so other code may stop finding its files. It is better to use full paths.

## Paths with `os.path`
These functions work on **text**. Most of them do not even look at the disk.

```python
import os

path = os.path.join("photos", "goa", "beach.jpg")
print(path)
print(os.path.basename(path))
print(os.path.dirname(path))
print(os.path.splitext(path))
```
```text
photos/goa/beach.jpg
beach.jpg
photos/goa
('photos/goa/beach', '.jpg')
```

`join` uses the correct sign for the system: `/` on Mac and Linux, `\` on Windows.

| Question | Function |
|---|---|
| Is there something? | `os.path.exists(p)` |
| Is it a file? | `os.path.isfile(p)` |
| Is it a folder? | `os.path.isdir(p)` |
| The full path? | `os.path.abspath(p)` |

## Files and folders with `os`

| Job | `os` |
|---|---|
| Make one folder | `os.mkdir("a")` |
| Make folders in folders | `os.makedirs("a/b/c", exist_ok=True)` |
| Rename | `os.rename("old.txt", "new.txt")` |
| Delete a file | `os.remove("new.txt")` |
| Delete an **empty** folder | `os.rmdir("a")` |

```python
import os

with open("old.txt", "w", encoding="utf-8") as f:
    f.write("x")

os.rename("old.txt", "new.txt")
print(os.path.exists("old.txt"), os.path.exists("new.txt"))

os.remove("new.txt")
print(os.path.exists("new.txt"))
```
```text
False True
False
```

There is no trash. `os.remove` deletes the file for good. More about this: [Directory Management](06-directory-management.md).

## Look through all folders: `os.walk`
For each folder, `walk` gives three things: the folder, the folders in it, and the files in it.

```python
import os

os.makedirs("trip/photos", exist_ok=True)
for name in ["trip/plan.txt", "trip/photos/sea.jpg"]:
    with open(name, "w", encoding="utf-8") as f:
        f.write("x")

for folder, subfolders, files in os.walk("trip"):
    print(folder, subfolders, files)
```
```text
trip ['photos'] ['plan.txt']
trip/photos [] ['sea.jpg']
```

`os.scandir("trip")` lists one folder. It gives objects with `.name`, `.is_file()` and `.is_dir()`, so it is faster than `listdir` plus a check for each name.

## Information about the machine

```python varies
import os

print(os.name)         # posix on Mac and Linux, nt on Windows
print(os.cpu_count())  # number of CPU cores
print(os.getpid())     # number of this process
```

The output is different on each computer.

## Running a command
Old code uses `os.system("...")`. Use `subprocess.run` with a **list**. Then a name from a user cannot add a second command.

```python
import subprocess
import sys

result = subprocess.run(
    [sys.executable, "-c", "print(2 + 3)"], capture_output=True, text=True
)
print(result.stdout.strip(), result.returncode)
```
```text
5 0
```

`sys.executable` is the Python that is running now. Return code 0 means "no error".

## Common mistakes
- **`os.mkdir` for a folder that is already there:**

```python error
import os

os.mkdir("backup")
os.mkdir("backup")
```
```text
FileExistsError: [Errno 17] File exists: 'backup'
```

Use `os.makedirs("backup", exist_ok=True)`.

- Joining paths with `+`: `"photos" + "a.jpg"` gives `photosa.jpg`.
- `os.path.join("data", "/a.txt")` gives `/a.txt`. A part that starts with `/` drops everything before it.
- A number in the environment: `os.environ["PORT"] = 80` gives `TypeError: str expected, not int`.
- `os.listdir("data")` gives only names. To open one, join it with `"data"` first.

## Quick practice
1. How do you read the variable `API_URL`, with `"local"` as the default?
2. What does `os.path.basename("a/b/c.txt")` give?
3. Can `os.rmdir` delete a folder with files in it?

<details><summary>Answers</summary>

1. `os.getenv("API_URL", "local")`.
2. `c.txt`.
3. No. The folder must be empty.

</details>

**One line to remember:** `os` is for the system around your program, and `pathlib` is nicer for paths.

---
← [Writing and Creating Files](03-write-files.md) | [Section overview](README.md) · [Quick view](notes.md) | [pathlib Module](05-pathlib-module.md) →
