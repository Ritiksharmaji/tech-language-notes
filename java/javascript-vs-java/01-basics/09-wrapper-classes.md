# Wrapper Classes — JavaScript vs Java

> Companion to [09-wrapper-classes.md](../../geeksforgeeks-notes/01-basics/09-wrapper-classes.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

JavaScript has wrappers too — `Number`, `String`, `Boolean` — and it "autoboxes" every time you call a method on a primitive. The difference is that in Java you meet the wrapper **types** directly (`List<Integer>`).

| | JavaScript | Java |
|---|---|---|
| Wrappers | `Number`, `String`, `Boolean`, `BigInt`, `Symbol` | `Byte Short Integer Long Float Double Character Boolean` |
| Autoboxing | when calling a method: `(5).toFixed(1)` | when an object is needed: `Integer n = 25;`, `list.add(5)` |
| Collections of numbers | `[1, 2, 3]` holds primitives | `List<Integer>` — must be boxed |
| `new Number(5)` / `new Integer(5)` | legal, but an object (avoid) | deprecated for removal |
| Parse `"12a"` | `parseInt` → `12`, `Number` → `NaN` | `Integer.parseInt` → `NumberFormatException` |
| Missing value | `undefined` → `NaN` in math | `null` → `NullPointerException` when unboxed |

## 1. Boxing happens behind your back

**JavaScript**
```js
const n = 25;
console.log(n.toFixed(1));            // 25.0 — n is briefly wrapped in a Number object
const boxed = new Number(25);         // explicit wrapper (don't do this)
console.log(typeof n, typeof boxed);  // number object
console.log(boxed + 25);              // 50 — unwrapped for math
```

**Java**
```java
Integer boxed = 25;                 // autoboxing: Integer.valueOf(25)
int raw = boxed;                    // unboxing: boxed.intValue()
System.out.println(boxed + raw);    // 50
System.out.println(boxed.doubleValue()); // 25.0
Number num = 3.75;                  // boxed to Double, seen as its superclass Number
System.out.println(num.getClass().getSimpleName() + " " + num.intValue()); // Double 3
```

**What changed:** same idea, but in Java the wrapper is a type you write (`Integer`) and the compiler inserts `valueOf` / `intValue()` calls.

## 2. Collections need wrappers

**JavaScript**
```js
const marks = [90, 75, 1];            // plain numbers, no boxing
let total = 0;
for (const m of marks) total += m;
console.log(total);                   // 166
marks.splice(1, 1);                   // remove by index
marks.splice(marks.indexOf(1), 1);    // remove by value
console.log(marks);                   // [ 90 ]
```

**Java**
```java
List<Integer> marks = new ArrayList<>();   // List<int> is not allowed
marks.add(90);                              // autoboxed
marks.add(75);
marks.add(1);
int total = 0;
for (int m : marks) total += m;            // unboxed
System.out.println(total);                 // 166
marks.remove(1);                           // remove(int index) → removes 75
marks.remove(Integer.valueOf(1));          // remove(Object)    → removes the value 1
System.out.println(marks);                 // [90]
```

**What changed:** generics only take objects, so numbers in a Java collection are always boxed — and `remove(1)` vs `remove(Integer.valueOf(1))` mean different things.

## 3. Parsing strings

**JavaScript**
```js
console.log(parseInt("21") + 1);         // 22
console.log(parseInt("12a"));            // 12   (stops at the first bad char!)
console.log(Number("12a"));              // NaN
console.log(Number.parseFloat("99.5"));  // 99.5
console.log((255).toString(16), (10).toString(2)); // ff 1010
```

**Java**
```java
System.out.println(Integer.parseInt("21") + 1);   // 22
try {
    Integer.parseInt("12a");
} catch (NumberFormatException e) {
    System.out.println(e.getMessage());           // For input string: "12a"
}
Double price = Double.valueOf("99.5");            // valueOf → wrapper, parseXxx → primitive
System.out.println(price.intValue());             // 99
System.out.println(Integer.toString(255, 16) + " " + Integer.toBinaryString(10)); // ff 1010
```

**What changed:** Java parsing is strict and throws on bad input instead of returning `NaN` or a partial number.

## 4. Equality: `===` vs `==` vs `equals`

**JavaScript**
```js
console.log(128 === 128);                         // true  (primitives compare by value)
console.log(new Number(5) === new Number(5));     // false (two objects)
console.log(new Number(5).valueOf() === 5);       // true
```

**Java**
```java
Integer a1 = 127, a2 = 127;
Integer b1 = 128, b2 = 128;
System.out.println(a1 == a2);        // true  (Integer cache: -128..127 share objects)
System.out.println(b1 == b2);        // false (two different objects)
System.out.println(b1.equals(b2));   // true  (always compare wrappers with equals)
System.out.println(Long.valueOf(5).equals(5)); // false (Long vs Integer are never equal)
```

**What changed:** JS code almost never holds number objects, so `===` just works. Java code holds `Integer` objects all the time, so `==` compares identity and silently breaks above 127.

## 5. Missing values: `undefined` vs `null`

**JavaScript**
```js
const stock = new Map([["pen", 10]]);
const missing = stock.get("pencil");
console.log(missing);               // undefined
console.log(missing + 1);           // NaN — no crash, just a bad value
console.log(stock.get("pencil") ?? 0); // 0
```

**Java**
```java
Map<String, Integer> stock = new HashMap<>();
stock.put("pen", 10);
Integer missing = stock.get("pencil");          // null — fine as an Integer
System.out.println(missing);                    // null
try {
    int n = stock.get("pencil");                // unboxing null
} catch (NullPointerException e) {
    System.out.println("NPE when unboxing null"); // NPE when unboxing null
}
System.out.println(stock.getOrDefault("pencil", 0)); // 0
```

**What changed:** JS quietly produces `NaN`; Java throws `NullPointerException` the moment a `null` wrapper is unboxed.

## 6. Constants and helper methods

**JavaScript**
```js
console.log(Number.MAX_SAFE_INTEGER);          // 9007199254740991
console.log(Number.isInteger(5.0));            // true
console.log(/\d/.test("7"), "a".toUpperCase()); // true A
console.log(Math.max(3, 9));                   // 9
```

**Java**
```java
System.out.println(Integer.MAX_VALUE);                       // 2147483647
System.out.println(Character.isDigit('7') + " " + Character.toUpperCase('a')); // true A
System.out.println(Integer.max(3, 9));                       // 9
System.out.println(Boolean.parseBoolean("YES"));             // false (only "true", any case)
```

**What changed:** Java keeps per-type helpers on each wrapper class (`Integer`, `Character`, `Boolean`); JS spreads them over `Number`, `Math`, regexes and string methods.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Number object | `new Number(5)` (avoid) | `Integer.valueOf(5)` / autobox |
| List of numbers | `[1, 2, 3]` | `List<Integer>` |
| Parse int | `parseInt` / `Number` | `Integer.parseInt` (throws) |
| Compare values | `===` | `equals` (not `==`) |
| Missing value in math | `NaN` | `NullPointerException` |
| Default for missing key | `map.get(k) ?? 0` | `map.getOrDefault(k, 0)` |
| Max int | `Number.MAX_SAFE_INTEGER` | `Integer.MAX_VALUE` |
| To hex | `n.toString(16)` | `Integer.toString(n, 16)` |
