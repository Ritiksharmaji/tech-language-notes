# Practice Questions and Solutions

> Questions, data and solutions are my own. They follow the topics of sections 01 to 08.

Here are 32 questions, from easy to hard, in the order of the sections.

> **The rule:** write your own program first. Open the solution only after you have tried for ten minutes.

There is often more than one good answer. If your output is the same and you can explain your code, it is right.

| Part | Questions | Section to read |
|---|---|---|
| Basics | 1-4 | [01](../01-basics/README.md) |
| Functions | 5-8 | [02](../02-functions/README.md) |
| Data structures | 9-14 | [03](../03-data-structures/README.md) |
| OOP | 15-18 | [04](../04-oop/README.md) |
| Exception handling | 19-21 | [05](../05-exception-handling/README.md) |
| File handling | 22-25 | [06](../06-file-handling/README.md) |
| Databases | 26-28 | [07](../07-databases/README.md) |
| Packages and libraries | 29-32 | [08](../08-packages-and-libraries/README.md) |

Level: **E** = easy, **M** = medium, **H** = hard.

## Part 1: Basics

### 1. Split the bill (E)
Ask for the bill amount and the number of friends. Print what each one pays, with 2 decimals.

<details><summary>Solution</summary>

```python stdin:950|4
bill = float(input("Bill: "))
friends = int(input("Friends: "))
print(f"Each pays {bill / friends:.2f}")
```
```text
Bill: 950
Friends: 4
Each pays 237.50
```

`input()` always gives text, so `float` and `int` are needed.

</details>

### 2. Ticket price (E)
Children under 5 travel free. Age 5 to 11 pays 20, age 60 and more pays 25, all others pay 40. Print the price for the ages 3, 11, 12 and 60.

<details><summary>Solution</summary>

```python
for age in [3, 11, 12, 60]:
    if age < 5:
        price = 0
    elif age < 12:
        price = 20
    elif age >= 60:
        price = 25
    else:
        price = 40
    print(age, price)
```
```text
3 0
11 20
12 40
60 25
```

The first true test wins, so the second test does not need `age >= 5`.

</details>

### 3. Add the digits (M)
Add all digits of `90417` without turning the number into text.

<details><summary>Solution</summary>

```python
number = 90417
total = 0
while number > 0:
    total += number % 10
    number //= 10
print(total)
```
```text
21
```

`% 10` gives the last digit. `// 10` cuts it off.

</details>

### 4. Prime numbers (M)
A **prime** number can be divided only by 1 and itself. Print all primes from 2 to 30.

<details><summary>Solution</summary>

```python
for n in range(2, 31):
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            break
    else:
        print(n, end=" ")
print()
```
```text
2 3 5 7 11 13 17 19 23 29
```

The `else` of a loop runs only if there was no `break`. It is enough to test up to the square root of `n`.

</details>

## Part 2: Functions

### 5. Greeting with a default (E)
Write `greet(name, word="Hello")`. Call it once with one value and once with `word="Namaste"`.

<details><summary>Solution</summary>

```python
def greet(name, word="Hello"):
    return f"{word}, {name}!"


print(greet("Kabir"))
print(greet("Isha", word="Namaste"))
```
```text
Hello, Kabir!
Namaste, Isha!
```

</details>

### 6. Average of any amount (E)
Write `average(*numbers)`. With no numbers it returns `None`.

<details><summary>Solution</summary>

```python
def average(*numbers):
    if not numbers:
        return None
    return sum(numbers) / len(numbers)


print(average(4, 8, 9))
print(average())
```
```text
7.0
None
```

`numbers` is a tuple. An empty tuple counts as false.

</details>

### 7. Flat list with recursion (M)
Turn `[1, [2, [3, 4]], 5]` into `[1, 2, 3, 4, 5]`. It must work for any depth.

<details><summary>Solution</summary>

