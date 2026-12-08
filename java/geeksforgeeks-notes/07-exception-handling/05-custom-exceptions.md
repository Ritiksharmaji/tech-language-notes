# Customized (User-Defined) Exceptions in Java

**Source:** https://www.geeksforgeeks.org/java/user-defined-custom-exception-in-java/
**Date studied:** 2026-12-08

## Key points
- A **custom exception** is your own class for an application-specific problem: `InsufficientBalanceException`, `InvalidAgeException`, `OrderNotFoundException`...
- Why: callers can `catch` that *specific* situation separately, and the name itself documents what went wrong.
- How to create one:
  1. Extend **`Exception`** (→ checked) or **`RuntimeException`** (→ unchecked).
  2. Add constructors, usually passing a message to `super(message)`.
  3. Raise it with `throw new MyException(...)`.

```java
class InvalidAgeException extends Exception {
    InvalidAgeException(String message) { super(message); }
}
```

| | Checked custom exception | Unchecked custom exception |
|---|---|---|
| Extends | `Exception` (or a checked subclass like `IOException`) | `RuntimeException` (or a subclass) |
| Compiler enforcement | yes — catch or declare with `throws` | no |
| Good for | recoverable conditions the caller is expected to handle (validation, business rules) | programming errors / violated preconditions, or frameworks that prefer unchecked |

- **Prefer built-in exceptions** when one already fits (`IllegalArgumentException`, `IllegalStateException`, `UnsupportedOperationException`...). Create a custom one only when the caller needs to tell it apart.
- Provide the standard **four constructors** (my addition): `()`, `(String message)`, `(String message, Throwable cause)`, `(Throwable cause)` — the cause ones let you chain the original exception.
- Add **extra fields** for context (my addition): e.g. `getShortfall()`, an error code, the invalid value. Keep them `final` — exceptions should be immutable.
- Build a small **hierarchy** for an app (my addition): `BankException` → `InsufficientBalanceException`, `AccountLockedException`. Callers can catch the base type or a specific one.
- `Throwable` is `Serializable`, so add `private static final long serialVersionUID = 1L;` to avoid a lint warning (my addition).
- Naming convention: end the class name with `Exception`.
- Generic classes **can't** extend `Throwable` (`class MyEx<T> extends Exception` is a compile error) (my addition).

## Example
```java
public class Main {
    public static void main(String[] args) {
        // 1. checked custom exception: the compiler forces handling
        for (int age : new int[]{21, 15}) {
            try {
                register("Asha", age);
            } catch (InvalidAgeException e) {
                System.out.println("rejected: " + e.getMessage()); // rejected: age 15 is below 18
            }
        }

        // 2. unchecked custom exception with an extra field
        Account acc = new Account(1000);
        try {
            acc.withdraw(300);
            acc.withdraw(900);
        } catch (InsufficientBalanceException e) {
            System.out.println(e.getMessage() + ", short by " + e.getShortfall()); // balance 700, short by 200
        }

        // 3. hierarchy: catch the base type
        try {
            acc.lock();
            acc.withdraw(10);
        } catch (BankException e) {
            System.out.println("bank error: " + e.getClass().getSimpleName()); // bank error: AccountLockedException
        }

        // 4. wrapping a cause
        try {
            parseAge("twenty");
        } catch (InvalidAgeException e) {
            System.out.println(e.getMessage() + " / cause: " + e.getCause().getClass().getSimpleName());
            // not a number: twenty / cause: NumberFormatException
        }
    }

    static void register(String name, int age) throws InvalidAgeException {
        if (age < 18) throw new InvalidAgeException("age " + age + " is below 18");
        System.out.println(name + " registered at " + age);     // Asha registered at 21
    }

    static int parseAge(String text) throws InvalidAgeException {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            throw new InvalidAgeException("not a number: " + text, e);
        }
    }
}

// checked
class InvalidAgeException extends Exception {
    private static final long serialVersionUID = 1L;
    InvalidAgeException(String message) { super(message); }
    InvalidAgeException(String message, Throwable cause) { super(message, cause); }
}

// unchecked hierarchy
class BankException extends RuntimeException {
    private static final long serialVersionUID = 1L;
    BankException(String message) { super(message); }
}

class InsufficientBalanceException extends BankException {
    private static final long serialVersionUID = 1L;
    private final int shortfall;
    InsufficientBalanceException(int balance, int shortfall) {
        super("balance " + balance);
        this.shortfall = shortfall;
    }
    int getShortfall() { return shortfall; }
}

class AccountLockedException extends BankException {
    private static final long serialVersionUID = 1L;
    AccountLockedException() { super("account is locked"); }
}

class Account {
    private int balance;
    private boolean locked;
    Account(int balance) { this.balance = balance; }
    void lock() { locked = true; }
    void withdraw(int amount) {
        if (locked) throw new AccountLockedException();
        if (amount > balance) throw new InsufficientBalanceException(balance, amount - balance);
        balance -= amount;
    }
}
// class Bad<T> extends Exception {}   // ❌ error: a generic class may not extend java.lang.Throwable
```

## Common mistakes / gotchas
- Forgetting to call `super(message)` → `getMessage()` returns `null`.
- Extending `Throwable` or `Error` directly — extend `Exception` or `RuntimeException`.
- Creating a custom exception for every tiny case when a built-in one says the same thing.
- Dropping the original exception when wrapping — always pass `cause`.
- Making a checked exception for something the caller can't recover from → just annoying `throws` clauses everywhere.

## My doubts / to revisit
- [ ] Checked vs unchecked for business-rule errors in a Spring app — what's the convention?
- [ ] Is it worth overriding `fillInStackTrace()` for high-frequency "expected" exceptions?
- [ ] How do sealed classes (Java 17) work with exception hierarchies?
