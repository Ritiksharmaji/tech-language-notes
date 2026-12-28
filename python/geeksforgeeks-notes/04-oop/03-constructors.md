# Constructors
**Source:** https://www.geeksforgeeks.org/python/constructors-in-python/

> Notes are in my own words, with my own examples.

A **constructor** is the code that runs when you make an object. In Python you write it in `__init__`.

> **The rule:** `Room(4, 5)` makes a new object and then calls `__init__(self, 4, 5)` on it.

```python
class Room:
    def __init__(self, length, width):
        print("Setting up a room")
        self.length = length
        self.width = width

    def area(self):
        return self.length * self.width


hall = Room(4, 5)
print(hall.area())
```
```text
Setting up a room
20
```

You never call `__init__` yourself here. `Room(4, 5)` does it.

## The types

| Type | Looks like | Use it when |
|---|---|---|
| No constructor | nothing written | The object needs no first values |
| Without parameters | `def __init__(self):` | Every object starts the same |
| With parameters | `def __init__(self, name):` | Each object starts with its own values |
| With default values | `def __init__(self, name, age=18):` | Some values are optional |

### Without parameters

```python
class Counter:
    def __init__(self):
        self.value = 0


clicks = Counter()
clicks.value += 1
print(clicks.value)
```
```text
1
```

### With default values

```python
class Coffee:
    def __init__(self, size, sugar=1, milk=True):
        self.size = size
        self.sugar = sugar
        self.milk = milk


print(vars(Coffee("small")))
print(vars(Coffee("large", milk=False)))
```
```text
{'size': 'small', 'sugar': 1, 'milk': True}
{'size': 'large', 'sugar': 1, 'milk': False}
```

`vars(obj)` shows the data of an object as a dictionary.

## Only one `__init__` per class
Java lets you write many constructors. Python does not: the **last** `__init__` replaces the earlier ones.

```python error
class Point:
    def __init__(self):
        self.x = 0

    def __init__(self, x):
        self.x = x


Point()
```
```text
TypeError: Point.__init__() missing 1 required positional argument: 'x'
```

Two good ways to replace many constructors:

1. **Default values**, as shown above.
2. **A class method** for each other way to build the object:

```python
class Duration:
    def __init__(self, minutes):
        self.minutes = minutes

    @classmethod
    def from_text(cls, text):
        hours, minutes = text.split(":")
        return cls(int(hours) * 60 + int(minutes))


print(Duration(45).minutes)
print(Duration.from_text("2:15").minutes)
```
```text
45
135
```

`cls` is the class itself, so `cls(...)` makes a new object.

## Check the values
The constructor is a good place to refuse wrong data. Then a wrong object never exists.

```python error
class Ticket:
    def __init__(self, price):
        if price < 0:
            raise ValueError(f"price cannot be negative: {price}")
        self.price = price


Ticket(-20)
```
```text
ValueError: price cannot be negative: -20
```

`raise` stops with an error, like `throw`. See [Exception Handling](../05-exception-handling/01-exception-handling.md).

## Parent and child constructors
If the child writes its own `__init__`, the parent's `__init__` does **not** run by itself. Call it with `super().__init__()`.

```python
class Person:
    def __init__(self, name):
        self.name = name


class Teacher(Person):
    def __init__(self, name, subject):
        super().__init__(name)
        self.subject = subject


t = Teacher("Meera", "Maths")
print(t.name, t.subject)
```
```text
Meera Maths
```

If the child has no `__init__`, the parent's one is used. More in [Inheritance](06-inheritance.md).

## `__new__` and `__del__`

| Method | When it runs | Do you write it? |
|---|---|---|
| `__new__` | Before `__init__`. It really creates the object | Almost never |
| `__init__` | Right after. It fills the object | Yes |
| `__del__` | When Python removes the object from memory | Rarely. You cannot be sure of the moment |

To close a file or a connection, use [`with`](../06-file-handling/01-file-handling.md), not `__del__`.

## Common mistakes
- **A list as a default value.** The default is made once and then shared:

```python
class Team:
    def __init__(self, members=[]):      # wrong
        self.members = members


red, blue = Team(), Team()
red.members.append("Karan")
print(blue.members)
```
```text
['Karan']
```

  Write `members=None`, and inside: `self.members = [] if members is None else members`.
- Writing `init` or `_init_`. It needs two underscores on **both** sides. With a wrong name Python says `TypeError: Room() takes no arguments`.
- Writing `length = length` without `self.`. The value is lost when `__init__` ends.
- Returning a value: `TypeError: __init__() should return None, not 'int'`.
- Forgetting `super().__init__()` in a child class. The parent's attributes are then missing.

## Quick practice
1. How many `__init__` methods can a class really have?
2. How do you make `age` optional with the value 18?
3. What is `cls` in a class method?

<details><summary>Answers</summary>

1. One. The last one wins.
2. `def __init__(self, name, age=18):`
3. The class itself, so `cls(...)` makes an object.

</details>

**One line to remember:** `__init__` does not create the object, it gives the new object its first values.

---
← [Classes and Objects](02-classes-and-objects.md) | [Section overview](README.md) · [Quick view](notes.md) | [self](04-self.md) →