```python
def flatten(items):
    flat = []
    for item in items:
        if isinstance(item, list):
            flat.extend(flatten(item))
        else:
            flat.append(item)
    return flat


print(flatten([1, [2, [3, 4]], 5]))
```
```text
[1, 2, 3, 4, 5]
```

A list inside calls the same function again. A normal item stops there.

</details>

### 8. A decorator that counts calls (H)
Write `@count_calls`. After each call, `function.calls` holds the number of calls so far.

<details><summary>Solution</summary>

```python
from functools import wraps


def count_calls(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)

    wrapper.calls = 0
    return wrapper


@count_calls
def add(a, b):
    return a + b


print(add(2, 3), add(b=1, a=1))
print(add.calls, add.__name__)
```
```text
5 2
2 add
```

A function is an object, so it can carry its own value `calls`. `wraps` keeps the old name `add`.

</details>

## Part 3: Data structures

### 9. Same forwards and backwards (E)
Check if a text reads the same from both sides. Ignore spaces, signs and capital letters. Test `"Never odd or even"` and `"Python"`.

<details><summary>Solution</summary>

```python
def is_palindrome(text):
    letters = [c.lower() for c in text if c.isalnum()]
    return letters == letters[::-1]


print(is_palindrome("Never odd or even"))
print(is_palindrome("Python"))
```
```text
True
False
```

</details>

### 10. Common friends (E)
Two lists of friends are given. Print the names that are in both, sorted.

<details><summary>Solution</summary>

```python
asha = ["Dev", "Ravi", "Zoya", "Isha"]
kabir = ["Isha", "Meera", "Dev"]
print(sorted(set(asha) & set(kabir)))
```
```text
['Dev', 'Isha']
```

</details>

### 11. Top scorers (M)
Sort by marks, highest first. With equal marks, sort by name.

<details><summary>Solution</summary>

```python
marks = {"Zoya": 88, "Ravi": 72, "Asha": 88, "Dev": 95}
ranked = sorted(marks.items(), key=lambda pair: (-pair[1], pair[0]))
for place, (name, score) in enumerate(ranked, start=1):
    print(place, name, score)
```
```text
1 Dev 95
2 Asha 88
3 Zoya 88
4 Ravi 72
```

</details>

### 12. Group by first letter (M)
Group `["pen", "bag", "pin", "book", "cup"]` by the first letter.

<details><summary>Solution</summary>

```python
from collections import defaultdict

groups = defaultdict(list)
for word in ["pen", "bag", "pin", "book", "cup"]:
    groups[word[0]].append(word)
print(dict(groups))
```
```text
{'p': ['pen', 'pin'], 'b': ['bag', 'book'], 'c': ['cup']}
```

</details>

### 13. Two numbers with a given sum (M)
Find the positions of the two numbers that add up to 15 in `[4, 9, 2, 11, 7]`. Go through the list only once.

<details><summary>Solution</summary>

```python
def find_pair(numbers, target):
    seen = {}
    for i, n in enumerate(numbers):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i
    return None


print(find_pair([4, 9, 2, 11, 7], 15))
print(find_pair([1, 2], 50))
```
```text
(0, 3)
None
```

The dict remembers each number and its position. Looking in a dict is fast, so no second loop is needed.

</details>

### 14. Are the brackets correct? (H)
Check `()`, `[]` and `{}`. `"{[()]}"` is correct. `"(]"`, `"(("` and `")"` are not.

<details><summary>Solution</summary>

```python
def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in pairs.values():
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack


for text in ["{[()]}", "(]", "((", ")"]:
    print(text, is_balanced(text))
```
```text
{[()]} True
(] False
(( False
) False
```

A list works as a stack: the bracket opened last must close first. At the end nothing may be left.

</details>

## Part 4: OOP

### 15. A bank account (E)
Write a class `Account` with an owner, a balance that starts at 0, and `deposit(amount)`. `print(account)` must show the owner and the balance.

<details><summary>Solution</summary>

```python
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def __str__(self):
        return f"{self.owner}: {self.balance}"


account = Account("Meera")
account.deposit(500)
account.deposit(250)
print(account)
```
```text
Meera: 750
```

