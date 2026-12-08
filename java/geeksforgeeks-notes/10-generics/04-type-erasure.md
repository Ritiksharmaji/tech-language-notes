# Type Erasure in Java

**Source:** https://www.geeksforgeeks.org/java/type-erasure-java/
**Date studied:** 2026-12-08

## Key points
- **Type erasure**: generics exist only for the **compiler**. After type-checking, `javac` removes type arguments and produces ordinary (non-generic) bytecode. At runtime a `List<String>` and a `List<Integer>` are both just `List` (one class `ArrayList`, not one per type).
- Why: **backward compatibility** — generic code (Java 5+) had to run on the same JVM and interoperate with old non-generic code and libraries.
- What the compiler does:
  1. Replaces each type parameter with its **erasure**:
     - unbounded `T` → `Object`
     - bounded `T extends Number` → `Number`
     - multiple bounds `T extends Number & Comparable<T>` → the **leftmost** bound, `Number`
  2. Inserts **casts** where needed (`String s = list.get(0);` becomes `String s = (String) list.get(0);` → the `checkcast` instruction).
  3. Generates **bridge methods** to keep polymorphism working after erasure (e.g. a class implementing `Comparable<Person>` gets a synthetic `compareTo(Object)` that calls `compareTo(Person)`).

```java
// what you write                 // roughly what the bytecode means
class Box<T> {                     class Box {
    T value;                           Object value;
    T get() { return value; }          Object get() { return value; }
}                                  }
```

- Inspect it yourself: `javac Box.java` then `javap -c Box` (bytecode, see `checkcast`/`invokeinterface`), `javap -s` (descriptors such as `()Ljava/lang/Object;`), `javap -v` (shows the `Signature` attribute — generic info **is kept as metadata** for reflection and the compiler, but not used by the JVM to check types).
- **Limitations caused by erasure:**

| Not allowed | Why | Workaround (my addition) |
|---|---|---|
| `new T()` | `T` is unknown at runtime | pass a `Supplier<T>` or `Class<T>` |
| `new T[10]`, `new List<String>[10]` | arrays need their element type at runtime | `List<T>`, or `(T[]) new Object[n]` / `Array.newInstance(cls, n)` |
| `obj instanceof List<String>` | type argument isn't there to check | `instanceof List<?>` |
| overloading `m(List<String>)` and `m(List<Integer>)` | both erase to `m(List)` → name clash | use different method names |
| `static T field` | one static shared by all parameterizations | — |
| `catch (T e)`, `class E<T> extends Exception` | the catch needs a runtime type | — |
| `List<int>` | erasure to `Object` needs references | wrappers (`Integer`) |

- Consequences (my additions):
  - `new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass()` → `true`.
  - **Heap pollution**: through raw types or unchecked casts, a `List<String>` can end up holding an `Integer`; the error appears *later*, at the compiler-inserted cast (`ClassCastException` far from the real bug).
  - **Reifiable types** (fully available at runtime): primitives, non-generic types, raw types, `List<?>`. **Non-reifiable**: `List<String>`, `T`.
  - Varargs of a generic type (`T...`) create a generic array → "possible heap pollution" warning; `@SafeVarargs` suppresses it when the method is safe.
  - Some type info *is* recoverable via reflection where it is written in a declaration (field types, superclass `extends ArrayList<String>`) — the "super type token" trick used by Jackson/Gson.
- Compare: C# generics are **reified** (type info kept at runtime); Java chose erasure for compatibility.

## Example
```java
import java.lang.reflect.Method;
import java.lang.reflect.ParameterizedType;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. same runtime class for every parameterization
        List<String> names = new ArrayList<>();
        List<Integer> nums = new ArrayList<>();
        System.out.println(names.getClass() == nums.getClass());   // true
        System.out.println(names.getClass().getName());            // java.util.ArrayList

        // 2. erased signatures seen via reflection
        Method get = Box.class.getDeclaredMethod("get");
        System.out.println(get.getReturnType().getSimpleName());   // Object
        System.out.println(get.getGenericReturnType());            // T
        Method num = NumberBox.class.getDeclaredMethod("get");
        System.out.println(num.getReturnType().getSimpleName());   // Number  (leftmost bound)

        // 3. bridge method generated for Comparable<Person>
        for (Method m : Person.class.getDeclaredMethods()) {
            if (m.getName().equals("compareTo")) {
                System.out.println(m.getParameterTypes()[0].getSimpleName() + " bridge=" + m.isBridge());
            }
        }
        // Person bridge=false
        // Object bridge=true    (order of these two lines may vary)

        // 4. heap pollution: the error shows up later, at the hidden cast
        List<String> polluted = new ArrayList<>();
        addRaw(polluted, 42);                                      // compiles (unchecked warning)
        System.out.println(polluted.size());                       // 1
        try {
            String first = polluted.get(0);                        // compiler-inserted (String) cast fails here
            System.out.println(first);
        } catch (ClassCastException e) {
            System.out.println("ClassCastException at the read, not at the add"); // ClassCastException at the read, not at the add
        }

        // 5. instanceof only with wildcard
        Object o = names;
        System.out.println(o instanceof List<?>);                  // true
        // System.out.println(o instanceof List<String>);
        // ❌ error: Object cannot be safely cast to List<String>

        // 6. workaround for new T(): pass a factory
        Box<StringBuilder> b = Box.create(StringBuilder::new);
        b.get().append("made by supplier");
        System.out.println(b.get());                               // made by supplier

        // 7. type info kept in a declaration can be read back (super type token idea)
        ParameterizedType st = (ParameterizedType) NameList.class.getGenericSuperclass();
        System.out.println(st.getActualTypeArguments()[0].getTypeName()); // java.lang.String
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    static void addRaw(List list, Object value) {
        list.add(value);
    }

    // static void print(List<String> a) {}
    // static void print(List<Integer> a) {}
    // ❌ error: name clash: print(List<Integer>) and print(List<String>) have the same erasure
}

class Box<T> {
    private T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    static <T> Box<T> create(Supplier<T> factory) { return new Box<>(factory.get()); }
    // T make() { return new T(); }   // ❌ error: unexpected type (required: class, found: type parameter T)
}

class NumberBox<T extends Number & Comparable<T>> {
    private T value;
    T get() { return value; }
}

class Person implements Comparable<Person> {
    final String name;
    Person(String name) { this.name = name; }
    @Override public int compareTo(Person other) { return name.compareTo(other.name); }
}

class NameList extends ArrayList<String> {}
```

## Common mistakes / gotchas
- Expecting to find out `T` at runtime (`T.class`, `new T()`) — it's gone.
- Ignoring "unchecked" warnings — they're exactly where heap pollution enters.
- Overloading on different generic parameter types → name clash after erasure.
- Creating generic arrays via `(T[]) new Object[n]` and **returning** them to callers expecting `String[]` → `ClassCastException`.
- Thinking erasure removes *all* generic info — declarations keep a `Signature` attribute readable by reflection.
- Assuming `List<String>` and `List<Integer>` have different `.class` objects.

## My doubts / to revisit
- [ ] Look at `javap -c -p` output for the `Person` bridge method myself.
- [ ] How does Jackson's `TypeReference<List<User>>` really get the type?
- [ ] Will Valhalla's specialized generics change erasure for primitives?
