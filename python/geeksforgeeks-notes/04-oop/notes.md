# Object-Oriented Programming — quick view
> Source topics: GeeksforGeeks Python tutorial, OOP section. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [OOP Overview](01-oop-concepts.md) | Class = plan, object = real thing, four main ideas |
| 02 | [Classes and Objects](02-classes-and-objects.md) | Class attributes are shared, `self.x` belongs to one object |
| 03 | [Constructors](03-constructors.md) | `__init__` gives the first values; only one per class |
| 04 | [self](04-self.md) | The object before the dot |
| 05 | [Polymorphism](05-polymorphism.md) | Same call, different work |
| 06 | [Inheritance](06-inheritance.md) | `class Child(Parent)`, `super()`, MRO |
| 07 | [Abstraction](07-abstraction.md) | `ABC` + `@abstractmethod` = a promise for the children |
| 08 | [Encapsulation](08-encapsulation.md) | `_name`, `__name`, `@property` |
| 09 | [Iterators](09-iterators.md) | `iter`, `next`, `StopIteration`, `yield` |

## Most of it in one program

```python
from abc import ABC, abstractmethod


class Worker(ABC):
    company = "Blue Kite"               # shared by all

    def __init__(self, name, pay):
        self.name = name                # one per object
        self.pay = pay                  # goes through the setter

    @property
    def pay(self):
        return self._pay

    @pay.setter
    def pay(self, value):
        if value < 0:
            raise ValueError("pay cannot be negative")
        self._pay = value

    @abstractmethod
    def task(self):
        ...

    def __str__(self):
        return f"{self.name} ({self.company}): {self.task()}"


class Driver(Worker):
    def __init__(self, name, pay, route):
        super().__init__(name, pay)
        self.route = route

    def task(self):
        return f"drives to {self.route}"


class Cook(Worker):
    def task(self):
        return "makes lunch"


for worker in [Driver("Ravi", 300, "Nashik"), Cook("Neha", 280)]:
    print(worker)
```
```text
Ravi (Blue Kite): drives to Nashik
Neha (Blue Kite): makes lunch
```

## Kinds of methods

| Kind | First parameter | Use |
|---|---|---|
| Normal | `self` | Works with one object |
| `@classmethod` | `cls` | Another way to make an object |
| `@staticmethod` | none | Helper |
| `@property` | `self` | Read like an attribute |
| `@abstractmethod` | `self` | The child must write it |

## Access

| Name | Meaning | Reachable from outside? |
|---|---|---|
| `x` | Public | Yes |
| `_x` | Inside use, by agreement | Yes |
| `__x` | Renamed to `_Class__x` | Only with the new name |
| `__x__` | Python's own methods | Yes, not renamed |

## Dunder methods

| You write | Method |
|---|---|
| `Cls(...)` | `__init__` |
| `print(x)` | `__str__`, else `__repr__` |
| `x == y` | `__eq__` |
| `x < y`, `sorted` | `__lt__` |
| `x + y` | `__add__` |
| `len(x)` | `__len__` |
| `x[i]` | `__getitem__` |
| `for a in x` | `__iter__`, `__next__` |

## Inheritance rules
- Child first, then parents from left to right: `Child.__mro__` shows the order.
- `super()` = the next class in that order.
- "Is a" → inheritance. "Has a" → keep the object in an attribute.
- `isinstance(obj, Parent)` is also true for child objects.

## Python has no...

| Missing | Use |
|---|---|
| `new` | `Cls()` |
| Many constructors | Default values, `@classmethod` |
| Method overloading | Default values, `*args` |
| Real `private` | `_name` |
| `interface` keyword | `ABC`, or duck typing |

## Mistakes to avoid
- A list as a class attribute or as a default value: all objects share it.
- No `self` in the definition: `takes 0 positional arguments but 1 was given`.
- `name` when you mean `self.name`.
- No `super().__init__()` in the child.
- A property and its stored value with the same name: endless recursion.
- `@abstractmethod` without `ABC`: nothing is checked.
- Looping twice over one iterator.

## Practice
1. What is the difference between a class and an object?
2. `Dog.count = 0` is a class attribute. Where is `self.count = 5` stored?
3. What is `obj.run(2)` in the `Class.method` form?
4. Why does `Point()` fail when the class has two `__init__` methods, and the last one needs `x`?
5. What is duck typing?
6. `class D(B, C)`: both have `go()`. Which one runs?
7. When does an abstract class give its error?
8. What does `__pin` become in class `Card`?
9. How do you make a read-only attribute?
10. What does `yield` do?

<details><summary>Answers</summary>

1. The class is the plan, the object is one thing made from it.
2. In that one object. `Dog.count` stays 0.
3. `Class.run(obj, 2)`.
4. The last `__init__` replaces the first.
5. Any object with the right method is accepted. The class does not matter.
6. `B`'s, the first from the left.
7. When you try to make an object.
8. `_Card__pin`.
9. `@property` without a setter.
10. It gives one value and pauses the function until the next one is asked for.

</details>
