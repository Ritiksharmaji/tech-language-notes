# Access Modifiers in Java

**Source:** https://www.geeksforgeeks.org/java/access-modifiers-java/
**Date studied:** 2026-12-08

## Key points
- Access modifiers decide **who can see** a class, constructor, method or field. They are the main tool for **encapsulation**: hide the data, expose only safe operations (e.g. a bank account hides `balance`, exposes `deposit()`).
- Java has **four** access levels but only **three keywords**:

| Modifier | Same class | Same package | Subclass (other package) | Anyone (other package) |
|---|---|---|---|---|
| `private` | ✅ | ❌ | ❌ | ❌ |
| *(none)* — package-private / "default" | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅ (with a catch, see below) | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

- **`private`** — only code inside the same top-level class. Usual pattern: private fields + public getters/setters (or methods that validate).
- **Default (package-private)** — no keyword at all. `default` is *not* a modifier here (the `default` keyword means something else in `switch` and interface methods).
- **`protected`** — same package + subclasses anywhere. **Catch:** a subclass in another package can use an inherited protected member only through `this`/`super` or a reference of its own (sub)type — *not* through a plain parent-type reference: `otherParent.field` ❌.
- **`public`** — visible anywhere the class itself is visible.
- **Top-level classes** can only be `public` or package-private. `private`/`protected` are allowed on **nested** classes only. One `public` top-level class per file, and the file name must match it.
- **Nested classes and private** (my addition, also mentioned in the article's notes): an outer class and its nested classes can read each other's private members (Java 11 "nestmates").
- **Modules** (my addition): since Java 9, `public` in a module that doesn't `exports` the package is not visible to other modules. So "public = everywhere" is a simplification.
- **Overriding rule** (my addition): an override can keep or **widen** access, never narrow it. `public` in parent → must be `public` in child. Error: `attempting to assign weaker access privileges; was public`.
- **Interface members** (my addition): interface methods are implicitly `public` (Java 9+ allows `private` helper methods); interface fields are implicitly `public static final`.
- **Local variables can't have access modifiers** (my addition) — `private int x;` inside a method doesn't compile.
- **Records** (my addition): record components become `private final` fields with `public` accessors automatically.
- **Rule of thumb** (my addition): start with the most restrictive (`private`) and open up only when needed. Fields almost always `private`.
- Reflection (`setAccessible(true)`) can bypass access checks, but strong encapsulation of JDK internals (Java 16/17+) blocks it for `java.*` packages.

## Example
```java
// A single-file program can't contain several packages, so cross-package rules are
// shown in comments. Everything here lives in the same (unnamed) package.
public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("Asha", 1000);
        acc.deposit(500);
        System.out.println(acc.getBalance());           // 1500
        System.out.println(acc.withdraw(2000));         // false (blocked by validation)
        System.out.println(acc.withdraw(300));          // true
        System.out.println(acc.getBalance());           // 1200

        // package-private and protected are visible within the same package
        System.out.println(acc.branchCode);             // BLR-01
        System.out.println(acc.owner);                  // Asha

        SavingsAccount s = new SavingsAccount("Ravi", 2000);
        System.out.println(s.summary());                // Ravi: 2000 @ 4%

        // nested class can read the outer class's private field (nestmates)
        System.out.println(new Main.Auditor().peek(acc)); // audited 1200

        // ❌ acc.balance = 1_000_000;
        //    error: balance has private access in BankAccount
        // ❌ acc.log("hack");
        //    error: log(String) has private access in BankAccount
        // ❌ from a class in ANOTHER package: acc.branchCode
        //    error: branchCode is not public in BankAccount; cannot be accessed from outside package
    }

    static class Auditor {   // private/protected/static allowed on nested classes
        String peek(BankAccount a) {
            return "audited " + a.getBalance();
        }
    }
}

class BankAccount {                    // package-private top-level class
    private int balance;               // only BankAccount's own code
    String branchCode = "BLR-01";      // package-private (no keyword)
    protected final String owner;      // package + subclasses

    public BankAccount(String owner, int opening) {
        this.owner = owner;
        this.balance = opening;
    }

    public void deposit(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amount;
        log("deposit " + amount);
    }

    public boolean withdraw(int amount) {
        if (amount > balance) return false;
        balance -= amount;
        log("withdraw " + amount);
        return true;
    }

    public int getBalance() {
        return balance;
    }

    private void log(String msg) {     // internal helper, hidden from callers
        // in real code this would write to a log
    }

    protected String rateLabel() {
        return "0%";
    }
}

class SavingsAccount extends BankAccount {
    SavingsAccount(String owner, int opening) {
        super(owner, opening);
    }

    @Override
    public String rateLabel() {        // widening protected → public is allowed
        return "4%";
    }
    // ❌ @Override private String rateLabel() { ... }
    //    error: rateLabel() in SavingsAccount cannot override rateLabel() in BankAccount
    //           attempting to assign weaker access privileges; was protected

    String summary() {
        // owner is protected → usable here; balance is private → must use the getter
        return owner + ": " + getBalance() + " @ " + rateLabel();
    }
}
```

## Common mistakes / gotchas
- Writing `default int x;` to mean package-private — that's a syntax error; just leave the modifier out.
- Assuming `protected` is *more* restrictive than default — it's actually **wider** (package + subclasses).
- Two `public` top-level classes in one file → `class X is public, should be declared in a file named X.java`.
- Making fields `public` "for convenience" — then you can never add validation without breaking callers.
- Forgetting that a narrowing override doesn't compile.
- Private constructors aren't a mistake — they're used for singletons and utility classes (`Math`, `Arrays`).

## My doubts / to revisit
- [ ] Try the protected cross-package catch with two real packages and `javac -d`.
- [ ] How do `module-info.java` `exports ... to` and `opens` interact with reflection?
- [ ] Is package-private a good default for classes in libraries (hide internals)?
