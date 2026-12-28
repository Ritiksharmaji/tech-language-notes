# Python with MySQL
**Source:** https://www.geeksforgeeks.org/python/python-mysql/

> Notes are in my own words, with my own examples.

Python talks to a MySQL server through a **connector**: a package that sends your SQL and brings back the rows.

> **The rule:** connect → make a cursor → `execute(sql, values)` → `commit()` for changes or `fetch...()` for rows → close.

A **cursor** is the object that runs SQL and walks over the result.

> **How this page was tested:** the MySQL blocks were **not run against a MySQL server**, because none was available. So they have no output here. The [SQLite version](#the-same-steps-you-can-run-now) of the same steps was run, and its output is real.

## Install and connect

```bash
python3 -m pip install mysql-connector-python
```

**Version note:** with mysql-connector-python 26.10.0, `import mysql.connector` failed on Python 3.15.2 (`module 'ssl' has no attribute 'PROTOCOL_TLSv1'`). The same version could be imported on Python 3.14. If you see this error, use 3.14 or a newer connector.

Never write a real password in the code. Read it from an **environment variable** (a value set outside the program), like `process.env` in Node.js.

```python no-run
# file: db.py
import os
import mysql.connector


def connect():
    return mysql.connector.connect(
        host=os.environ.get("DB_HOST", "localhost"),
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        database="shop",
    )
```

The database must already exist: run `CREATE DATABASE shop;` once in the MySQL client.

## Create a table

```python no-run
from db import connect

with connect() as conn, conn.cursor() as cur:
    cur.execute("""
        CREATE TABLE IF NOT EXISTS items (
            id    INT AUTO_INCREMENT PRIMARY KEY,
            name  VARCHAR(50) NOT NULL,
            price INT NOT NULL
        )
    """)
```

At the end of `with`, the cursor and the connection are closed.

## Insert, and save with `commit`

```python no-run
from db import connect

with connect() as conn, conn.cursor() as cur:
    cur.execute("INSERT INTO items (name, price) VALUES (%s, %s)", ("pen", 10))
    print("new id:", cur.lastrowid)

    rows = [("notebook", 60), ("bag", 900)]
    cur.executemany("INSERT INTO items (name, price) VALUES (%s, %s)", rows)
    print("rows added:", cur.rowcount)

    conn.commit()
```

**No `commit()` = nothing is saved.** In this connector, autocommit is off by default, and leaving `with` closes the connection without a commit.

## Read rows

| Method | Gives |
|---|---|
| `cur.fetchone()` | One row as a tuple, or `None` |
| `cur.fetchmany(5)` | A list of up to 5 rows |
| `cur.fetchall()` | A list of all remaining rows |
| `for row in cur:` | One row at a time |

```python no-run
from db import connect

with connect() as conn, conn.cursor(dictionary=True) as cur:
    cur.execute("SELECT name, price FROM items WHERE price < %s", (100,))
    for row in cur:
        print(row["name"], row["price"])
```

`dictionary=True` gives each row as a dictionary. Without it, a row is a tuple.

## Update and delete

```python no-run
from db import connect

with connect() as conn, conn.cursor() as cur:
    cur.execute("UPDATE items SET price = %s WHERE name = %s", (12, "pen"))
    cur.execute("DELETE FROM items WHERE name = %s", ("bag",))
    conn.commit()
```

Without `WHERE`, **every** row is changed or deleted.

## Values go in separately: `%s`
Never build SQL with an f-string or `+`. A user can type SQL into the value. This attack is called **SQL injection**.

| Code | Safe? | Why |
|---|---|---|
| `execute("... name = %s", (name,))` | Yes | The value is sent as data |
| `execute(f"... name = '{name}'")` | **No** | The value becomes part of the SQL |
| `execute("... name = '%s'" % name)` | **No** | This is also text joining |

- Always `%s`, also for numbers. Do not put quotes around it.
- One value still needs a tuple: `(name,)` with a comma.
- `%s` is only for values, not for table or column names.

You can see the attack in the SQLite example below.

## Transactions: all or nothing
A **transaction** is a group of changes. Either all of them are saved, or none.

```python no-run
import mysql.connector
from db import connect

conn = connect()
cur = conn.cursor()
try:
    cur.execute("UPDATE accounts SET money = money - %s WHERE id = %s", (100, 1))
    cur.execute("UPDATE accounts SET money = money + %s WHERE id = %s", (100, 2))
    conn.commit()
except mysql.connector.Error as error:
    conn.rollback()
    print("Nothing was changed:", error)
finally:
    cur.close()
    conn.close()
```

`commit()` saves the group. `rollback()` cancels it. In real code the money check also belongs here, for example a `CHECK` rule in the table.

## The same steps you can run now
**SQLite** is a small database in one file. It needs no server and comes with Python. The steps are the same.

| | MySQL connector | `sqlite3` |
|---|---|---|
| Install | `pip install` + a server | Nothing |
| Connect | host, user, password | A file name |
| Placeholder | `%s` | `?` |
| Auto number | `INT AUTO_INCREMENT PRIMARY KEY` | `INTEGER PRIMARY KEY` |
| `with conn:` at the end | Closes, does **not** commit | Commits or rolls back, does **not** close |

### Create, insert, read, update, delete

```python
import sqlite3

conn = sqlite3.connect("shop.db")
cur = conn.cursor()
cur.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, price INTEGER)")

cur.execute("INSERT INTO items (name, price) VALUES (?, ?)", ("pen", 10))
print("new id:", cur.lastrowid)
cur.executemany("INSERT INTO items (name, price) VALUES (?, ?)",
                [("notebook", 60), ("bag", 900)])
print("rows added:", cur.rowcount)

cur.execute("UPDATE items SET price = ? WHERE name = ?", (12, "pen"))
cur.execute("DELETE FROM items WHERE name = ?", ("bag",))
conn.commit()

cur.execute("SELECT name, price FROM items WHERE price < ?", (100,))
print(cur.fetchall())
conn.close()
```
```text
new id: 1
rows added: 2
[('pen', 12), ('notebook', 60)]
```

### Why placeholders matter

```python
import sqlite3

conn = sqlite3.connect("shop.db")
typed = "x' OR '1'='1"

bad = conn.execute(f"SELECT name FROM items WHERE name = '{typed}'")
print("f-string:   ", bad.fetchall())

good = conn.execute("SELECT name FROM items WHERE name = ?", (typed,))
print("placeholder:", good.fetchall())
conn.close()
```
```text
f-string:    [('pen',), ('notebook',)]
placeholder: []
```

With the f-string, the typed text changed the question, and **all** rows came back.

### A transaction that fails

```python
import sqlite3

conn = sqlite3.connect(":memory:")      # a database in memory only
conn.execute("CREATE TABLE accounts (id INTEGER PRIMARY KEY, money INTEGER CHECK (money >= 0))")
conn.executemany("INSERT INTO accounts VALUES (?, ?)", [(1, 50), (2, 0)])
conn.commit()

try:
    conn.execute("UPDATE accounts SET money = money + 100 WHERE id = 2")
    conn.execute("UPDATE accounts SET money = money - 100 WHERE id = 1")
    conn.commit()
except sqlite3.IntegrityError as error:
    conn.rollback()
    print("Cancelled:", error)

print(conn.execute("SELECT * FROM accounts").fetchall())
conn.close()
```
```text
Cancelled: CHECK constraint failed: money >= 0
[(1, 50), (2, 0)]
```

Account 2 already had its 100, but `rollback` took it back.

## Common mistakes
- Forgetting `commit()`. The program shows no error, but the rows are not there next time.
- Forgetting the comma in `(name,)`. `(name)` is only a string.
- Using `?` with the MySQL connector's normal cursor, or `%s` with `sqlite3` (`near "%": syntax error`).
- No server running: the MySQL connector gives error `2003: Can't connect to MySQL server on ...`.
- Putting the password in the code and pushing it to GitHub.

## Quick practice
1. You inserted a row, but after a restart it is gone. What did you forget?
2. Write a safe query for `email` with the MySQL connector.
3. Which method takes back a half-finished group of changes?

<details><summary>Answers</summary>

1. `conn.commit()`
2. `cur.execute("SELECT * FROM users WHERE email = %s", (email,))`
3. `conn.rollback()`

</details>

**One line to remember:** send values with `%s`, never inside the SQL text, and `commit` to save.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Python with MongoDB](02-mongodb.md) →
