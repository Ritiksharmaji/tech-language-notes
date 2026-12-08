# Nested Interface in Java

**Source:** https://www.geeksforgeeks.org/java/nested-interface-in-java/
**Date studied:** 2026-12-08

## Key points
- A **nested interface** is an interface declared **inside a class or inside another interface**. Also called a member interface.
- Nested interfaces are **always implicitly `static`** — they don't belong to an instance of the outer type, so you never need an outer object to use them.
- Referred to by the qualified name: `Outer.Inner` (or import it: `import java.util.Map.Entry;`).
- **Access modifiers depend on where it's declared:**

| Declared inside | Allowed modifiers | Implicit |
|---|---|---|
| a **class** | `public`, `protected`, package-private, `private` | `static` |
| an **interface** | only `public` (writing `private`/`protected` → compile error) | `public static` |

- A class can implement the nested interface **without** implementing the outer interface/class: `class Impl implements Outer.Inner`.
- Implementing the outer interface does **not** force you to implement the nested one — they're independent types.
- **Why use them:**
  - **grouping** — the nested type only makes sense together with the outer one (e.g. `Map.Entry`, `Thread.UncaughtExceptionHandler`);
  - **namespacing** — avoid name clashes (`Button.Listener` vs `Network.Listener`);
  - **restricting access** — a `private` nested interface in a class is an internal detail;
  - **callbacks / event handlers** — `View.OnClickListener` in Android is the classic example.
- (my addition) Same idea applies to nested **classes, enums and records** — nested enums, records and interfaces are all implicitly static; only nested *classes* can be non-static (inner classes).
- (my addition) Since Java 16, **local interfaces** (declared inside a method) are allowed too, also implicitly static.

## Example
```java
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        // nested interface in a class -> Outer.Inner, no Button object needed
        Button.ClickListener logger = name -> System.out.println("clicked " + name);
        Button ok = new Button("OK");
        ok.setListener(logger);
        ok.click();                                      // clicked OK

        // nested interface in an interface; implemented without the outer one
        Shop.Discount festive = new FestiveDiscount();
        System.out.println(festive.apply(1000));         // 900

        // implementing the outer interface doesn't require the nested one
        Shop shop = new BookShop();
        System.out.println(shop.name());                 // BookShop
        System.out.println(shop instanceof Shop.Discount); // false

        // same simple name, different outers -> no clash
        Network.Listener net = msg -> System.out.println("net: " + msg);
        net.onEvent("connected");                        // net: connected

        // JDK example: Map.Entry
        Map<String, Integer> marks = new TreeMap<>(Map.of("Asha", 91, "Ravi", 84));
        for (Map.Entry<String, Integer> e : marks.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
        // Asha -> 91
        // Ravi -> 84

        // private nested interface: only usable inside Vault
        System.out.println(new Vault().open("1234"));    // opened
        // Vault.Lock l = null;
        // ❌ error: Lock has private access in Vault

        // local interface (Java 16+)
        interface Formatter { String fmt(int n); }
        Formatter rupees = n -> "Rs " + n;
        System.out.println(rupees.fmt(250));             // Rs 250
    }
}

class Button {
    interface ClickListener {                // implicitly static
        void onClick(String buttonName);
    }

    private final String name;
    private ClickListener listener;

    Button(String name) { this.name = name; }
    void setListener(ClickListener l) { this.listener = l; }
    void click() { if (listener != null) listener.onClick(name); }
}

interface Shop {
    String name();

    interface Discount {                     // implicitly public static
        int apply(int price);
    }
    // private interface Secret { }
    // ❌ error: illegal combination of modifiers: public and private
}

class FestiveDiscount implements Shop.Discount {
    public int apply(int price) { return price * 90 / 100; }
}

class BookShop implements Shop {
    public String name() { return "BookShop"; }
}

class Network {
    interface Listener { void onEvent(String msg); }
}

class Vault {
    private interface Lock { boolean unlock(String pin); }   // hidden detail

    private final Lock lock = pin -> pin.equals("1234");

    String open(String pin) { return lock.unlock(pin) ? "opened" : "denied"; }
}
```

## Common mistakes / gotchas
- Declaring a nested interface inside an interface as `private` or `protected` → compile error.
- Thinking a nested interface is tied to an outer **instance** like an inner class — it's always static.
- Forgetting the qualifier outside the outer type: `ClickListener` alone won't resolve — use `Button.ClickListener` or import it.
- Assuming `class X implements Shop` also makes `X` a `Shop.Discount` — it doesn't.

## My doubts / to revisit
- [ ] Nested types vs top-level types in the same package — style guidelines
- [ ] Local interfaces/records/enums (Java 16) — practical uses
