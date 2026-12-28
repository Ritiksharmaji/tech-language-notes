# Python — the whole tutorial on one page
> My own summary of the 8 sections. Full pages: [README.md](README.md).

**Python** is a language that reads almost like English. You don't compile it yourself: you write a file and run it.

```python
marks = {"Asha": 80, "Ravi": 45, "Neha": 90}

for name, mark in marks.items():
    result = "pass" if mark >= 50 else "fail"
    print(f"{name}: {result}")
```
```text
Asha: pass
Ravi: fail
Neha: pass
```

## 1. Coming from JavaScript or Java

| | JavaScript | Java | Python |
|---|---|---|---|
| Block of code | `{ }` | `{ }` | **Indentation** (4 spaces) |
| New variable | `let x = 5` | `int x = 5;` | `x = 5` |
| Nothing | `null`, `undefined` | `null` | `None` |
| And, or, not | `&&`, `\|\|`, `!` | same | `and`, `or`, `not` |
| Text with values | `` `Hi ${name}` `` | `"Hi " + name` | `f"Hi {name}"` |
| This object | `this` | `this` | `self`, written by you |
| Errors | `try / catch` | `try / catch` | `try / except` |
| Arrow function | `x => x * 2` | `x -> x * 2` | `lambda x: x * 2` |

## 2. Input is always text

```python stdin:20
age = int(input("Age: "))
print(age + 1)
```
```text
Age: 20
21
```

Without `int()`, `age + 1` is a `TypeError`. → [Input and Output](01-basics/04-input-and-output.md)

## 3. Which collection?

| | Looks like | Ordered | Can change | Repeats |
|---|---|---|---|---|
| **list** | `[1, 2]` | Yes | Yes | Yes |
| **tuple** | `(1, 2)` | Yes | **No** | Yes |
| **dict** | `{"a": 1}` | Yes, as added | Yes | Keys: no |
| **set** | `{1, 2}` | **No** | Yes | No |

| Need | Use |
|---|---|
| Count things | `Counter` |
| A default for a missing key | `defaultdict` |
| Add and remove at both ends | `deque` |
| Always take the smallest | `heapq` |
| A new list from an old one | `[x * 2 for x in nums if x > 0]` |

`b = a` does **not** copy a list. Both names mean the same list. Use `a.copy()`. → [Lists](03-data-structures/02-lists.md)

## 4. Functions

| Idea | Example |
|---|---|
| Default value | `def greet(name="friend")` |
| Any number of values | `def total(*nums)` |
| Any number of named values | `def save(**info)` |
| Change an outer variable | `global x` or `nonlocal x` |
| Add work around a function | `@decorator` |

**Trap:** never write `def add(x, items=[])`. The same list is used in every call. Write `items=None`. → [Functions](02-functions/01-functions.md)

## 5. Classes

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount


a = Account("Asha")
a.deposit(500)
print(a.owner, a.balance)
```
```text
Asha 500
```

| Idea | In one line |
|---|---|
| **Inheritance** | `class Dog(Animal)` gets everything `Animal` has |
| **Polymorphism** | Same method name, different work |
| **Encapsulation** | `_name` means "please don't touch from outside" |
| **Abstraction** | A base class says what must exist, the child writes it |

→ [OOP Overview](04-oop/01-oop-concepts.md)

## 6. Errors

| Part | Runs when |
|---|---|
| `try` | Always, first |
| `except ValueError` | That error happened |
| `else` | No error happened |
| `finally` | Always, at the end |

Catch the exact error you expect. A bare `except:` hides real mistakes. → [Exception Handling](05-exception-handling/01-exception-handling.md)

## 7. Files

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first line\n")

with open("notes.txt", encoding="utf-8") as f:
    print(f.read().strip())
```
```text
first line
```

`with` closes the file for you. `"r"` reads, `"w"` **empties the file first**, `"a"` adds at the end. → [File Handling](06-file-handling/01-file-handling.md)

## 8. Databases and packages
- Pass values separately: `execute("... WHERE id = %s", (id,))`. Never build SQL with an f-string. → [MySQL](07-databases/01-mysql.md)
- A **module** is one `.py` file. A **package** is a folder of them. → [Modules](08-packages-and-libraries/02-modules.md)
- `if __name__ == "__main__":` runs code only when the file is started, not when it is imported.

## Commands

| Command | Job |
|---|---|
| `python3 main.py` | Run a file |
| `python3 -m venv .venv` | Make a separate place for packages |
| `source .venv/bin/activate` | Use it (macOS, Linux) |
| `pip install requests` | Install a package |

## Test yourself
1. What does `input()` give you: a number or text?
2. `b = a` and `a` is a list. You add to `b`. What happens to `a`?
3. Which collection removes repeats?
4. What is wrong with `def add(x, items=[])`?
5. You open an old file with `"w"`. What happens to its text?

<details><summary>Answers</summary>

1. Text. Use `int()` or `float()`.
2. It changes too. They are the same list.
3. A set.
4. All calls share one list. Use `items=None`.
5. It is deleted at once. Use `"a"` to add.

</details>

**One line to remember:** indentation makes the blocks, names point to objects, and there is usually one simple way to do it.
