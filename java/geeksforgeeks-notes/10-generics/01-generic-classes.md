# Generic Classes in Java

**Source:** https://www.geeksforgeeks.org/java/generic-class-in-java/
**Date studied:** 2026-12-08

## Key points
- A **generic class** has one or more **type parameters** in angle brackets after its name: `class Box<T> { ... }`. The real type is supplied when you use it: `Box<String>`, `Box<Integer>`.
- Benefits:
  - **Compile-time type safety** — putting the wrong type in is a compile error, not a runtime `ClassCastException`.
  - **No casts** when reading values back.
  - **Reuse** — one class works for many types.
- Inside the class, `T` can be used as a field type, parameter type, return type, and in local variables.
- Single vs multiple type parameters:

| | Declaration | Use |
|---|---|---|
| Single | `class Box<T>` | `Box<Integer> b = new Box<>(5);` |
| Multiple | `class Pair<K, V>` | `Pair<String, Integer> p = new Pair<>("Asha", 21);` |

- Any reference type can be a type argument, including your own classes (`Box<Student>`) and other generic types (`Box<List<String>>`).
- **Primitives are not allowed** as type arguments: `Box<int>` ❌ → use wrappers (`Integer`, `Double`, `Character`...). Autoboxing converts automatically. (Project Valhalla may change this in the future — my addition.)
- **Bounded type parameter**: `class NumberBox<T extends Number>` accepts `Integer`, `Double`... but not `String`, and lets you call `Number` methods like `doubleValue()` on `T` (see the Bounded Types note).
- Naming conventions (my addition): `T` type, `E` element, `K` key, `V` value, `N` number, `R` return, `S, U` for 2nd/3rd types.
- **Diamond operator** `<>` (Java 7, my addition): `Box<String> b = new Box<>("x");` — type argument inferred. With `var` (Java 10): `var b = new Box<>("x");` infers `Box<String>`... careful, `var list = new ArrayList<>();` infers `ArrayList<Object>`.
- **Generic methods** (my addition — the article doesn't cover them): declare their own type parameter before the return type: `static <T> T firstOf(List<T> list)`. Works in non-generic classes too; type is inferred from the arguments.
- **Raw types** (my addition): using `Box` without `<...>` turns off type checking (legacy, pre-Java 5). Compiler gives an "unchecked" warning — avoid.
- Generics are **invariant** (my addition): `Box<Integer>` is **not** a subtype of `Box<Number>`, even though `Integer` is a `Number`. Wildcards (`Box<? extends Number>`) solve this.
- **Generic records** (Java 16, my addition): `record Pair<K, V>(K key, V value) {}` — the modern way to write a simple pair.
- Restrictions (my addition, explained in Type Erasure note): no `new T()`, no `new T[]`, no `static T field`, no `instanceof Box<String>`, no generic exception classes.

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        // 1. single type parameter
        Box<String> name = new Box<>("Asha");
        String s = name.get();                      // no cast needed
        System.out.println(s.toUpperCase());        // ASHA
        // name.set(42);   // ❌ error: incompatible types: int cannot be converted to String

        Box<Integer> count = new Box<>(10);         // autoboxing 10 -> Integer
        count.set(count.get() + 5);
        System.out.println(count);                  // Box[15]
        // Box<int> bad;   // ❌ error: unexpected type (required: reference, found: int)

        // 2. multiple type parameters
        Pair<String, Integer> marks = new Pair<>("Ravi", 88);
        System.out.println(marks.getKey() + " scored " + marks.getValue()); // Ravi scored 88

        // 3. custom class and nested generic as type arguments
        Box<Student> st = new Box<>(new Student("Meera", 3));
        System.out.println(st.get().name());        // Meera
        Box<List<String>> tags = new Box<>(List.of("java", "notes"));
        System.out.println(tags.get().size());      // 2

        // 4. bounded type parameter
        NumberBox<Double> price = new NumberBox<>(99.5);
        System.out.println(price.doubled());        // 199.0
        // NumberBox<String> nb;  // ❌ error: type argument String is not within bounds of type-variable T

        // 5. generic method with inferred type
        System.out.println(firstOf(List.of(7, 8, 9)));  // 7
        System.out.println(Main.<String>firstOf(List.of("x", "y"))); // x  (explicit type argument)

        // 6. generic record
        Entry<String, Boolean> e = new Entry<>("active", true);
        System.out.println(e);                      // Entry[key=active, value=true]

        // 7. raw type: compiles with a warning, fails at runtime
        @SuppressWarnings({"rawtypes", "unchecked"})
        List raw = new ArrayList();
        raw.add("text");
        raw.add(1);
        try {
            List<String> strings = raw;
            for (String str : strings) System.out.print(str + " ");
        } catch (ClassCastException ex) {
            System.out.println("\nraw type bug: ClassCastException"); // text
        }                                                              // raw type bug: ClassCastException
    }

    static <T> T firstOf(List<T> list) {
        return list.get(0);
    }
}

class Box<T> {
    private T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    void set(T value) { this.value = value; }
    @Override public String toString() { return "Box[" + value + "]"; }
}

class Pair<K, V> {
    private final K key;
    private final V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
    K getKey() { return key; }
    V getValue() { return value; }
}

class NumberBox<T extends Number> {
    private final T num;
    NumberBox(T num) { this.num = num; }
    double doubled() { return num.doubleValue() * 2; }   // Number method available through the bound
}

record Student(String name, int year) {}

record Entry<K, V>(K key, V value) {}
```

## Common mistakes / gotchas
- Using primitives as type arguments (`List<int>`).
- Forgetting the diamond: `new Box("x")` creates a **raw** type with an unchecked warning.
- `var list = new ArrayList<>();` → `ArrayList<Object>`, not what you wanted.
- Assuming `List<Integer>` can be passed where `List<Number>` is expected — generics are invariant.
- Declaring a `static` field of type `T` — static members are shared by all `Box<X>` and can't use `T`.
- Confusing a class type parameter `<T>` with a generic method's own `<T>` (the method's one shadows the class's).

## My doubts / to revisit
- [ ] When should I make a method generic vs make the whole class generic?
- [ ] How does type inference work for chained calls (e.g. `Comparator.comparing(...).reversed()` failing)?
- [ ] What will Project Valhalla change for `List<int>`?
