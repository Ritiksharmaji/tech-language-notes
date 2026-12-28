# Applications, Advantages and Disadvantages
**Source:** https://www.geeksforgeeks.org/python/python-language-advantages-disadvantages-applications/

> Notes are in my own words, with my own examples.

This page answers one question: **for which work is Python a good choice, and for which is it not?**

> **The rule:** Python saves the time of the **programmer**. It often costs time of the **computer**.

Lines marked *(opinion)* are my judgement. Other people may see them differently.

Here is the good side: a small report in a few lines, with nothing to install.

```python
import csv
import io
from collections import Counter

data = io.StringIO("""name,city
Asha,Pune
Ravi,Delhi
Meera,Pune
""")

cities = Counter(row["city"] for row in csv.DictReader(data))
for city, people in cities.most_common():
    print(city, people)
```
```text
Pune 2
Delhi 1
```

- `io.StringIO` makes text behave like a file, so the example needs no real file.
- `csv` and `Counter` come with Python. This set of ready modules is the **standard library**.

## Where Python is used

| Area | Good fit? | Why | Common tools |
|---|---|---|---|
| Scripts and automation | Yes | Short code, files and text are easy | standard library |
| Data analysis | Yes | Strong libraries and many examples | pandas, NumPy |
| Machine learning | Yes | The main libraries are made for Python first | PyTorch, scikit-learn |
| Web backend | Yes | Mature frameworks | Django, FastAPI, Flask |
| Testing and tools | Yes | Quick to write, easy to read | pytest |
| Teaching | Yes *(opinion)* | Little extra text around the idea | |
| Desktop apps | Partly | Possible, but sending the app to users takes more work | Tkinter, PyQt |
| Browser frontend | **Rarely** | Browsers run JavaScript. Python needs an extra layer | |
| Phone apps | **Rarely** | Swift, Kotlin or React Native are the normal way | |
| Big 3D games | **Rarely** | Need very high speed | C++ and C# are usual |
| Small chips, drivers | **Rarely** | Little memory, exact timing | C, Rust; MicroPython for some boards |

## Advantages

| Advantage | What it means for you |
|---|---|
| Readable | Spaces and plain words, few symbols |
| Large standard library | JSON, CSV, dates, HTTP and SQLite are included |
| Many packages | PyPI, the public package site, is like npm |
| Works on Windows, macOS, Linux | The same file usually runs on all three |
| Works with C code | Slow parts can be done by fast libraries |
| Free and open source | No licence cost |

## Disadvantages

| Disadvantage | What it means | What people do |
|---|---|---|
| Slow for heavy loops | Each small step has extra work | Use NumPy, or move that part to C or Rust |
| Types are checked late | A wrong type may be found only when the line runs | Type hints + a checker + tests |
| Threads and CPU work | See below | Processes, or the free-threaded build |
| Uses more memory | Every number is a full object | NumPy arrays |
| Sharing a program | The user needs Python, or you must pack it | Docker, PyInstaller |

### Slow, but where?
A plain Python loop is slower than a built-in that does the same work. Built-ins like `sum` do the loop in C.

```python varies
from timeit import timeit

numbers = list(range(100_000))

def loop_sum():
    total = 0
    for n in numbers:
        total += n
    return total

print("loop:", round(timeit(loop_sum, number=100), 3), "seconds")
print("sum(): ", round(timeit(lambda: sum(numbers), number=100), 3), "seconds")
```

Run it yourself. The times change with every computer and every run, so no output is shown here.

For many programs this does not matter. A web request often waits for a database, and waiting is equally slow in every language.

### Threads
A **thread** is a second line of work inside the same program. Normal Python has the **GIL**, a lock that lets only one thread run Python code at a time.

| Work | Do threads help? | Why |
|---|---|---|
| Waiting: network, files | Yes | A waiting thread lets others run |
| Counting: heavy CPU work | **No**, in normal Python | Only one thread runs at a time |

There is also a **free-threaded** build without this lock. It has been officially supported since Python 3.14, but it is a separate build, not the usual one.

### A type mistake found late

```python error
def add_tax(price):
    return price * 1.18

print(round(add_tax(100), 2))
print(add_tax("100"))
```
```text
118.0
TypeError: can't multiply sequence by non-int of type 'float'
```

In Java this call would not compile. In Python the first line of output appears before the error. Type hints help here: see [Data Types](08-data-types.md).

## Python, JavaScript or Java?

| You want to build | I would start with *(opinion)* |
|---|---|
| A page in the browser | JavaScript |
| A script that cleans 200 files | Python |
| A machine learning model | Python |
| A web backend | The one your team knows best. All three work well |

## Common mistakes
- **"Python is slow, so it is useless."** First measure. Often the waiting is the slow part.
- **"Python is easy, so there is nothing to learn."** The first week is easy. Large programs need care in any language *(opinion)*.
- **Writing number loops by hand** when `sum`, `max` or NumPy can do it.
- **Adding threads to make CPU work faster** in normal Python. Use processes.

## Quick practice
1. Why is Python common in machine learning although its loops are slow?
2. Do threads help a program that downloads 50 pages?
3. Name one job where JavaScript is the better choice.

<details><summary>Answers</summary>

1. The heavy work is done by libraries written in fast languages. Python only calls them.
2. Yes. The program mostly waits for the network.
3. Code that runs in the browser.

</details>

**One line to remember:** Python is quick to write and slower to run, so let fast libraries do the heavy work.

---
← [Installing Python](02-installation.md) | [Section overview](README.md) · [Quick view](notes.md) | [Input and Output](04-input-and-output.md) →
