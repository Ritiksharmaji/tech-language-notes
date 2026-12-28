# Classes and Objects
**Source:** https://www.geeksforgeeks.org/python/python-classes-and-objects/

> Notes are in my own words, with my own examples.

A **class** describes a kind of thing. An **object** is one thing of that kind, with its own data.

> **The rule:** `class Name:` makes the plan, and `Name(...)` makes an object from it.

```python
class Student:
    school = "Hill View"            # class attribute: one, shared

    def __init__(self, name):
        self.name = name            # instance attribute: one per object


asha = Student("Asha")
ravi = Student("Ravi")
print(asha.name, "-", asha.school)
print(ravi.name, "-", ravi.school)
```
```text
Asha - Hill View
Ravi - Hill View
```

Class names use `CapWords`: `Student`, `OrderItem`.

## Class attribute or instance attribute?

| | Class attribute | Instance attribute |
|---|---|---|
| Where you write it | In the class, outside methods | `self.x = ...`, usually in `__init__` |
| How many copies | One, shared by all objects | One for each object |
| Use it for | Values that are the same for all | Values that differ |
| Java name | `static` field | normal field |

**How Python finds `asha.school`:** first it looks in the object, then in the class.

So assigning through the object does **not** change the class. It makes a new attribute in that one object:

```python
class Student:
    school = "Hill View"


asha, ravi = Student(), Student()

asha.school = "Lake Side"       # only asha
print(asha.school, "|", ravi.school)

Student.school = "New Town"     # the shared one
print(asha.school, "|", ravi.school)
```
```text
Lake Side | Hill View
Lake Side | New Town
```

### The shared list problem
A list in the class is **one list for all objects**:

```python
class Cart:
    items = []                  # wrong: shared

    def add(self, item):
        self.items.append(item)


a, b = Cart(), Cart()
a.add("pen")
print(b.items)
```
```text
['pen']
```

`b` never bought a pen. Fix it: write `self.items = []` inside `__init__`.

## Three kinds of methods

| Kind | First parameter | Knows | Use it for |
|---|---|---|---|
| Instance method | `self` | The object | Most methods |
| `@classmethod` | `cls` (the class) | The class | Other ways to make an object |
| `@staticmethod` | nothing | Nothing | A helper that belongs here by topic |

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    def show(self):
        return f"{self.celsius} C"

    @classmethod
    def from_fahrenheit(cls, value):
        return cls((value - 32) * 5 / 9)

    @staticmethod
    def is_valid(celsius):
        return celsius >= -273.15


print(Temperature(30).show())
print(Temperature.from_fahrenheit(212).show())
print(Temperature.is_valid(-300))
```
```text
30 C
100.0 C
False
```

The `@` line is a [decorator](../02-functions/12-decorators.md): it changes how the function below it works.

## Dunder methods: how objects work with Python
**Dunder** means "double underscore". You write these methods, and Python calls them for you.

| You write | Python calls |
|---|---|
| `print(x)`, `str(x)` | `x.__str__()` |
| `x` in the console, or inside a list | `x.__repr__()` |
| `x == y` | `x.__eq__(y)` |
| `len(x)` | `x.__len__()` |
| `item in x` | `x.__contains__(item)` |
| `x[0]` | `x.__getitem__(0)` |

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"{self.title} ({self.pages} pages)"

    def __repr__(self):
        return f"Book({self.title!r}, {self.pages})"

    def __eq__(self, other):
        if not isinstance(other, Book):
            return NotImplemented
        return self.title == other.title

    def __len__(self):
        return self.pages


book = Book("Rivers", 120)
print(book)
print([book])
print(book == Book("Rivers", 90), len(book))
```
```text
Rivers (120 pages)
[Book('Rivers', 120)]
True 120
```

- `__str__` is for users, `__repr__` is for programmers. If you write only one, write `__repr__`: `print` uses it too.
- `!r` in an f-string shows the value with its quotes.
- Without `__eq__`, two objects are equal only when they are **the same object**.

`+`, `<` and other operators are on the [Polymorphism](05-polymorphism.md) page.

## Less typing with `@dataclass`
If a class mostly stores data, `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you.

```python
from dataclasses import dataclass, field


@dataclass
class Order:
    customer: str
    total: int = 0
    items: list = field(default_factory=list)


one = Order("Neha", 250)
two = Order("Neha", 250)
one.items.append("tea")
print(one)
print(one == two)
```
```text
Order(customer='Neha', total=250, items=['tea'])
False
```

- `customer: str` is a **type hint**. It is needed here, but Python does not check the type.
- `default_factory=list` makes a new list for each object. A plain `= []` is refused with a `ValueError`.
- `@dataclass(frozen=True)` makes objects that cannot be changed.

## Objects can change while the program runs

| Action | Code |
|---|---|
| Add or change an attribute | `asha.age = 15` |
| Delete an attribute | `del asha.age` |
| Check for an attribute | `hasattr(asha, "age")` |
| Read, with a fallback | `getattr(asha, "age", 0)` |
| See all the object's own data | `vars(asha)` |

This is like JavaScript objects. In Java the fields are fixed.

## Common mistakes
- A list or dictionary as a class attribute. All objects share it.
- Forgetting the brackets: `x = Student` gives you the class, not an object.
- A spelling mistake when you **assign**: `asha.nmae = "A"` gives no error, only a new attribute.
- Reading an attribute that is not there:

```python error
class Student:
    pass


print(Student().age)
```
```text
AttributeError: 'Student' object has no attribute 'age'
```

- Writing `__eq__` and then using the object in a set: `TypeError: unhashable type`. Python removes the default hash when you define `__eq__`. A frozen dataclass solves this.

## Quick practice
1. `Dog.legs = 4` is a class attribute. After `rex.legs = 3`, what is `Dog.legs`?
2. Which decorator do you use for `User.from_json(text)`?
3. Which method does `print(obj)` try first?

<details><summary>Answers</summary>

1. Still 4. Only `rex` got its own `legs`.
2. `@classmethod`, because it makes a new object of the class.
3. `__str__`. If you did not write it, `__repr__` is used.

</details>

**One line to remember:** the class holds what is shared, and `self` holds what belongs to one object.

---
← [OOP Overview](01-oop-concepts.md) | [Section overview](README.md) · [Quick view](notes.md) | [Constructors](03-constructors.md) →
