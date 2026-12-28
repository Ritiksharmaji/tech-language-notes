# Abstraction
**Source:** https://www.geeksforgeeks.org/python/data-abstraction-in-python/

> Notes are in my own words, with my own examples.

**Abstraction** means: show **what** a thing does, and hide **how** it does it.

> **The rule:** a class that inherits from `ABC` and has an `@abstractmethod` cannot make objects. Its children must write that method.

You drive a car with a wheel and pedals. You do not think about the fuel system. That is abstraction.

```python
from abc import ABC, abstractmethod


class Storage(ABC):
    @abstractmethod
    def save(self, text):
        """Keep the text somewhere."""


class ListStorage(Storage):
    def __init__(self):
        self.lines = []

    def save(self, text):
        self.lines.append(text)


store = ListStorage()
store.save("first note")
print(store.lines)
```
```text
['first note']
```

- **`abc`** is a standard module. The name means "abstract base class".
- `Storage` is the promise: every storage has `save`.
- `ListStorage` keeps the promise in its own way. A `FileStorage` could write to a file.

## What is allowed?

| Class | Can you make an object? | Why |
|---|---|---|
| `Storage` | **No** | It has an abstract method |
| Child that writes **all** abstract methods | Yes | The promise is kept |
| Child that misses one | **No** | It is still abstract |
| Class with `ABC` but no `@abstractmethod` | Yes | Nothing is missing |
| Class with `@abstractmethod` but no `ABC` | Yes | Python does not check without `ABC` |

### The abstract class itself

```python error
from abc import ABC, abstractmethod


class Storage(ABC):
    @abstractmethod
    def save(self, text):
        ...


Storage()
```
```text
TypeError: Can't instantiate abstract class Storage without an implementation for abstract method 'save'
```

"Instantiate" means "make an object".

### A child that forgot a method

```python error
from abc import ABC, abstractmethod


class Player(ABC):
    @abstractmethod
    def play(self):
        ...

    @abstractmethod
    def stop(self):
        ...


class Radio(Player):
    def play(self):
        print("music")


Radio()
```
```text
TypeError: Can't instantiate abstract class Radio without an implementation for abstract method 'stop'
```

This is the useful part: you see the mistake when you **make** the object, not days later when `stop` is called.

## Normal methods in an abstract class
An abstract class may also have finished methods. The children get them.

```python
from abc import ABC, abstractmethod


class Report(ABC):
    def show(self):
        print("---", self.title(), "---")
        for line in self.lines():
            print("*", line)

    @abstractmethod
    def title(self):
        ...

    @abstractmethod
    def lines(self):
        ...


class SalesReport(Report):
    def title(self):
        return "Sales"

    def lines(self):
        return ["Tea: 40", "Coffee: 25"]


SalesReport().show()
```
```text
--- Sales ---
* Tea: 40
* Coffee: 25
```

`show` is written once. Each report only fills in the missing parts.

## An abstract property
A **property** is a method that you read like an attribute. Put `@property` first, then `@abstractmethod`.

```python
from abc import ABC, abstractmethod


class Shape(ABC):
    @property
    @abstractmethod
    def sides(self):
        ...


class Triangle(Shape):
    @property
    def sides(self):
        return 3


print(Triangle().sides)
```
```text
3
```

More about `@property` in [Encapsulation](08-encapsulation.md).

## Compared with Java

| Java | Python |
|---|---|
| `abstract class` | Class that inherits from `ABC` |
| `interface` | `ABC` with only abstract methods |
| `abstract void save();` | `@abstractmethod` above the method |
| Checked by the compiler | Checked when you make the object |

JavaScript has no abstract classes. People throw an error in the parent method.

## Abstraction or encapsulation?

| | Abstraction | Encapsulation |
|---|---|---|
| Question | **What** can it do? | **Who** may change the data? |
| Hides | The way the work is done | The data |
| Tool | `ABC`, `@abstractmethod` | `_name`, `@property` |

## When to use it
- **Yes:** several classes must have the same methods: payments, storages, reports.
- **Yes:** other people will write the child classes.
- **No:** only one class exists. An abstract parent adds nothing.
- **No:** a small script. [Duck typing](05-polymorphism.md#1-duck-typing) is enough.

## Common mistakes
- Forgetting `(ABC)`. Then `@abstractmethod` does nothing, and there is no error.
- Forgetting `@abstractmethod` and writing only `pass`. The child may then miss the method, and nobody notices.
- Thinking the parameters are checked. Python checks only the **name** of the method.
- Wrong order: `@abstractmethod` must be the one **closest** to `def`.

## Quick practice
1. An `ABC` class has two abstract methods. A child writes one. Can you make an object of the child?
2. May an abstract class have a normal method?
3. When does Python show the error: when the class is written, or when an object is made?

<details><summary>Answers</summary>

1. No. One is still missing.
2. Yes. The children get it.
3. When an object is made.

</details>

**One line to remember:** the abstract class makes the promise, the child classes keep it.

---
← [Inheritance](06-inheritance.md) | [Section overview](README.md) · [Quick view](notes.md) | [Encapsulation](08-encapsulation.md) →
