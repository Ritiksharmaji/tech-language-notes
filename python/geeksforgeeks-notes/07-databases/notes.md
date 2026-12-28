# Databases — quick view
> Source topics: GeeksforGeeks Python tutorial, databases section. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Python with MySQL](01-mysql.md) | Send SQL with `%s` values, then `commit()` |
| 02 | [Python with MongoDB](02-mongodb.md) | Work with dictionaries, no SQL |

## Side by side

| Step | MySQL connector | `sqlite3` | PyMongo |
|---|---|---|---|
| Install | `mysql-connector-python` | Comes with Python | `pymongo` |
| Needs a server? | Yes | No | Yes |
| Connect | `connect(host=..., user=..., ...)` | `connect("shop.db")` | `MongoClient(uri)` |
| Placeholder | `%s` | `?` | Not needed, values are in a dictionary |
| Insert | `INSERT INTO ...` | `INSERT INTO ...` | `insert_one({...})` |
| Read | `SELECT` + `fetchall()` | `SELECT` + `fetchall()` | `find({...})` |
| Change | `UPDATE ... WHERE` | `UPDATE ... WHERE` | `update_one(filter, {"$set": ...})` |
| Delete | `DELETE ... WHERE` | `DELETE ... WHERE` | `delete_one(filter)` |
| Save | `conn.commit()` | `conn.commit()` | Saved at once |

The MySQL code on the topic page was not run against a server. The SQLite and MongoDB code was run.

## SQL in ten lines

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER)")
conn.executemany("INSERT INTO tasks (title, done) VALUES (?, ?)",
                 [("wash", 1), ("cook", 0)])
conn.commit()

for title, in conn.execute("SELECT title FROM tasks WHERE done = ?", (0,)):
    print(title)
conn.close()
```
```text
cook
```

## Safe values

| Code | Safe? |
|---|---|
| `execute("... = %s", (value,))` | Yes |
| `execute(f"... = '{value}'")` | **No**: SQL injection |

## Transactions
- `commit()` = save all changes of the group.
- `rollback()` = cancel all of them.
- `with conn:` commits in `sqlite3`, but only **closes** in the MySQL connector.

## MongoDB operators

| Filter | | Update | |
|---|---|---|---|
| `$gt`, `$gte` | more than, or equal | `$set` | set a field |
| `$lt`, `$lte` | less than, or equal | `$inc` | add a number |
| `$in` | one of a list | `$push` | add to a list |
| `$or` | one is true | `$unset` | remove a field |

## Mistakes to avoid
- No `commit()`: the rows are lost.
- `(name)` in place of `(name,)`.
- A password in the code. Use an environment variable.
- `UPDATE`, `DELETE` or `delete_many({})` with no condition: everything is hit.
- A MongoDB update with no `$` operator.

## Practice
1. What is a cursor?
2. Which placeholder does the MySQL connector use? And `sqlite3`?
3. Why is an f-string dangerous in SQL?
4. What does `fetchone()` give when there are no rows?
5. When do you call `rollback()`?
6. Where should the password be?
7. What is a MongoDB document in Python?
8. What does `upsert=True` do?
9. How do you get the 3 highest marks with PyMongo?
10. Which of the three needs no server?

<details><summary>Answers</summary>

1. The object that runs a query and walks over the result.
2. `%s`, and `?`.
3. The user's text can change the SQL itself.
4. `None`.
5. When one change of a group fails.
6. In an environment variable, not in the code.
7. A dictionary.
8. Updates the document, or inserts it if nothing matches.
9. `find().sort("marks", -1).limit(3)`
10. SQLite.

</details>
