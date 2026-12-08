# Encapsulation in Java

**Source:** https://www.geeksforgeeks.org/java/encapsulation-in-java/
**Date studied:** 2026-12-08

## Key points
- **Encapsulation** = keep an object's data and the code that works on it together in one class, and **control access** to that data so outsiders can't put the object in a bad state.
- Recipe:
  1. Make fields `private`.
  2. Expose only the operations callers need — `public` methods (getters, setters, or better, meaningful actions like `deposit`, `withdraw`).
  3. **Validate** inside those methods.
- Access modifiers (the tool encapsulation is built on):

| Modifier | Same class | Same package | Subclass (other pkg) | Everywhere |
|---|---|---|---|---|
| `private` | ✅ | ❌ | ❌ | ❌ |
| *(none)* package-private | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅ | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

- **Benefits:** the inside can change without breaking callers (e.g. store paise instead of rupees), invariants are enforced in one place, easier testing and maintenance, read-only or write-only properties possible.
- **Costs:** more code (accessors), and badly designed getters/setters can expose everything anyway.
- **Data hiding vs encapsulation** (the article treats them as separate; many books treat data hiding as *part of* encapsulation):

| | Data hiding | Encapsulation |
|---|---|---|
| Focus | restricting access to data (`private`) | bundling data + behaviour, and controlling access |
| Goal | security / protection | modular, maintainable design |
| Scope | about fields | about the whole class design |

- The article's setter just prints "Invalid age" and ignores the value — in real code **throw `IllegalArgumentException`** so the caller knows (my addition).
- (my addition) **Getter/setter for every field is not encapsulation.** Prefer behaviour methods (`account.withdraw(100)`) over `setBalance(getBalance() - 100)`.
- (my addition) **Defensive copies:** a getter that returns an internal mutable `List`/array lets callers modify your state. Return `List.copyOf(...)` / `Collections.unmodifiableList(...)`, and copy incoming collections in constructors.
- (my addition) **Immutability** is the strongest encapsulation: `private final` fields, no setters, a `final` class (or a `record`).
- (my addition) **JavaBeans** naming convention: `getX()`, `setX()`, `isX()` for booleans — frameworks (Spring, Jackson, JPA) rely on it.

## Example
```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        Student asha = new Student("Asha", 20);
        System.out.println(asha.getName() + " " + asha.getAge()); // Asha 20

        try {
            asha.setAge(-5);
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());     // Error: age must be 0-150, got -5
        }
        System.out.println(asha.getAge());                       // 20  (unchanged)

        // behaviour methods instead of raw setters
        Account acc = new Account("Ravi");
        acc.deposit(1000);
        acc.withdraw(300);
        System.out.println(acc.getBalance());                    // 700
        try {
            acc.withdraw(5000);
        } catch (IllegalStateException e) {
            System.out.println("Error: " + e.getMessage());     // Error: insufficient funds
        }

        // defensive copy: callers can't change the internal list
        List<String> history = acc.getHistory();
        try {
            history.clear();
        } catch (UnsupportedOperationException e) {
            System.out.println("history is read-only");          // history is read-only
        }
        System.out.println(acc.getHistory());                    // [deposit 1000, withdraw 300]

        // immutable record: encapsulated by design
        Money m = new Money(250, "INR");
        System.out.println(m.amount() + " " + m.currency());     // 250 INR
        // m.amount = 10;
        // ❌ error: amount has private access in Money   (record fields are private final)
    }
}

class Student {
    private final String name;   // read-only (no setter)
    private int age;

    Student(String name, int age) {
        this.name = name;
        setAge(age);             // reuse validation
    }

    public String getName() { return name; }
    public int getAge() { return age; }

    public void setAge(int age) {
        if (age < 0 || age > 150) {
            throw new IllegalArgumentException("age must be 0-150, got " + age);
        }
        this.age = age;
    }
}

class Account {
    private final String owner;
    private long balance;                           // internal detail
    private final List<String> history = new ArrayList<>();

    Account(String owner) { this.owner = owner; }

    public void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
        history.add("deposit " + amount);
    }

    public void withdraw(long amount) {
        if (amount > balance) throw new IllegalStateException("insufficient funds");
        balance -= amount;
        history.add("withdraw " + amount);
    }

    public long getBalance() { return balance; }

    public List<String> getHistory() { return List.copyOf(history); }  // defensive copy
}

record Money(long amount, String currency) {
    Money {
        if (amount < 0) throw new IllegalArgumentException("negative money");
    }
}
```

## Common mistakes / gotchas
- Making fields `private` but adding a public setter for each with no checks — effectively public fields.
- Returning internal mutable objects (`List`, arrays, `Date`) directly from getters.
- Silently ignoring invalid input in a setter (as the article does) instead of throwing.
- Validating in the setter but bypassing it in the constructor (assign directly) — call the validating method or check in both places.
- `protected` is wider than people think — it also opens the field to the **whole package**.

## My doubts / to revisit
- [ ] When are Lombok `@Getter/@Setter` fine vs harmful for encapsulation?
- [ ] Encapsulation at module level (JPMS `exports`) — see packages note
