# Python with MongoDB
**Source:** https://www.geeksforgeeks.org/python/mongodb-and-python/

> Notes are in my own words, with my own examples.

**MongoDB** stores **documents**, which look like JSON. In Python a document is simply a **dictionary**. The package is **PyMongo**.

> **The rule:** client → database → collection, then `insert_one`, `find`, `update_one` or `delete_one` with dictionaries.

> **How this page was tested:** the blocks need a MongoDB server, so the automatic checker skips them. I ran all of them in order with PyMongo 4.20.3 on Python 3.15.2 and a local MongoDB 9.0.4. The outputs are from that run.

## The words

| SQL | MongoDB | In Python |
|---|---|---|
| Database | Database | `client["school"]` |
| Table | Collection | `db["students"]` |
| Row | Document | `{"name": "Asha"}` |
| Column | Field | A key of the dictionary |
| Primary key | `_id` | Made for you if you leave it out |

## Install and connect

```bash
python3 -m pip install pymongo
```

This file is used by all examples on the page:

```python no-run
# file: db.py
import os
from pymongo import MongoClient

uri = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
client = MongoClient(uri, serverSelectionTimeoutMS=3000)
db = client["notes_demo"]
students = db["students"]
```

- The **URI** is the address of the server. If it has a password, keep it in the environment variable.
- `serverSelectionTimeoutMS=3000` means: give up after 3 seconds. The default is 30.
- You do not create the database or the collection. MongoDB makes them at the first insert.

## Insert

```python no-run
from db import students

students.drop()         # start empty, only for this demo

one = students.insert_one({"_id": 1, "name": "Asha", "marks": 82, "city": "Pune"})
print(one.inserted_id)

many = students.insert_many([
    {"_id": 2, "name": "Ravi", "marks": 64, "city": "Delhi"},
    {"_id": 3, "name": "Neha", "marks": 91, "city": "Pune", "sports": ["chess"]},
])
print(many.inserted_ids)
```
```text
1
[2, 3]
```

Only Neha has `sports`. Documents in one collection may have different fields.

If you leave out `_id`, MongoDB gets an `ObjectId`, a long unique value.

## Find

```python no-run
from db import students

print(students.find_one({"name": "Ravi"}))
print(students.find_one({"name": "Zoya"}))

for s in students.find({"city": "Pune"}, {"_id": 0, "name": 1, "marks": 1}):
    print(s)
```
```text
{'_id': 2, 'name': 'Ravi', 'marks': 64, 'city': 'Delhi'}
None
{'name': 'Asha', 'marks': 82}
{'name': 'Neha', 'marks': 91}
```

- The first dictionary is the **filter**: which documents.
- The second is the **projection**: which fields. `1` = show, `0` = hide.
- `find` returns a **cursor**: an [iterator](../04-oop/09-iterators.md) that brings the documents while you loop.

### Filters

| Filter | Meaning |
|---|---|
| `{}` | All documents |
| `{"marks": {"$gt": 80}}` | More than 80 |
| `{"marks": {"$gte": 60, "$lt": 90}}` | From 60 to below 90 |
| `{"city": {"$in": ["Pune", "Goa"]}}` | One of these |
| `{"$or": [{"city": "Delhi"}, {"marks": 91}]}` | One of the two is true |
| `{"sports": "chess"}` | The list contains `"chess"` |

In the MongoDB shell you may write `$gt` without quotes. In Python the quotes are needed.

### Sort, limit, count

```python no-run
from db import students

top = students.find({}, {"_id": 0, "name": 1}).sort("marks", -1).limit(2)
print(list(top))
print(students.count_documents({"marks": {"$gt": 80}}))
```
```text
[{'name': 'Neha'}, {'name': 'Asha'}]
2
```

`-1` = from high to low, `1` = from low to high.

## Update

```python no-run
from db import students

result = students.update_one({"name": "Ravi"}, {"$set": {"marks": 70}})
print(result.matched_count, result.modified_count)

students.update_many({}, {"$inc": {"marks": 1}})
students.update_one({"name": "Neha"}, {"$push": {"sports": "tennis"}})
students.update_one({"_id": 4}, {"$set": {"name": "Karan", "marks": 55}}, upsert=True)

for s in students.find({}, {"city": 0}):
    print(s)
```
```text
1 1
{'_id': 1, 'name': 'Asha', 'marks': 83}
{'_id': 2, 'name': 'Ravi', 'marks': 71}
{'_id': 3, 'name': 'Neha', 'marks': 92, 'sports': ['chess', 'tennis']}
{'_id': 4, 'marks': 55, 'name': 'Karan'}
```

| Operator | Does |
|---|---|
| `$set` | Sets a field |
| `$unset` | Removes a field |
| `$inc` | Adds a number |
| `$push` | Adds a value to a list |

`upsert=True` means: update it, or **insert** it if nothing matches.

## Group with `aggregate`
A **pipeline** is a list of steps. Each step gets the result of the step before.

```python no-run
from db import students

pipeline = [
    {"$match": {"city": {"$exists": True}}},
    {"$group": {"_id": "$city", "average": {"$avg": "$marks"}}},
    {"$sort": {"_id": 1}},
]
for row in students.aggregate(pipeline):
    print(row)
```
```text
{'_id': 'Delhi', 'average': 71.0}
{'_id': 'Pune', 'average': 87.5}
```

`"$city"` with a dollar means "the value of the field `city`".

## Delete

```python no-run
from db import client, students

print(students.delete_one({"name": "Karan"}).deleted_count)
print(students.delete_many({"marks": {"$lt": 80}}).deleted_count)
print(students.count_documents({}))

client.drop_database("notes_demo")      # removes the demo data
client.close()
```
```text
1
1
2
```

`delete_many({})` deletes **everything** in the collection.

## Errors

```python no-run
from pymongo.errors import DuplicateKeyError
from db import client, students

students.insert_one({"_id": 1, "name": "Asha"})
try:
    students.insert_one({"_id": 1, "name": "Bala"})
except DuplicateKeyError:
    print("This _id is already used")

client.drop_database("notes_demo")
```
```text
This _id is already used
```

If the server is not running, you get `ServerSelectionTimeoutError` at the **first real command**, not at `MongoClient(...)`.

## When to use it
- **Yes:** the documents have different fields, or data inside data (an order with its items).
- **Maybe not:** many connected tables and strict rules. SQL fits better: see [Python with MySQL](01-mysql.md).

## Common mistakes
- No operator in an update: `update_one({"_id": 1}, {"marks": 90})` gives `ValueError: update only works with $ operators`.
- JavaScript names: `insertOne` is `insert_one` in PyMongo.
- `if students:` gives a `NotImplementedError`. Write `if students is not None:`.
- Expecting `find` to return a list. Use `list(...)`. After one loop the cursor is empty.
- Using text for a real id: `{"_id": "66f..."}` finds nothing. Convert it: `ObjectId(text)`, from `bson`.

## Quick practice
1. Write a filter for marks from 50 up to and including 60.
2. What does `find_one` give when nothing matches?
3. Which operator adds 5 to `marks`?

<details><summary>Answers</summary>

1. `{"marks": {"$gte": 50, "$lte": 60}}`
2. `None`
3. `{"$inc": {"marks": 5}}`

</details>

**One line to remember:** documents, filters and updates are all plain Python dictionaries.

---
← [Python with MySQL](01-mysql.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
