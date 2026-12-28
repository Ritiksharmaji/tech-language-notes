# Polymorphism
**Source:** https://www.geeksforgeeks.org/python/polymorphism-in-python/

> Notes are in my own words, with my own examples.

**Polymorphism** means "many forms": **the same call does the right work for different kinds of objects**.

> **The rule:** call the method, and let each object decide how to do it.

```python
class Circle:
    def __init__(self, r):
        self.r = r

    def area(self):
        return round(3.14 * self.r ** 2, 2)


class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2


for shape in [Circle(2), Square(3)]:
    print(type(shape).__name__, shape.area())
```
```text
Circle 12.56
Square 9
```

The loop has no `if`. A new `Triangle` class with an `area` method works in it with no change.

## You already use it
`len` and `+` do different work for different types:

```python
print(len("tea"), len([5, 6]), len({"a": 1}))
print(2 + 3, "2" + "3", [2] + [3])
```
```text
3 2 1
5 23 [2, 3]
```

## The forms

| Form | Meaning | Exists in Python? |
|---|---|---|
| Duck typing | Any object with the right method is accepted | **Yes**, the most used form |
| Method overriding | A child class writes its own version | **Yes** |
| Operator overloading | Your class decides what `+` or `<` does | **Yes**, with dunder methods |
| Method overloading | Many methods, same name, different parameters | **No**. Use default values or `*args` |

## 1. Duck typing
"If it walks like a duck and quacks like a duck, it is a duck." Python does not ask for the class. It only tries the method.

```python
class Printer:
    def write(self, text):
        print("On paper:", text)


class Screen:
    def write(self, text):
        print("On screen:", text)


def report(target):
    target.write("Sales are up")


report(Printer())
report(Screen())
```
```text
On paper: Sales are up
On screen: Sales are up
```

`Printer` and `Screen` have no common parent. In Java they would need a shared interface. JavaScript works like Python here.

If the method is missing, you learn it when the line runs:

```python error
def report(target):
    target.write("Sales are up")


report(42)
```
```text
AttributeError: 'int' object has no attribute 'write'
```

## 2. Method overriding
The child has a method with the same name, so the child's version runs.

```python
class Employee:
    def bonus(self):
        return 1000

    def slip(self):
        return f"{type(self).__name__}: {self.bonus()}"


class Manager(Employee):
    def bonus(self):
        return super().bonus() + 4000


print(Employee().slip())
print(Manager().slip())
```
```text
Employee: 1000
Manager: 5000
```

`slip` is written only in `Employee`, but it still finds the `bonus` of `Manager`. Python always starts at the class of the real object.

## 3. Operator overloading
Write a dunder method (double underscore on both sides), and the operator works on your objects.

| Operator | Method |
|---|---|
| `a + b` | `__add__` |
| `a - b` | `__sub__` |
| `a * b` | `__mul__` |
| `a == b` | `__eq__` |
| `a < b` | `__lt__` |

```python
class Money:
    def __init__(self, rupees):
        self.rupees = rupees

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.rupees + other.rupees)

    def __lt__(self, other):
        return self.rupees < other.rupees

    def __repr__(self):
        return f"Rs {self.rupees}"


print(Money(50) + Money(20))
print(sorted([Money(90), Money(10), Money(40)]))
```
```text
Rs 70
[Rs 10, Rs 40, Rs 90]
```

- `sorted` needs only `__lt__`.
- `return NotImplemented` means "I cannot do this". Python then shows a clear `TypeError`.

## 4. No method overloading
In Java, `add(int a)` and `add(int a, int b)` can live together. In Python the second one **replaces** the first. Use one method that accepts both:

```python
class Bill:
    def total(self, *prices, discount=0):
        return sum(prices) - discount


bill = Bill()
print(bill.total(100))
print(bill.total(100, 250, discount=50))
```
```text
100
300
```

`*prices` collects any number of values. See [*args and **kwargs](../02-functions/05-args-and-kwargs.md).

## Why use it
- Less `if type == ...` code.
- New classes work with the old code.
- Tests are easy: pass a small fake object with the same method.

## Common mistakes
- Checking the type first: `if type(x) == Circle: ... elif type(x) == Square: ...`. Give each class the method and just call it.
- Different names for the same action: `area()` in one class and `get_area()` in another.
- Two methods with the same name in one class. Only the last one stays, and there is no warning.
- Using an operator with no dunder method:

```python error
class Money:
    pass


Money() + Money()
```
```text
TypeError: unsupported operand type(s) for +: 'Money' and 'Money'
```

## Quick practice
1. Must two classes have the same parent to be used in one `for` loop with `item.draw()`?
2. Which method makes `a < b` work for your class?
3. A class has `def f(self, a)` and later `def f(self, a, b)`. What does `obj.f(1)` do?

<details><summary>Answers</summary>

1. No. Each only needs a `draw` method. This is duck typing.
2. `__lt__`
3. It gives a `TypeError`: the second `f` replaced the first, so `b` is missing.

</details>

**One line to remember:** ask the object to do the work, do not ask what type it is.

---
← [self](04-self.md) | [Section overview](README.md) · [Quick view](notes.md) | [Inheritance](06-inheritance.md) →
