# File Handling — quick view
> Source topics: GeeksforGeeks Python tutorial, section 6. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [File Handling](01-file-handling.md) | `with open(...)` opens, and closes for you |
| 02 | [Reading Files](02-read-files.md) | Loop over the lines; `read()` for small files |
| 03 | [Writing and Creating Files](03-write-files.md) | `"w"` replaces, `"a"` adds, `"x"` creates |
| 04 | [os Module](04-os-module.md) | Environment, process, current folder |
| 05 | [pathlib Module](05-pathlib-module.md) | A path as an object, `/` joins |
| 06 | [Directory Management](06-directory-management.md) | Create, copy, move and delete folders |

## Modes

| Mode | File is missing | File exists |
|---|---|---|
| `"r"` | Error | Read from the start |
| `"w"` | Create | **Emptied first** |
| `"a"` | Create | Add at the end |
| `"x"` | Create | Error |

Add `b` for bytes (images), and `+` for read and write.

## Read and write

```python
from pathlib import Path

with open("tasks.txt", "w", encoding="utf-8") as f:
    f.write("wash\ncook\n")

with open("tasks.txt", encoding="utf-8") as f:
    for line in f:
        print(line.rstrip("\n"))

print(Path("tasks.txt").read_text(encoding="utf-8").splitlines())
```
```text
wash
cook
['wash', 'cook']
```

| Read | Gives |
|---|---|
| `for line in f` | One line each time, good for big files |
| `f.read()` | One long text |
| `f.readline()` | The next line |
| `f.readlines()` | A list, each line with its `\n` |

| Write | Adds `\n`? |
|---|---|
| `f.write(text)` | No |
| `f.writelines(list)` | No |
| `print(x, file=f)` | Yes |

## CSV and JSON

| Format | Read | Write | Remember |
|---|---|---|---|
| CSV | `csv.DictReader(f)` | `csv.writer(f).writerows(rows)` | `newline=""`, all values are text |
| JSON | `json.load(f)` | `json.dump(data, f)` | `loads` and `dumps` are for strings |

## Which module?

| Job | Use |
|---|---|
| Join, name, ending, exists | `pathlib` |
| Read or write a small file | `Path.read_text`, `Path.write_text` |
| Find files | `Path.glob`, `Path.rglob` |
| Create folders | `Path.mkdir(parents=True, exist_ok=True)` |
| Copy or delete a whole folder | `shutil.copytree`, `shutil.rmtree` |
| Environment variables | `os.getenv` |
| Run a command | `subprocess.run([...])` |

## Deleting

| Code | Deletes |
|---|---|
| `p.unlink()` | One file |
| `p.rmdir()` | One empty folder |
| `shutil.rmtree(p)` | The folder and everything in it, for good |

Before `rmtree`: `resolve()` the path, and check that it is inside your base folder and not the base itself.

## Mistakes to avoid
- `"w"` on a file that you wanted to keep.
- Using `f` after the `with` block: `ValueError: I/O operation on closed file.`
- Forgetting `encoding="utf-8"`. Before Python 3.15, the default depends on the computer.
- `f.write(5)`: `TypeError: write() argument must be str, not int`.
- `open("new-folder/a.txt", "w")`: `open` never creates folders.
- Two plain texts with `/`. One must be a `Path`.

## Practice
1. Why use `with`?
2. What happens to a file when you open it with `"w"` and write nothing?
3. Which mode do you use for an image?
4. What does a second `f.read()` give?
5. Does `writelines` add new lines?
6. What is `Path("a/b.pdf").suffix`?
7. Difference between `glob("*.txt")` and `rglob("*.txt")`?
8. `json.load` or `json.loads` for a file?
9. How do you read an environment variable with a default?
10. Which call removes a folder that is not empty?

<details><summary>Answers</summary>

1. It closes the file, also after an error.
2. It becomes empty.
3. `"rb"` to read, `"wb"` to write.
4. `""`. The position is at the end.
5. No.
6. `.pdf`.
7. `rglob` also looks in all folders below.
8. `json.load`.
9. `os.getenv("NAME", "default")`.
10. `shutil.rmtree`.

</details>
