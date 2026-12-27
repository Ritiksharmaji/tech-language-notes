# Switch Statement
**Source:** https://www.geeksforgeeks.org/go-language/switch-statement-in-go/

> Notes are in my own words, with my own examples.

A `switch` chooses **one** block out of many. It is a cleaner form of a long `if ... else if`.

> **The rule:** the **first** case that matches runs, and then the switch **ends by itself**. No `break` needed.

```go
package main

import "fmt"

func main() {
	light := "yellow"
	switch light {
	case "red":
		fmt.Println("Stop")
	case "yellow":
		fmt.Println("Slow down")
	case "green":
		fmt.Println("Go")
	default:
		fmt.Println("Broken light")
	}
}
```
```text
Slow down
```

`default` runs when nothing matches. It is not required.

## Different from JavaScript and Java (old form)

| | JavaScript / Java `switch` with `:` | Go |
|---|---|---|
| Without `break` | Runs into the next case | **Stops** |
| Several values | `case 1: case 2:` | `case 1, 2:` |
| Conditions like `x > 5` | Only with tricks | Yes, `switch { }` |
| `( )` around the value | Needed | Not needed |

## The types of switch

| Type | Looks like | Compares |
|---|---|---|
| **Expression switch** | `switch day { }` | Values |
| **Switch without a value** | `switch { }` | Conditions, true or false |
| **Type switch** | `switch v := x.(type) { }` | The type inside an interface |

### 1. Expression switch, several values in one case

```go
package main

import "fmt"

func main() {
	for _, month := range []int{2, 4, 12} {
		switch month {
		case 2:
			fmt.Println(month, "has 28 or 29 days")
		case 4, 6, 9, 11:
			fmt.Println(month, "has 30 days")
		default:
			fmt.Println(month, "has 31 days")
		}
	}
}
```
```text
2 has 28 or 29 days
4 has 30 days
12 has 31 days
```

You can make a variable in the first line, as with `if`:

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	answer := " YES "
	switch a := strings.ToLower(strings.TrimSpace(answer)); a {
	case "y", "yes":
		fmt.Println("accepted")
	default:
		fmt.Println("not accepted:", a)
	}
}
```
```text
accepted
```

### 2. Switch without a value
Each case is a condition. Use it in place of a long `else if`.

```go
package main

import "fmt"

func main() {
	temp := 31
	switch {
	case temp >= 40:
		fmt.Println("very hot")
	case temp >= 30:
		fmt.Println("hot")
	case temp >= 15:
		fmt.Println("nice")
	default:
		fmt.Println("cold")
	}
}
```
```text
hot
```

31 is also `>= 15`, but the first match wins. **The order matters.**

### 3. Type switch
`any` is a type that can hold every value. A type switch asks: what is really inside?

```go
package main

import "fmt"

func describe(x any) string {
	switch v := x.(type) {
	case int:
		return fmt.Sprintf("a number, doubled: %d", v*2)
	case string:
		return fmt.Sprintf("a text with %d bytes", len(v))
	case bool, float64:
		return fmt.Sprintf("bool or float64: %v", v)
	case nil:
		return "nothing"
	default:
		return fmt.Sprintf("something else: %T", v)
	}
}

func main() {
	for _, x := range []any{21, "chai", true, nil, []int{1}} {
		fmt.Println(describe(x))
	}
}
```
```text
a number, doubled: 42
a text with 4 bytes
bool or float64: true
nothing
something else: []int
```

- In a case with **one** type, `v` has this type. So `v*2` works.
- In a case with **two** types, `v` is still `any`.
- It works only on interface values such as `any`. More in [Interfaces](../09-interfaces/01-interfaces.md).

## `fallthrough`: go into the next case
If you really want the old behaviour, write `fallthrough` as the last line of a case.

```go
package main

import "fmt"

func main() {
	plan := "gold"
	switch plan {
	case "gold":
		fmt.Println("free delivery")
		fallthrough
	case "silver":
		fmt.Println("10% off")
	case "basic":
		fmt.Println("newsletter")
	}
}
```
```text
free delivery
10% off
```

**Careful:** the next case runs **without a check**. `plan` is not `"silver"`, and its block runs anyway. `fallthrough` is rare, and not allowed in a type switch or in the last case.

## Leave a case early
`break` ends the switch before the end of the block. If the switch is inside a loop, the loop goes on. To end the loop you need a label; see [Loop Control Statements](03-loop-control-statements.md).

## The compiler finds double cases

```go error
package main

import "fmt"

func main() {
	size := 2
	switch size {
	case 1, 2:
		fmt.Println("small")
	case 2, 3:
		fmt.Println("medium")
	}
}
```
```text
duplicate case 2 (constant of type int) in expression switch
```

## `if` or `switch`?

| Situation | Use |
|---|---|
| One or two conditions | `if` |
| One value, many possible answers | `switch value` |
| Many ranges (marks, prices) | `switch { }` |
| Unknown type in an `any` | Type switch |
| Waiting for channels | `select`, not `switch` |

## Common mistakes
- Writing `case n > 3:` in `switch n { }`: `cannot convert n > 3 (untyped bool value) to type int`. Remove the `n` after `switch`.
- Adding `break` to every case. It does no harm, but it is not needed.
- An empty case to "share" the next block: `case 1:` then `case 2:`. For 1 **nothing** happens. Write `case 1, 2:`.
- Putting the wide condition first in `switch { }`.

## Quick practice
1. What does Go do after a matching case?
2. How do you use one block for "sat" and "sun"?
3. Does `fallthrough` check the next case?

<details><summary>Answers</summary>

1. It leaves the switch.
2. `case "sat", "sun":`.
3. No. It runs the next block without a check.

</details>

**One line to remember:** first match runs, then it stops; no `break` needed.

---
← [Loop Control Statements](03-loop-control-statements.md) | [Section overview](README.md) · [Quick view](notes.md) | [Deadlock and Default Case in select](05-select-deadlock-and-default.md) →
