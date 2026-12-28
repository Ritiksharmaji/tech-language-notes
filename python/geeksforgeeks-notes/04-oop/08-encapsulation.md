# Encapsulation
**Source:** https://www.geeksforgeeks.org/python/encapsulation-in-python/

> Notes are in my own words, with my own examples.

**Encapsulation** means: keep the data inside the object, and let other code use it only through **safe doors** (methods and properties).

> **The rule:** `name` is for everyone, `_name` is for inside use, `__name` is renamed by Python. Nothing is truly locked.

```python
class Tank:
    def __init__(self, limit):
        self._limit = limit
        self._litres = 0

    def fill(self, litres):
        self._litres = min(self._litres + litres, self._limit)

    def level(self):
        return self._litres


tank = Tank(50)
tank.fill(30)
tank.fill(90)
print(tank.level())
```
```text
50
```

The tank can never hold more than its limit, because all changes go through `fill`.

## The three levels

| Written as | Name | Can outside code reach it? | Meaning |
|---|---|---|---|
| `self.name` | Public | Yes | Use it freely |
| `self._name` | Protected (by agreement) | Yes, but please don't | For this class and its children |
| `self.__name` | Private (name mangling) | Not with this name | For this class only |

Java's `private` is checked by the compiler, and JavaScript's `#name` by the language. Python trusts the programmer.

### `_name`: a polite sign

```python
class Router:
    def __init__(self):
        self._channel = 6


print(Router()._channel)
```
```text
6
```

It works. The underscore only says: "this may change, do not depend on it".

### `__name`: name mangling
**Name mangling** means that Python changes the name. Inside class `Safe`, `__code` becomes `_Safe__code`.

```python error
class Safe:
    def __init__(self):
        self.__code = 4821


safe = Safe()
print(safe.__code)
```
```text
AttributeError: 'Safe' object has no attribute '__code'
```

The data is still there, under the new name:

```python
class Safe:
    def __init__(self):
        self.__code = 4821

    def check(self, value):
        return value == self.__code


safe = Safe()
print(safe.check(4821))
print(vars(safe))
print(safe._Safe__code)
```
```text
True
{'_Safe__code': 4821}
4821
```

So `__` is **not security**. It stops **accidents**: a child class can use the same name and not break the parent.

```python
class Parent:
    def __init__(self):
        self.__id = "parent"


class Child(Parent):
    def __init__(self):
        super().__init__()
        self.__id = "child"


print(vars(Child()))
```
```text
{'_Parent__id': 'parent', '_Child__id': 'child'}
```

For most code, one underscore is enough.

## `@property`: a method that looks like an attribute
In Java you write `getPrice()` and `setPrice()`. In Python you write a **property**. The user types `item.price`, but your method runs.

```python
class Item:
    def __init__(self, price):
        self.price = price          # uses the setter below

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError(f"price must be 0 or more, not {value}")
        self._price = value


item = Item(100)
item.price = 80
print(item.price)
try:
    item.price = -5
except ValueError as error:
    print("Refused:", error)
```
```text
80
Refused: price must be 0 or more, not -5
```

| Part | Runs when you write |
|---|---|
| `@property` | `item.price` |
| `@price.setter` | `item.price = 80` |
| `@price.deleter` | `del item.price` (rare) |

- The value is stored in `_price`. The property is `price`. They need **different names**.
- `self.price = price` in `__init__` goes through the check too.

### Read-only and calculated values
No setter means nobody can assign to it.

```python error
class Box:
    def __init__(self, length, width):
        self.length = length
        self.width = width

    @property
    def area(self):
        return self.length * self.width


box = Box(3, 4)
print(box.area)
box.area = 50
```
```text
12
AttributeError: property 'area' of 'Box' object has no setter
```

`area` is always correct, because it is calculated each time.

## Which one should I use?

| Situation | Use |
|---|---|
| Any value is fine | A plain attribute: `self.name` |
| The value needs a check | `@property` with a setter |
| Read but never assign | `@property` without a setter |
| Internal detail | `_name` |
| A child class may use the same name by accident | `__name` |

**Start with a plain attribute.** You can change it to a property later, and the code that uses it stays the same. So getters "for the future" are not needed.

## Common mistakes
- Storing in the same name. The property calls itself forever:

```python error
class Item:
    @property
    def price(self):
        return self.price


Item().price
```
```text
RecursionError: maximum recursion depth exceeded
```

- Calling it with brackets: `item.price()`. The value is a number, so you get `TypeError: 'int' object is not callable`.
- Thinking `__name` protects passwords. Anyone can read `_Class__name`.
- Writing `get_x()` and `set_x()` that check nothing. Use a plain attribute.
- Mixing up `__code` and `__init__`. Names that also **end** with two underscores are not renamed.

## Quick practice
1. In class `User`, what does `self.__pin` become?
2. Does Python stop you from reading `obj._name`?
3. How do you make an attribute read-only?

<details><summary>Answers</summary>

1. `_User__pin`
2. No. It is only a sign for people.
3. Write a `@property` and no setter.

</details>

**One line to remember:** start with a plain attribute, add `_` for inside use, and use `@property` when the value needs a check.

---
← [Abstraction](07-abstraction.md) | [Section overview](README.md) · [Quick view](notes.md) | [Iterators](09-iterators.md) →