</details>

### 16. Shapes (M)
Make an abstract class `Shape` with the method `area()`. Add `Square` and `Circle`. Print the area of each in one loop.

<details><summary>Solution</summary>

```python
from abc import ABC, abstractmethod
from math import pi


class Shape(ABC):
    @abstractmethod
    def area(self):
        ...


class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return pi * self.radius ** 2


for shape in [Square(3), Circle(2)]:
    print(type(shape).__name__, round(shape.area(), 2))
```
```text
Square 9
Circle 12.57
```

The loop does not ask which shape it has. Each class has its own `area`.

</details>

### 17. A safe temperature (M)
Write a class with a property `celsius`. A value below -273.15 must give a `ValueError`. Add a read-only property `fahrenheit`.

<details><summary>Solution</summary>

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("too cold")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32


t = Temperature(25)
print(t.fahrenheit)
t.celsius = 100
print(t.fahrenheit)
try:
    t.celsius = -300
except ValueError as error:
    print("Error:", error)
```
```text
77.0
212.0
Error: too cold
```

`self.celsius = celsius` in `__init__` also goes through the setter, so the first value is checked too.

</details>

### 18. Your own iterator (H)
Write a class `Countdown(start)` that works in a `for` loop and counts down to 1. Looping over the same object twice must work.

<details><summary>Solution</summary>

```python
class Countdown:
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        n = self.start
        while n > 0:
            yield n
            n -= 1


c = Countdown(3)
print(list(c))
print(list(c))
```
```text
[3, 2, 1]
[3, 2, 1]
```

`yield` gives one value and waits. Each loop calls `__iter__` again and gets a fresh counter, so the second loop works.

</details>

## Part 5: Exception handling

### 19. Safe division (E)
Write `divide(a, b)`. It returns `None` when `b` is 0.

<details><summary>Solution</summary>

```python
def divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None


print(divide(9, 2))
print(divide(9, 0))
```
```text
4.5
None
```

</details>

### 20. Ask again (M)
Ask for an age until the user types a whole number.

<details><summary>Solution</summary>

```python stdin:ten||21
while True:
    try:
        age = int(input("Age: "))
        break
    except ValueError:
        print("Please type a whole number.")
print("Next year:", age + 1)
```
```text
Age: ten
Please type a whole number.
Age: 
Please type a whole number.
Age: 21
Next year: 22
```

Here the user typed `ten`, then only pressed Enter, then `21`.

</details>

### 21. Your own exception (H)
Write `withdraw(balance, amount)`. If the money is not enough, raise your own `NotEnoughMoney`, which knows how much is missing.

<details><summary>Solution</summary>

```python
class NotEnoughMoney(Exception):
    def __init__(self, missing):
        super().__init__(f"{missing} more needed")
        self.missing = missing


def withdraw(balance, amount):
    if amount > balance:
        raise NotEnoughMoney(amount - balance)
    return balance - amount


print(withdraw(500, 200))
try:
    withdraw(300, 450)
except NotEnoughMoney as error:
    print("Failed:", error)
    print(error.missing)
```
```text
300
Failed: 150 more needed
150
```

</details>

## Part 6: File handling

### 22. Write and count (E)
Write three lines to `todo.txt`. Then read the file and print each line with its number.

<details><summary>Solution</summary>

```python
with open("todo.txt", "w", encoding="utf-8") as file:
    file.write("buy milk\ncall Dev\npay rent\n")

with open("todo.txt", encoding="utf-8") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.rstrip())
```
```text
1 buy milk
2 call Dev
3 pay rent
```

`rstrip()` removes the line end. Without it you see empty lines between the rows.

</details>

### 23. Only the errors (M)
Make a small log file. Copy only the lines that start with `ERROR` to `errors.txt`.

<details><summary>Solution</summary>

```python
from pathlib import Path

