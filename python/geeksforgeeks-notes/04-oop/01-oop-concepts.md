# OOP Overview
**Source:** https://www.geeksforgeeks.org/python/python-oops-concepts/

> Notes are in my own words, with my own examples.

**Object-oriented programming (OOP)** means: keep the data and the functions that work on it **together, in one object**.

> **The rule:** a **class** is the plan. An **object** is one real thing made from that plan.

```python
class Parcel:
    def __init__(self, city, weight):
        self.city = city
        self.weight = weight

    def price(self):
        return 40 + self.weight * 10


first = Parcel("Pune", 2)
second = Parcel("Delhi", 5)
print(first.city, first.price())
print(second.city, second.price())
```
```text
Pune 60
Delhi 90
```

- `Parcel` is the class. `first` and `second` are objects (also called **instances**).
- `city` and `weight` are **attributes**: data stored in the object.
- `price` is a **method**: a function that belongs to the class.
- `__init__` runs when an object is made. `self` is the object itself.

## The words you need

| Word | Meaning | In the example | Page |
|---|---|---|---|
| Class | The plan | `Parcel` | [Classes and Objects](02-classes-and-objects.md) |
| Object | One thing made from the plan | `first` | [Classes and Objects](02-classes-and-objects.md) |
| Constructor | Gives a new object its first values | `__init__` | [Constructors](03-constructors.md) |
| `self` | The object that the method works on | `self.city` | [self](04-self.md) |

## The four ideas of OOP

| Idea | In plain words | Python tool | Page |
|---|---|---|---|
| **Encapsulation** | Keep data inside, and control how it changes | `_name`, `@property` | [Encapsulation](08-encapsulation.md) |
| **Inheritance** | A new class starts with everything of an old one | `class Child(Parent)` | [Inheritance](06-inheritance.md) |
| **Polymorphism** | Same method name, different work for each class | Overriding, duck typing | [Polymorphism](05-polymorphism.md) |
| **Abstraction** | Show what it does, hide how | `abc` module | [Abstraction](07-abstraction.md) |

One small example for each follows.

### 1. Encapsulation
The object checks its own data. Other code cannot put in a wrong value by accident.

```python
class Wallet:
    def __init__(self):
        self._money = 0

    def add(self, amount):
        if amount <= 0:
            print("Not allowed:", amount)
            return
        self._money += amount

    def balance(self):
        return self._money


wallet = Wallet()
wallet.add(500)
wallet.add(-50)
print(wallet.balance())
```
```text
Not allowed: -50
500
```

The `_` in `_money` tells other programmers: "do not touch this from outside".

### 2. Inheritance
`ExpressParcel` gets `__init__` from `Parcel`, and changes only the price.

```python
class Parcel:
    def __init__(self, city, weight):
        self.city = city
        self.weight = weight

    def price(self):
        return 40 + self.weight * 10


class ExpressParcel(Parcel):
    def price(self):
        return super().price() + 100


print(ExpressParcel("Goa", 2).price())
```
```text
160
```

`super()` means "the parent class".

### 3. Polymorphism
The loop calls the same method on every object. Each object does its own work.

```python
class Email:
    def send(self, text):
        print("Email:", text)


class Sms:
    def send(self, text):
        print("SMS:", text[:10])


for channel in [Email(), Sms()]:
    channel.send("Your parcel has arrived")
```
```text
Email: Your parcel has arrived
SMS: Your parce
```

### 4. Abstraction
The parent class says **what** every child must have. It cannot be used alone.

```python
from abc import ABC, abstractmethod


class Payment(ABC):
    @abstractmethod
    def pay(self, amount):
        """Every payment type must write this."""


class Cash(Payment):
    def pay(self, amount):
        print("Paid", amount, "in cash")


Cash().pay(300)
```
```text
Paid 300 in cash
```

`Payment()` alone would give a `TypeError`.

## Python compared with Java and JavaScript

| | Java | JavaScript | Python |
|---|---|---|---|
| Must code be in a class? | Yes, normally | No | No |
| Make an object | `new Car()` | `new Car()` | `Car()` |
| The object inside a method | `this` | `this` | `self`, written as the first parameter |
| Private data | `private` | `#name` | `_name` by agreement |
| More than one parent class | No | No | Yes |

In Python **everything is an object**, even a number: `(5).bit_length()` works.

## When to use a class
- **Yes:** many things with the same data and actions: users, orders, bank accounts.
- **Yes:** data that must stay correct, like a balance.
- **No:** one small calculation. A function is enough.
- **No:** only data, no actions. A dictionary or a [dataclass](02-classes-and-objects.md#less-typing-with-dataclass) is shorter.

## Common mistakes
- Writing `new Parcel(...)`. Python has no `new`. It gives `SyntaxError: invalid syntax`.
- Making a class with only `__init__` and one method. A function is simpler.
- Mixing up class and object: `Parcel.price()` has no object, so Python says `TypeError: Parcel.price() missing 1 required positional argument: 'self'`.
- Using inheritance only to reuse some code. Use it when the child really **is a** kind of the parent.

## Quick practice
1. In `mug = Cup("red")`, which is the class and which is the object?
2. Which of the four ideas is "same method name, different work"?
3. You need to add tax to one number. Class or function?

<details><summary>Answers</summary>

1. `Cup` is the class, `mug` refers to the object.
2. Polymorphism.
3. A function.

</details>

**One line to remember:** a class is the plan, an object is the real thing, and the object keeps its data and methods together.

---
← [All sections](../README.md) | [Section overview](README.md) · [Quick view](notes.md) | [Classes and Objects](02-classes-and-objects.md) →
