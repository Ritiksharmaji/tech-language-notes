# Final Arrays — JavaScript vs Java

> Companion to [05-final-arrays.md](../../geeksforgeeks-notes/03-arrays/05-final-arrays.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Lock the variable | `const days = [...]` | `final String[] days = {...}` |
| Reassign it | TypeError at runtime | compile error |
| Change elements | ✅ allowed | ✅ allowed |
| Make elements read-only | `Object.freeze(arr)` (shallow) | **not possible** for arrays — use `List.of` / copies |
| Read-only view | `Proxy` (rare) | `Collections.unmodifiableList` |
| Defensive copy | `[...arr]` | `arr.clone()` |

## 1. `const` and `final` lock the reference, not the contents

**JavaScript**
```js
const days = ["Sun", "Tue"];
days[1] = "Mon";                 // fine
days.push("Wed");                // fine
console.log(days);               // [ 'Sun', 'Mon', 'Wed' ]
try {
  days = [];                     // reassigning a const
} catch (e) {
  console.log(e.constructor.name); // TypeError
}
```

**Java**
```java
final String[] days = {"Sun", "Tue"};
days[1] = "Mon";                         // fine
System.out.println(Arrays.toString(days)); // [Sun, Mon]
// days = new String[7];
// ❌ cannot assign a value to final variable days
```

**What changed:** same meaning; Java catches the reassignment at compile time, and you still can't grow the array (that's arrays, not `final`).

## 2. Truly read-only contents

**JavaScript**
```js
"use strict";
const roles = Object.freeze(["user", "editor"]);
try {
  roles[0] = "admin";
} catch (e) {
  console.log(e.constructor.name); // TypeError (strict mode; non-strict ignores silently)
}
console.log(roles);                // [ 'user', 'editor' ]

const nested = Object.freeze([["a"]]);
nested[0][0] = "changed";          // freeze is shallow
console.log(nested);               // [ [ 'changed' ] ]
```

**Java**
```java
final String[] arr = {"user", "editor"};
arr[0] = "admin";                         // final does NOT stop this, and nothing can for an array

List<String> roles = List.of("user", "editor");    // truly immutable
try {
    roles.set(0, "admin");
} catch (UnsupportedOperationException e) {
    System.out.println("immutable");      // immutable
}

List<String> view = Collections.unmodifiableList(Arrays.asList(arr));
arr[1] = "owner";
System.out.println(view);                 // [admin, owner] — a view still sees array changes
```

**What changed:** JS can freeze an array itself; Java can't — you move to an immutable `List` (or hand out copies).

## 3. "Constant" arrays that aren't

**JavaScript**
```js
// config.js — exporting a const array still lets every importer mutate it
const ROLES = ["user", "editor"];
ROLES[0] = "admin";                       // any module could do this
console.log(ROLES);                       // [ 'admin', 'editor' ]

const SAFE_ROLES = Object.freeze(["user", "editor"]);
console.log(Object.isFrozen(SAFE_ROLES)); // true
```

**Java**
```java
class Config {
    public static final String[] ROLES = {"user", "editor"};          // ❌ mutable global state
    private static final String[] ROLE_DATA = {"user", "editor"};
    public static final List<String> SAFE_ROLES = List.of(ROLE_DATA); // ✅ immutable copy
    public static String[] roles() { return ROLE_DATA.clone(); }      // ✅ or hand out a copy
}
Config.ROLES[0] = "admin";
System.out.println(Arrays.toString(Config.ROLES)); // [admin, editor] — "constant" changed
Config.roles()[0] = "admin";
System.out.println(Config.roles()[0]);             // user — only the copy changed
```

**What changed:** the same bug in both; JS fixes it with `Object.freeze`, Java with `private` + `List.of` or a defensive copy.

## 4. Defensive copies in classes

**JavaScript**
```js
class Team {
  #members;
  constructor(members) { this.#members = [...members]; } // copy in
  get members() { return [...this.#members]; }            // copy out
}
const input = ["Asha", "Ravi"];
const t = new Team(input);
input[0] = "X";
t.members[1] = "Y";
console.log(t.members); // [ 'Asha', 'Ravi' ]
```

**Java**
```java
class Team {
    private final String[] members;
    Team(String[] members) { this.members = members.clone(); } // copy in
    String[] members() { return members.clone(); }             // copy out
}
String[] input = {"Asha", "Ravi"};
Team t = new Team(input);
input[0] = "X";
t.members()[1] = "Y";
System.out.println(Arrays.toString(t.members())); // [Asha, Ravi]

record Scores(int[] values) {}         // record field is final, but the array isn't
int[] raw = {1, 2};
Scores s = new Scores(raw);
raw[0] = 99;
System.out.println(s.values()[0]);     // 99 — copy in a compact constructor to prevent this
```

**What changed:** identical pattern — `private` / `#private` field + copy in + copy out. `final` (and records) don't do it for you.

## 5. Mutating a captured array inside a lambda

**JavaScript**
```js
let count = 0;                 // closures can reassign outer variables freely
[1, 2, 3].forEach(() => count++);
console.log(count);            // 3
```

**Java**
```java
// int count = 0;
// List.of(1, 2, 3).forEach(x -> count++);
// ❌ local variables referenced from a lambda expression must be final or effectively final
final int[] count = {0};       // old trick: final reference, mutable slot
List.of(1, 2, 3).forEach(x -> count[0]++);
System.out.println(count[0]);  // 3
```

**What changed:** JS closures capture variables; Java lambdas capture only (effectively) final values — a final one-element array is the classic workaround (an `AtomicInteger` or a stream `count()` is cleaner).

## Summary

| Topic | JavaScript | Java |
|---|---|---|
| Lock variable | `const` | `final` |
| Reassign attempt | TypeError (runtime) | compile error |
| Change elements | allowed | allowed |
| Freeze contents | `Object.freeze` (shallow) | impossible for arrays → `List.of` |
| Read-only view | rare (`Proxy`) | `Collections.unmodifiableList` (still a live view) |
| Public "constant" array | mutable unless frozen | mutable — keep it `private` |
| Copy in / out | `[...arr]` | `arr.clone()` |
| Mutate from lambda | just reassign | final 1-element array / `AtomicInteger` |