Path("app.log").write_text(
    "INFO start\nERROR no disk\nINFO retry\nERROR no network\n", encoding="utf-8"
)

with (
    open("app.log", encoding="utf-8") as source,
    open("errors.txt", "w", encoding="utf-8") as target,
):
    for line in source:
        if line.startswith("ERROR"):
            target.write(line)

print(Path("errors.txt").read_text(encoding="utf-8"), end="")
```
```text
ERROR no disk
ERROR no network
```

The loop reads one line at a time, so it also works for a very big file.

</details>

### 24. Total from a CSV file (M)
A **CSV** file is a table as text, with commas between the values. Make one with `item,price,qty` and print the total cost.

<details><summary>Solution</summary>

```python
import csv

rows = [["item", "price", "qty"], ["pen", 10, 3], ["bag, big", 700, 1]]
with open("sales.csv", "w", newline="", encoding="utf-8") as file:
    csv.writer(file).writerows(rows)

total = 0
with open("sales.csv", newline="", encoding="utf-8") as file:
    for row in csv.DictReader(file):
        total += int(row["price"]) * int(row["qty"])
print(total)
```
```text
730
```

Do not use `line.split(",")` here. The name `bag, big` has a comma inside, and the `csv` module handles it.

</details>

### 25. Count files by type (H)
Make a folder `docs` with some files and a folder inside it. Count the files for each ending, in all inner folders too.

<details><summary>Solution</summary>

```python
from collections import Counter
from pathlib import Path

for name in ["docs/a.txt", "docs/b.txt", "docs/old/c.txt", "docs/old/d.md"]:
    path = Path(name)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.touch()

count = Counter(p.suffix for p in Path("docs").rglob("*") if p.is_file())
for suffix, number in count.most_common():
    print(suffix, number)
```
```text
.txt 3
.md 1
```

`rglob("*")` walks through all inner folders. `is_file()` skips the folders themselves.

</details>

## Part 7: Databases
These use `sqlite3`, a small database that comes with Python. `":memory:"` means: keep it in memory, no file and no server.

### 26. First table (E)
Make a table `books` with a title and a price. Add three books. Print those that cost less than 400, cheapest first.

<details><summary>Solution</summary>

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE books (title TEXT, price INTEGER)")
    db.executemany(
        "INSERT INTO books VALUES (?, ?)",
        [("Rivers", 350), ("Stars", 500), ("Trees", 200)],
    )
    query = "SELECT title, price FROM books WHERE price < ? ORDER BY price"
    for title, price in db.execute(query, (400,)):
        print(title, price)
```
```text
Trees 200
Rivers 350
```

`closing` closes the connection at the end. `(400,)` is a tuple with one value, so the comma is needed.

</details>

### 27. Safe search (M)
A user types a name. Search for it so that the text `' OR '1'='1` finds nothing. Show also what goes wrong with an f-string.

<details><summary>Solution</summary>

```python
import sqlite3
from contextlib import closing

typed = "' OR '1'='1"

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE users (name TEXT)")
    db.executemany("INSERT INTO users VALUES (?)", [("Isha",), ("Dev",)])

    bad = db.execute(f"SELECT name FROM users WHERE name = '{typed}'")
    print("f-string:", bad.fetchall())

    good = db.execute("SELECT name FROM users WHERE name = ?", (typed,))
    print("with ?:", good.fetchall())
```
```text
f-string: [('Isha',), ('Dev',)]
with ?: []
```

With the f-string the typed text became part of the SQL and showed all users. This attack is called **SQL injection**. With `?` the text stays a value.

</details>

### 28. All or nothing (H)
Move 700 from Asha (500) to Ravi (100). The balance may not go below 0. If one step fails, no step may stay.

<details><summary>Solution</summary>

