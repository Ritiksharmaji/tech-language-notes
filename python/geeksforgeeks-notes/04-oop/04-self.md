# self
**Source:** https://www.geeksforgeeks.org/python/why-python-uses-self-as-default-argument/

> Notes are in my own words, with my own examples.

`self` is **the object that the method was called on**.

> **The rule:** `obj.method(x)` is the same as `Class.method(obj, x)`. The object goes into `self`.

```python
class Lamp:
    def __init__(self, room):
        self.room = room

    def on(self, level):
        print(f"{self.room} lamp at {level}")


kitchen = Lamp("Kitchen")
kitchen.on(3)
Lamp.on(kitchen, 3)
```
```text
Kitchen lamp at 3
Kitchen lamp at 3
```

Both lines do the same thing. The first is the normal way. The second shows what Python does for you.

```
kitchen.on(3)
   │       └────────► level
   └────────────────► self
```

So you write **two** parameters, and pass **one** value.

## Why is it needed?
One method is used by many objects. `self` tells the method **which** object's data to use.

```python
class Score:
    def __init__(self, player):
        self.player = player
        self.points = 0

    def win(self):
        self.points += 10


a, b = Score("Asha"), Score("Bala")
a.win()
a.win()
b.win()
print(a.player, a.points)
print(b.player, b.points)
```
```text
Asha 20
Bala 10
```

In `a.win()`, `self` is `a`. In `b.win()`, `self` is `b`.

You can see that it is the same object:

```python
class Box:
    def me(self):
        return self


box = Box()
print(box.me() is box)
```
```text
True
```

`is` asks: are these two names for one object?

## With `self.` or without?

| Code in a method | Meaning | Lives until |
|---|---|---|
| `self.total = 5` | Attribute of the object | The object is gone |
| `total = 5` | Local variable | The method ends |
| `self.save()` | Calls another method of this object | |
| `save()` | Calls a normal function named `save` | |

Python never adds `self.` for you. In Java you may leave out `this.`, but here you may not:

```python error
class Pet:
    def __init__(self, name):
        self.name = name

    def call(self):
        print(name)


Pet("Tommy").call()
```
```text
NameError: name 'name' is not defined
```

The fix is `print(self.name)`.

## Is `self` a keyword?
No. It is only a parameter name. Any name works, but **always write `self`**, because everybody expects it.

```python
class Cat:
    def speak(me):
        print("meow from", type(me).__name__)


Cat().speak()
```
```text
meow from Cat
```

## `self` and JavaScript's `this`

| | JavaScript `this` | Python `self` |
|---|---|---|
| Written as a parameter? | No | Yes, the first one |
| `f = obj.method; f()` | `this` is lost | Works, the object is remembered |

```python
class Greeter:
    def __init__(self, name):
        self.name = name

    def hello(self):
        print("Hello from", self.name)


action = Greeter("Ravi").hello
action()
```
```text
Hello from Ravi
```

`action` is a **bound method**: the function plus its object. So you can pass `obj.method` as a callback, with no `.bind()`.

## Returning `self`: calls in a chain

```python
class Query:
    def __init__(self):
        self.parts = []

    def where(self, rule):
        self.parts.append(rule)
        return self


q = Query().where("age > 18").where("city = Pune")
print(q.parts)
```
```text
['age > 18', 'city = Pune']
```

Each `where` returns the same object, so the next call can follow.

## When there is no `self`
- `@classmethod` gets the class, named `cls`.
- `@staticmethod` gets nothing.

Both are on the [Classes and Objects](02-classes-and-objects.md#three-kinds-of-methods) page.

## Common mistakes
- **Forgetting `self` in the definition.** The message counts one value more than you typed, because the object is passed too:

```python error
class Bell:
    def ring():
        print("ding")


Bell().ring()
```
```text
TypeError: Bell.ring() takes 0 positional arguments but 1 was given
```

- **Calling on the class, not on an object:** `Bell.ring()` for a correct method gives `TypeError: Bell.ring() missing 1 required positional argument: 'self'`.
- Passing it yourself: `kitchen.on(kitchen, 3)` sends one value too many.
- Setting `points = 0` in a method when you mean `self.points = 0`.

## Quick practice
1. Write `cart.add("pen")` in the `Class.method` form. The class is `Cart`.
2. `def move(self, x, y)`: how many values do you pass in `robot.move(...)`?
3. Why does `callback = obj.save` work without `.bind()`?

<details><summary>Answers</summary>

1. `Cart.add(cart, "pen")`
2. Two: `x` and `y`.
3. `obj.save` is a bound method. It remembers `obj`.

</details>

**One line to remember:** `self` is the object before the dot.

---
← [Constructors](03-constructors.md) | [Section overview](README.md) · [Quick view](notes.md) | [Polymorphism](05-polymorphism.md) →
