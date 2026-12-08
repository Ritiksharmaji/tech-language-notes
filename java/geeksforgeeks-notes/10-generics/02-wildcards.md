# Wildcards in Java Generics

**Source:** https://www.geeksforgeeks.org/java/wildcards-in-java/
**Date studied:** 2026-12-08

## Key points
- The **wildcard `?`** means "some unknown type". It's used in **parameter, field, local variable and return types** — not when creating objects (`new ArrayList<?>()` ❌) and not as a class's type parameter.
- Why we need it: generics are **invariant** — `List<Integer>` is *not* a `List<Number>`. So `sum(List<Number>)` can't accept a `List<Integer>`. A wildcard makes the method accept a whole family of types while staying type-safe.
- Three kinds:

| | Upper bounded | Lower bounded | Unbounded |
|---|---|---|---|
| Syntax | `<? extends T>` | `<? super T>` | `<?>` |
| Accepts | `T` and its **subtypes** | `T` and its **supertypes** | any type |
| Example accepts | `List<Integer>`, `List<Double>` for `? extends Number` | `List<Integer>`, `List<Number>`, `List<Object>` for `? super Integer` | `List<String>`, `List<Integer>`, ... |
| Reading gives | `T` | `Object` | `Object` |
| Adding allowed | ❌ nothing except `null` | ✅ `T` (and its subtypes) | ❌ nothing except `null` |
| Common use | read-only input ("producer") | write-only output ("consumer") | code that doesn't care about the type (`size()`, `clear()`, printing) |

- **Why can't you add to `List<? extends Number>`?** It might really be a `List<Double>`; adding an `Integer` would corrupt it. The compiler can't know, so it refuses.
- **Why does `? super Integer` read as `Object`?** It might be a `List<Object>` holding anything.
- **PECS** (my addition — the standard rule the article skips): **P**roducer **E**xtends, **C**onsumer **S**uper. If a parameter *gives* you values, use `extends`; if it *takes* values, use `super`; if both, use the exact type `T`. Real example: `Collections.copy(List<? super T> dest, List<? extends T> src)`.
- `List<?>` vs `List<Object>` (my addition): `List<Object>` accepts only exactly `List<Object>` (but you can add anything); `List<?>` accepts any list (but you can add nothing).
- `List<?>` vs raw `List` (my addition): `List<?>` is type-safe (compiler blocks adds); raw `List` turns checking off.
- **Wildcard capture** (my addition): you can't directly `set` an element of a `List<?>`; a private generic helper `<T> void swapHelper(List<T> l, ...)` "captures" the unknown type.
- Wildcard vs type parameter (my addition): `void print(List<?> l)` and `<T> void print(List<T> l)` are similar; use a type parameter when you need to **relate** types (e.g. return the same `T`, or two params must match).
- Don't use wildcards in **return types** — it pushes the `?` onto every caller (my addition).
- The article's floating-point output `15.299999999999999` is just `double` rounding, nothing to do with generics (my addition).

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    // upper bounded: producer, read as Number
    static double sum(List<? extends Number> nums) {
        double total = 0;
        for (Number n : nums) total += n.doubleValue();
        // nums.add(1);   // ❌ error: incompatible types: int cannot be converted to CAP#1
        return total;
    }

    // lower bounded: consumer, we can add Integers
    static void addSquares(List<? super Integer> out, int n) {
        for (int i = 1; i <= n; i++) out.add(i * i);
        Object first = out.get(0);          // reading only gives Object
        // Integer x = out.get(0);          // ❌ error: incompatible types: CAP#1 cannot be converted to Integer
    }

    // unbounded: we only need Object methods / size
    static void describe(List<?> list) {
        System.out.println(list.size() + " items: " + list);
    }

    // PECS in one method: read from src (extends), write to dest (super)
    static <T> void copyAll(List<? extends T> src, List<? super T> dest) {
        for (T item : src) dest.add(item);
    }

    // wildcard capture via a private generic helper
    static void swapFirstTwo(List<?> list) { swapHelper(list); }
    private static <T> void swapHelper(List<T> list) {
        T tmp = list.get(0);
        list.set(0, list.get(1));
        list.set(1, tmp);
    }

    public static void main(String[] args) {
        List<Integer> ints = List.of(4, 6, 12);
        List<Double> doubles = List.of(1.5, 2.25);
        System.out.println(sum(ints));        // 22.0
        System.out.println(sum(doubles));     // 3.75

        List<Integer> squares = new ArrayList<>();
        List<Number> numbers = new ArrayList<>();
        List<Object> objects = new ArrayList<>();
        addSquares(squares, 3);
        addSquares(numbers, 2);
        addSquares(objects, 1);
        System.out.println(squares + " " + numbers + " " + objects); // [1, 4, 9] [1, 4] [1]
        // addSquares(new ArrayList<Double>(), 1);  // ❌ error: incompatible types: ArrayList<Double> cannot be converted to List<? super Integer>

        describe(List.of("Asha", "Ravi"));    // 2 items: [Asha, Ravi]
        describe(ints);                       // 3 items: [4, 6, 12]

        List<Number> all = new ArrayList<>();
        copyAll(ints, all);
        copyAll(doubles, all);
        System.out.println(all);              // [4, 6, 12, 1.5, 2.25]

        List<String> names = new ArrayList<>(List.of("Meera", "Kabir"));
        swapFirstTwo(names);
        System.out.println(names);            // [Kabir, Meera]

        // invariance: why wildcards are needed
        // List<Number> nums = ints;          // ❌ error: incompatible types: List<Integer> cannot be converted to List<Number>
        List<? extends Number> ok = ints;     // fine
        System.out.println(ok.get(0));        // 4
    }
}
```

## Common mistakes / gotchas
- Trying to `add` to a `List<? extends T>` — only `null` is allowed.
- Expecting to read `T` from a `List<? super T>` — you get `Object`.
- Writing `new ArrayList<?>()` — wildcards can't be instantiated.
- Using `List<Object>` as a parameter to mean "any list" — it rejects `List<String>`. Use `List<?>`.
- Returning `List<? extends X>` from public APIs — callers get an awkward type.
- Mixing up which bound goes where — remember PECS (producer extends, consumer super).

## My doubts / to revisit
- [ ] Why does `Comparator<? super T>` appear in `sort` and `max` signatures — walk through PECS there.
- [ ] Can a wildcard have both an upper and a lower bound? (I think no — verify.)
- [ ] What exactly is `CAP#1` in compiler error messages?