```python
import sqlite3
from contextlib import closing


def move(db, sender, receiver, amount):
    change = "UPDATE accounts SET balance = balance + ? WHERE name = ?"
    try:
        with db:
            db.execute(change, (amount, receiver))
            db.execute(change, (-amount, sender))
        return "done"
    except sqlite3.IntegrityError as error:
        return f"cancelled: {error}"


with closing(sqlite3.connect(":memory:")) as db:
    with db:
        db.execute(
            "CREATE TABLE accounts (name TEXT, balance INTEGER CHECK (balance >= 0))"
        )
        db.executemany(
            "INSERT INTO accounts VALUES (?, ?)", [("Asha", 500), ("Ravi", 100)]
        )
    print(move(db, "Asha", "Ravi", 700))
    print(db.execute("SELECT * FROM accounts").fetchall())
    print(move(db, "Asha", "Ravi", 200))
    print(db.execute("SELECT * FROM accounts").fetchall())
```
```text
cancelled: CHECK constraint failed: balance >= 0
[('Asha', 500), ('Ravi', 100)]
done
[('Asha', 300), ('Ravi', 300)]
```

`with db:` is one **transaction**: it saves everything at the end, or takes everything back after an error. Ravi's 700 was added first and then taken back. `with db:` does not close the connection; `closing` does.

</details>

## Part 8: Packages and libraries

### 29. Days until an event (E)
How many days are there from 1 March 2027 to 15 August 2027? Which weekday is the second date?

<details><summary>Solution</summary>

```python
from datetime import date

start = date(2027, 3, 1)
end = date(2027, 8, 15)
print((end - start).days)
print(end.strftime("%A"))
```
```text
167
Sunday
```

</details>

### 30. Your own module (E)
Put `to_km(miles)` in the file `convert.py`. Import it in another program. The test line in `convert.py` must not run on import.

<details><summary>Solution</summary>

The file `convert.py`:

```python
# file: convert.py
def to_km(miles):
    return miles * 1.609344


if __name__ == "__main__":
    print("test:", to_km(1))
```

The program next to it:

```python
from convert import to_km

print(round(to_km(26.2), 1))
```
```text
42.2
```

`__name__` is `"__main__"` only in the file you start yourself.

</details>

### 31. Your own package (M)
Make a package `shop` with two modules: `prices.py` (a dict of prices) and `bill.py` (a function `total(items)`). `from shop import total` must work.

<details><summary>Solution</summary>

```python
# file: shop/prices.py
PRICES = {"tea": 40, "rice": 90}
```

```python
# file: shop/bill.py
from .prices import PRICES


def total(items):
    return sum(PRICES[item] for item in items)
```

```python
# file: shop/__init__.py
from .bill import total
```

The program next to the folder `shop`:

```python
from shop import total

print(total(["tea", "rice", "tea"]))
```
```text
170
```

The dot in `.prices` means "from this same package".

</details>

### 32. The shortest way (H)
Roads with their length are given. Find the shortest distance from `A` to every town. Use `heapq`.

<details><summary>Solution</summary>

```python
import heapq


def shortest(roads, start):
    best = {}
    waiting = [(0, start)]
    while waiting:
        distance, town = heapq.heappop(waiting)
        if town in best:
            continue
        best[town] = distance
        for neighbour, length in roads[town].items():
            if neighbour not in best:
                heapq.heappush(waiting, (distance + length, neighbour))
    return best


roads = {
    "A": {"B": 7, "C": 2},
    "B": {"A": 7, "C": 3, "D": 4},
    "C": {"A": 2, "B": 3, "D": 9},
    "D": {"B": 4, "C": 9},
}
print(shortest(roads, "A"))
```
```text
{'A': 0, 'C': 2, 'B': 5, 'D': 9}
```

The heap always gives the nearest town that is still open, so its distance is final. From A to B the way over C (2 + 3) is shorter than the direct road (7). This method is called **Dijkstra's algorithm**.

</details>

## What next?
- Change one thing in each program: other data, one more rule, a better message.
- Write one old solution again after a week, without looking.

**One line to remember:** reading code feels easy, but you learn it by writing it.

---
← [All sections](../README.md) | [Section overview](README.md) | [All sections](../README.md) →
