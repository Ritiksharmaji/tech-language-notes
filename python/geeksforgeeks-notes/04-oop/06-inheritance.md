# Inheritance
**Source:** https://www.geeksforgeeks.org/python/inheritance-in-python/

> Notes are in my own words, with my own examples.

**Inheritance** means: a new class **gets the attributes and methods of another class**, and adds or changes some.

> **The rule:** `class Child(Parent):` gives `Child` everything that `Parent` has.

```python
class Vehicle:
    def __init__(self, brand):
        self.brand = brand

    def start(self):
        print(self.brand, "starts")


class Truck(Vehicle):
    def load(self, kg):
        print(self.brand, "carries", kg, "kg")


truck = Truck("Tata")
truck.start()
truck.load(900)
```
```text
Tata starts
Tata carries 900 kg
```

- `Vehicle` is the **parent** (also: base class, superclass).
- `Truck` is the **child** (also: derived class, subclass).
- `Truck(Vehicle)` is like `class Truck extends Vehicle` in Java and JavaScript.

## What can a child do?

| Action | How |
|---|---|
| Use a parent method | Just call it |
| Add a method | Write a new name |
| Replace a method (**override**) | Write the same name again |
| Extend a method | Same name, and call `super().method()` inside |

## `super()`: call the parent's version

```python
class Account:
    def __init__(self, owner):
        self.owner = owner

    def info(self):
        return f"Owner: {self.owner}"


class Savings(Account):
    def __init__(self, owner, rate):
        super().__init__(owner)
        self.rate = rate

    def info(self):
        return super().info() + f", rate: {self.rate}%"


print(Savings("Isha", 4).info())
```
```text
Owner: Isha, rate: 4%
```

In old code you may see `super(Savings, self).__init__(owner)`. It is the same thing.

If you forget `super().__init__`, the parent's data is missing:

```python error
class Account:
    def __init__(self, owner):
        self.owner = owner


class Savings(Account):
    def __init__(self, owner, rate):
        self.rate = rate


print(Savings("Isha", 4).owner)
```
```text
AttributeError: 'Savings' object has no attribute 'owner'
```

## Types of inheritance

| Type | Picture | Code |
|---|---|---|
| Single | A → B | `class B(A)` |
| Multilevel | A → B → C | `class B(A)`, `class C(B)` |
| Hierarchical | A → B and A → C | `class B(A)`, `class C(A)` |
| Multiple | A and B → C | `class C(A, B)` |
| Hybrid | A mix of these | |

### Multilevel

```python
class Animal:
    def eat(self):
        print("eats")


class Bird(Animal):
    def fly(self):
        print("flies")


class Parrot(Bird):
    def talk(self):
        print("talks")


p = Parrot()
p.eat()
p.fly()
p.talk()
```
```text
eats
flies
talks
```

### Multiple
Java and JavaScript classes have only one parent. Python allows more.

```python
class Camera:
    def photo(self):
        print("Click")


class Phone:
    def call(self, name):
        print("Calling", name)


class SmartPhone(Camera, Phone):
    pass


s = SmartPhone()
s.photo()
s.call("Kabir")
```
```text
Click
Calling Kabir
```

## Method resolution order (MRO)
Two parents may have the same method. Which one runs? The **MRO** is the list of classes that Python searches, in order.

> **The rule:** the child first, then the parents from left to right. A shared grandparent comes after all its children.

```python
class Base:
    def hello(self):
        print("Base")


class Left(Base):
    def hello(self):
        print("Left")
        super().hello()


class Right(Base):
    def hello(self):
        print("Right")
        super().hello()


class Child(Left, Right):
    pass


print([c.__name__ for c in Child.__mro__])
Child().hello()
```
```text
['Child', 'Left', 'Right', 'Base', 'object']
Left
Right
Base
```

```
      Base
     /    \
  Left    Right      search: Child → Left → Right → Base → object
     \    /
      Child
```

- `super()` means "the **next class in the MRO**", not always "my parent". So `Left` calls `Right` here.
- `Base` runs only once.
- `object` is the parent of every class.

If no correct order exists, for example `class Z(Base, Left)`, Python refuses the class with a `TypeError` about the MRO.

## Checking the family

```python
class Vehicle:
    pass


class Truck(Vehicle):
    pass


t = Truck()
print(isinstance(t, Vehicle), type(t) == Vehicle)
print(issubclass(Truck, Vehicle), issubclass(bool, int))
```
```text
True False
True True
```

`isinstance` accepts children too. `type(t) == Vehicle` does not. Prefer `isinstance`.

## "Is a" or "has a"?

| Sentence | Use |
|---|---|
| A truck **is a** vehicle | Inheritance |
| A car **has an** engine | **Composition**: keep the object in an attribute |

```python
class Engine:
    def start(self):
        return "engine on"


class Car:
    def __init__(self):
        self.engine = Engine()

    def drive(self):
        return self.engine.start() + ", moving"


print(Car().drive())
```
```text
engine on, moving
```

If you are not sure, use composition. It is easier to change later.

## Common mistakes
- Forgetting `super().__init__(...)` in the child.
- Passing `self` to `super()`: write `super().info()`, not `super().info(self)`.
- Using multiple inheritance only because it is possible. Keep it for small helper classes.
- Long chains of parents. More than two or three levels is hard to read.

## Quick practice
1. `class C(A, B)`: both have `run()`. Whose `run()` does `C().run()` use?
2. Is `isinstance(True, int)` true?
3. A library has books. Inheritance or composition?

<details><summary>Answers</summary>

1. `A`'s, because it is first from the left.
2. Yes. `bool` is a child of `int`.
3. Composition: `self.books = []`.

</details>

**One line to remember:** the child has everything of the parent, and `super()` calls the next version in line.

---
← [Polymorphism](05-polymorphism.md) | [Section overview](README.md) · [Quick view](notes.md) | [Abstraction](07-abstraction.md) →
