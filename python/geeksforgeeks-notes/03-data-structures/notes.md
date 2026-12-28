# Data Structures — quick view
> Source topics: GeeksforGeeks Python tutorial, section 3. Notes are in my own words.

One page for revision. Full notes with examples are in the topic files.

## Topics at a glance

| # | Topic | In one line |
|---|---|---|
| 01 | [Strings](01-strings.md) | Text that never changes; methods return a new string |
| 02 | [Lists](02-lists.md) | Changeable row of values, like a JS array |
| 03 | [Tuples](03-tuples.md) | Fixed record; the comma makes it |
| 04 | [Dictionaries](04-dictionaries.md) | Key → value, keeps the order of adding |
| 05 | [Sets](05-sets.md) | No repeats, fast `in`, no order |
| 06 | [Arrays](06-arrays.md) | One number type, little memory; the list is the normal choice |
| 07 | [List Comprehension](07-list-comprehension.md) | `[keep for item in group if test]` |
| 08 | [Counter](08-counter.md) | How many of each? |
| 09 | [heapq](09-heapq.md) | The smallest item is always in front |
| 10 | [deque](10-deque.md) | Fast at both ends |
| 11 | [OrderedDict](11-ordereddict.md) | Can move keys; a dict is usually enough |
| 12 | [defaultdict](12-defaultdict.md) | Makes a start value for a missing key |

## The four basic groups

| | List | Tuple | Dict | Set |
|---|---|---|---|---|
| Write it | `[1, 2]` | `(1, 2)` | `{"a": 1}` | `{1, 2}` |
| Empty | `[]` | `()` | `{}` | `set()` |
| Keeps the order | Yes | Yes | Yes | **No** |
| Can change | Yes | **No** | Yes | Yes |
| Repeats | Yes | Yes | Keys: no | **No** |
| Index `[0]` | Yes | Yes | By key | **No** |
| Can be a dict key | No | If all inside is hashable | No | No (`frozenset`: yes) |

**Hashable** = the value does not change, so Python can use its hash to find it: strings, numbers, tuples of these.

## Which one do I need?

| Need | Use |
|---|---|
| Things in order | list |
| A fixed record | tuple |
| Find by name or id | dict |
| No repeats, or many `in` checks | set |
| Count items | `Counter` |
| Group items | `defaultdict(list)` |
| First in, first out | `deque` |
| Smallest or most important first | `heapq` |
| Millions of numbers, little memory | `array`, or NumPy for math |

## Fast or slow?

| Action | List | Deque | Dict / set | Why |
|---|---|---|---|---|
| `x in ...` | Slow | Slow | **Fast** | Dict and set use the hash; the others look one by one |
| Read `[i]` | **Fast** | Slow in the middle | By key: **fast** | A list goes straight to the place |
| Add at the end | **Fast** | **Fast** | **Fast** | Nothing has to move |
| Add or remove at the start | Slow | **Fast** | | In a list all others move |

"Slow" means: it takes longer when the group is bigger. With 20 items nothing here is slow. In a dict, `in` checks the keys.

## Slices: `[start:stop:step]`

| Slice | Meaning |
|---|---|
| `a[1:4]` | Positions 1, 2, 3 |
| `a[:3]`, `a[-3:]` | First three, last three |
| `a[::-1]` | Backwards |
| `a[:]` | Shallow copy |

## Copy

| Code | Outer | Inner lists |
|---|---|---|
| `b = a` | Same | Same |
| `a.copy()`, `a[:]`, `list(a)` | New | **Same** |
| `copy.deepcopy(a)` | New | New |

## Code reminders

```python
from collections import Counter, defaultdict, deque
import heapq

people = [("Isha", 31), ("Kabir", 25), ("Dev", 31)]

print(sorted(people, key=lambda p: (-p[1], p[0])))

by_age = defaultdict(list)
for name, age in people:
    by_age[age].append(name)
print(dict(by_age))

print(Counter("banana").most_common(2))
print(deque([1, 2, 3, 4], maxlen=2))
print(heapq.nsmallest(2, [9, 4, 7]))
print({"a": 1} | {"a": 5, "b": 2})
print(list(dict.fromkeys([3, 1, 3, 2])))
```
```text
[('Dev', 31), ('Isha', 31), ('Kabir', 25)]
{31: ['Isha', 'Dev'], 25: ['Kabir']}
[('a', 3), ('n', 2)]
deque([3, 4], maxlen=2)
[4, 7]
{'a': 5, 'b': 2}
[3, 1, 2]
```

## Heap names

| | Smallest first | Biggest first (Python 3.14 and newer) |
|---|---|---|
| Make | `heapify` | `heapify_max` |
| Add | `heappush` | `heappush_max` |
| Take | `heappop` | `heappop_max` |

Older versions: push `-x`.

## Mistakes to avoid
- `a = a.sort()` gives `None`.
- `{}` is a dict. An empty set is `set()`.
- `(5)` is a number. `(5,)` is a tuple.
- `[[0] * 3] * 2` shares one inner list.
- Adding or deleting keys while looping over a dict.
- `d["x"]` on a defaultdict adds `x`. Use `in` or `get` to check.
- `text.strip()` without saving the result.
- Expecting a heap to be sorted. Only `heap[0]` is sure.

## Practice
1. What is `"KOLKATA"[-3:]`?
2. `sort()` or `sorted()`: which gives a new list?
3. `b = a[:]`, and `a` holds inner lists. Are the inner lists copied?
4. How do you write a tuple with one value?
5. How do you read a missing key with no error?
6. How do you remove repeats and keep the order?
7. When is a list slower than a set?
8. Which type for the last 5 searches?
9. Is a normal dict enough to keep the order of adding?
10. What does `defaultdict(int)["x"]` give?

<details><summary>Answers</summary>

1. `"ATA"`.
2. `sorted()`.
3. No. It is a shallow copy, so they are shared.
4. `(7,)`.
5. `d.get(key)` or `d.get(key, default)`.
6. `list(dict.fromkeys(items))`.
7. For `x in ...` with many items.
8. `deque(maxlen=5)`.
9. Yes, since Python 3.7.
10. `0`.

</details>
