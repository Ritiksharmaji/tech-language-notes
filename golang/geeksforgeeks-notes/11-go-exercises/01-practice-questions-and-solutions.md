# Practice Questions and Solutions

30 questions of my own for sections 01 to 10, three for each section, from easy to hard.

> **The rule:** write your own program first, then open the solution. If it runs and prints the same, it is right, even if the code looks different.

**How to work:** make a file `main.go`, write the code, and start it with `go run main.go`. For section 10 use `go run -race main.go` too.

| Questions | Section | Revise first |
|---|---|---|
| 1–3 | Getting started | [Quick view](../01-getting-started/notes.md) |
| 4–6 | Fundamentals | [Quick view](../02-fundamentals/notes.md) |
| 7–9 | Control statements | [Quick view](../03-control-statements/notes.md) |
| 10–12 | Functions and methods | [Quick view](../04-functions-and-methods/notes.md) |
| 13–15 | Structures | [Quick view](../05-structures/notes.md) |
| 16–18 | Arrays and slices | [Quick view](../06-arrays-and-slices/notes.md) |
| 19–21 | Strings | [Quick view](../07-strings/notes.md) |
| 22–24 | Pointers | [Quick view](../08-pointers/notes.md) |
| 25–27 | Interfaces | [Quick view](../09-interfaces/notes.md) |
| 28–30 | Concurrency | [Quick view](../10-concurrency/notes.md) |

## 01 Getting started

### Q1. Name card (easy)
Print your name, your city and the sum `2026 - 2004` on three lines.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	fmt.Println("Name: Asha")
	fmt.Println("City: Pune")
	fmt.Println("Age:", 2026-2004)
}
```
```text
Name: Asha
City: Pune
Age: 22
```

`Println` puts a space between its values and a new line at the end.

</details>

### Q2. A tidy price list (easy)
Print three items and prices in two straight columns. Hint: `%-8s` and `%6.2f` in `fmt.Printf`.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	fmt.Printf("%-8s%6.2f\n", "Tea", 12.5)
	fmt.Printf("%-8s%6.2f\n", "Samosa", 20.0)
	fmt.Printf("%-8s%6.2f\n", "Thali", 140.75)
}
```
```text
Tea      12.50
Samosa   20.00
Thali   140.75
```

`-8` means 8 places, text on the left. `6.2` means 6 places with 2 digits after the dot.

</details>

### Q3. Repair the program (easy)
This does not compile. Find the three problems.

```go error
package main

import (
	"fmt"
	"os"
)

func main() {
	total := 5
	fmt.println("Hello")
}
```
```text
"os" imported and not used
declared and not used: total
undefined: fmt.println
```

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	total := 5
	fmt.Println("Hello", total)
}
```
```text
Hello 5
```

Go does not allow unused imports or unused local variables. `Println` needs a big `P`, because only names with a capital letter can be used from another package.

</details>

## 02 Fundamentals

### Q4. Seconds to a clock (easy)
Turn `7384` seconds into hours, minutes and seconds, printed as `02:03:04`.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	const total = 7384
	h := total / 3600
	m := total % 3600 / 60
	s := total % 60
	fmt.Printf("%02d:%02d:%02d\n", h, m, s)
}
```
```text
02:03:04
```

`/` with two ints drops the rest, and `%` gives the rest.

</details>

### Q5. Average without losing the decimals (easy)
The marks are the ints 70, 85 and 90. Print the average with one decimal. Then print what you get if you forget the conversion.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	a, b, c := 70, 85, 90
	sum := a + b + c
	fmt.Printf("%.1f\n", float64(sum)/3)
	fmt.Println(sum / 3)
}
```
```text
81.7
81
```

Convert **before** you divide. `float64(sum / 3)` would be too late.

</details>

### Q6. Sizes with `iota` (medium)
Make constants `Small`, `Medium` and `Large` with the values 1, 2, 3. Use `iota` and your own type `Size`. Then print the number of bytes and of letters (runes) in `"naïve"`.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"unicode/utf8"
)

type Size int

const (
	Small Size = iota + 1
	Medium
	Large
)

func main() {
	fmt.Println(Small, Medium, Large)

	word := "naïve"
	fmt.Println(len(word), utf8.RuneCountInString(word))
}
```
```text
1 2 3
6 5
```

`iota` starts at 0 and grows by 1 on each line. `ï` needs two bytes, so `len` gives one more.

</details>

## 03 Control statements

### Q7. FizzBuzz (easy)
For 1 to 15 print `Fizz` for multiples of 3, `Buzz` for multiples of 5, `FizzBuzz` for both, or else the number. Print all on one line. Use a `switch`.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	for i := range 15 {
		n := i + 1
		switch {
		case n%15 == 0:
			fmt.Print("FizzBuzz ")
		case n%3 == 0:
			fmt.Print("Fizz ")
		case n%5 == 0:
			fmt.Print("Buzz ")
		default:
			fmt.Print(n, " ")
		}
	}
	fmt.Println()
}
```
```text
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz
```

The test for 15 comes first, because the first true case wins.

</details>

### Q8. Prime numbers (medium)
Print all prime numbers below 40. Use a label with `continue`.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
next:
	for n := 2; n < 40; n++ {
		for d := 2; d*d <= n; d++ {
			if n%d == 0 {
				continue next // not a prime: go to the next n
			}
		}
		fmt.Print(n, " ")
	}
	fmt.Println()
}
```
```text
2 3 5 7 11 13 17 19 23 29 31 37
```

A plain `continue` would only go on with the inner loop. Testing up to `d*d <= n` is enough.

</details>

### Q9. The 3n+1 game (medium)
Start with 12. If the number is even, halve it. If it is odd, take 3 times the number plus 1. Stop at 1. Print the numbers and how many steps it took.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func main() {
	n, steps := 12, 0
	for n != 1 {
		fmt.Print(n, " ")
		if n%2 == 0 {
			n /= 2
		} else {
			n = 3*n + 1
		}
		steps++
	}
	fmt.Println(n)
	fmt.Println("steps:", steps)
}
```
```text
12 6 3 10 5 16 8 4 2 1
steps: 9
```

`for` with only a condition is Go's `while`.

</details>

## 04 Functions and methods

### Q10. Statistics for any number of values (easy)
Write `stats(nums ...int)` that returns the smallest value, the biggest value and an `ok`. `ok` is `false` if there are no numbers.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func stats(nums ...int) (low, high int, ok bool) {
	if len(nums) == 0 {
		return 0, 0, false
	}
	low, high = nums[0], nums[0]
	for _, n := range nums {
		low = min(low, n)
		high = max(high, n)
	}
	return low, high, true
}

func main() {
	fmt.Println(stats(8, 3, 11))
	fmt.Println(stats())
	list := []int{5, 5}
	fmt.Println(stats(list...))
}
```
```text
3 11 true
0 0 false
5 5 true
```

Start with `nums[0]`, not with 0. With 0 the smallest of `8, 3, 11` would be wrong. `min` and `max` are built in.

</details>

### Q11. Ticket numbers (medium)
Write `newTicket(prefix string)`. It returns a function, and each call of that function gives the next ticket: `A-1`, `A-2` and so on. Two ticket machines must count separately.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func newTicket(prefix string) func() string {
	n := 0
	return func() string {
		n++
		return fmt.Sprintf("%s-%d", prefix, n)
	}
}

func main() {
	bank := newTicket("A")
	post := newTicket("P")
	fmt.Println(bank(), bank(), post(), bank())
}
```
```text
A-1 A-2 P-1 A-3
```

The inner function keeps its own `n`. This is a closure, the same as in JavaScript.

</details>

### Q12. A division that does not crash (medium)
`10 / 0` with int variables panics. Write `safeDivide(a, b int)` that returns a result and an error. Use `defer` and `recover`, and do not test `b` first.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func safeDivide(a, b int) (result int, err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("cannot divide: %v", r)
		}
	}()
	return a / b, nil
}

func main() {
	fmt.Println(safeDivide(10, 4))
	fmt.Println(safeDivide(10, 0))
}
```
```text
2 <nil>
0 cannot divide: runtime error: integer divide by zero
```

The deferred function can change `err` because the result has a name. This is for practice. In real code, `if b == 0 { return 0, errors.New(...) }` is better.

</details>

## 05 Structures

### Q13. A bank account (easy)
Make a struct `Account` with `Owner` and `Balance`. Add the methods `Deposit` and `Withdraw`. `Withdraw` returns `false` and changes nothing if there is not enough money.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func (a *Account) Deposit(n int) { a.Balance += n }

func (a *Account) Withdraw(n int) bool {
	if n > a.Balance {
		return false
	}
	a.Balance -= n
	return true
}

func main() {
	acc := Account{Owner: "Ravi"}
	acc.Deposit(100)
	fmt.Println(acc.Withdraw(30), acc.Balance)
	fmt.Println(acc.Withdraw(500), acc.Balance)
}
```
```text
true 70
false 70
```

Both methods need `*Account`, or they would change a copy.

</details>

### Q14. Order total (medium)
An `Order` has a customer (a struct with name and city) and a list of lines (a struct with item, price, count). Write a method `Total`. Orders over 500 get 10% off.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Customer struct{ Name, City string }

type Line struct {
	Item  string
	Price int
	Count int
}

type Order struct {
	Customer Customer
	Lines    []Line
}

func (o Order) Total() int {
	sum := 0
	for _, l := range o.Lines {
		sum += l.Price * l.Count
	}
	if sum > 500 {
		sum -= sum / 10
	}
	return sum
}

func main() {
	o := Order{
		Customer: Customer{"Neha", "Delhi"},
		Lines:    []Line{{"Book", 200, 2}, {"Pen", 20, 10}},
	}
	fmt.Println(o.Customer.Name, "pays", o.Total())
}
```
```text
Neha pays 540
```

200 × 2 + 20 × 10 = 600, minus 10% is 540.

</details>

### Q15. Count the points (medium)
You have a list of `Point{X, Y int}` with repeats. Count how often each point is there. Hint: a struct can be a map key.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Point struct{ X, Y int }

func main() {
	visits := []Point{{1, 2}, {0, 0}, {1, 2}, {1, 2}}

	count := map[Point]int{}
	for _, p := range visits {
		count[p]++
	}

	fmt.Println(count[Point{1, 2}], count[Point{0, 0}], count[Point{9, 9}])
	fmt.Println("different points:", len(count))
}
```
```text
3 1 0
different points: 2
```

Two structs with equal fields are equal, so they are the same key. In JavaScript two objects would be two keys in a `Map`.

</details>

## 06 Arrays and slices

### Q16. Reverse without touching the original (easy)
Write `reversed(s []int) []int`. The slice that you pass must stay the same.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"slices"
)

func reversed(s []int) []int {
	out := slices.Clone(s)
	slices.Reverse(out)
	return out
}

func main() {
	nums := []int{1, 2, 3, 4}
	fmt.Println(reversed(nums), nums)
}
```
```text
[4 3 2 1] [1 2 3 4]
```

`slices.Reverse` changes the items in place, so we work on a clone. By hand: `for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 { out[i], out[j] = out[j], out[i] }`.

</details>

### Q17. Remove repeats, keep the order (medium)
`[3 1 3 2 1]` must become `[3 1 2]`.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func unique(list []int) []int {
	seen := map[int]bool{}
	var out []int
	for _, n := range list {
		if !seen[n] {
			seen[n] = true
			out = append(out, n)
		}
	}
	return out
}

func main() {
	fmt.Println(unique([]int{3, 1, 3, 2, 1}))
}
```
```text
[3 1 2]
```

`append` works on a `nil` slice, so `var out []int` is enough. If the order does not matter, use `slices.Sort` and then `slices.Compact`.

</details>

### Q18. Merge two sorted lists (hard)
Both slices are sorted. Make one sorted slice in a single pass, without calling a sort function.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func merge(a, b []int) []int {
	out := make([]int, 0, len(a)+len(b))
	i, j := 0, 0
	for i < len(a) && j < len(b) {
		if a[i] <= b[j] {
			out = append(out, a[i])
			i++
		} else {
			out = append(out, b[j])
			j++
		}
	}
	out = append(out, a[i:]...) // one of these two is empty
	return append(out, b[j:]...)
}

func main() {
	fmt.Println(merge([]int{1, 4, 9}, []int{2, 3, 10, 12}))
	fmt.Println(merge(nil, []int{5}))
}
```
```text
[1 2 3 4 9 10 12]
[5]
```

Always take the smaller front item. When one list is finished, add the rest of the other.

</details>

## 07 Strings

### Q19. Palindrome (easy)
Is a sentence the same from both sides? Ignore spaces, signs and big or small letters.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"unicode"
)

func isPalindrome(s string) bool {
	var letters []rune
	for _, r := range s {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			letters = append(letters, unicode.ToLower(r))
		}
	}
	for i := range len(letters) / 2 {
		if letters[i] != letters[len(letters)-1-i] {
			return false
		}
	}
	return true
}

func main() {
	fmt.Println(isPalindrome("Never odd or even!"))
	fmt.Println(isPalindrome("Golang"))
}
```
```text
true
false
```

Runes, not bytes, so that letters like `é` work too.

</details>

### Q20. Most used words (medium)
Count the words in a text and print them, the most used first. Words with the same count come in alphabetical order.

<details><summary>Solution</summary>

```go
package main

import (
	"cmp"
	"fmt"
	"maps"
	"slices"
	"strings"
)

func main() {
	text := "go is fun and Go is fast and go is small"

	count := map[string]int{}
	for _, w := range strings.Fields(strings.ToLower(text)) {
		count[w]++
	}

	words := slices.Collect(maps.Keys(count))
	slices.SortFunc(words, func(a, b string) int {
		return cmp.Or(
			cmp.Compare(count[b], count[a]), // bigger count first
			cmp.Compare(a, b),               // then a to z
		)
	})

	for _, w := range words {
		fmt.Println(w, count[w])
	}
}
```
```text
go 3
is 3
and 2
fast 1
fun 1
small 1
```

A map has no fixed order, so we sort its keys. `cmp.Or` gives the first value that is not 0.

</details>

### Q21. Pack a string (hard)
Turn `"aaabccdddd"` into `"a3bc2d4"`. A single letter gets no number.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func pack(s string) string {
	runes := []rune(s)
	var b strings.Builder
	for i := 0; i < len(runes); {
		j := i
		for j < len(runes) && runes[j] == runes[i] {
			j++ // j stops at the first other letter
		}
		b.WriteRune(runes[i])
		if j-i > 1 {
			b.WriteString(strconv.Itoa(j - i))
		}
		i = j
	}
	return b.String()
}

func main() {
	fmt.Println(pack("aaabccdddd"))
	fmt.Println(pack("éé!"))
}
```
```text
a3bc2d4
é2!
```

`strings.Builder` collects the parts without making a new string each time.

</details>

## 08 Pointers

### Q22. Swap and sort two values (easy)
Write `order(a, b *int)`. After the call, the smaller number must be in the first variable.

<details><summary>Solution</summary>

```go
package main

import "fmt"

func order(a, b *int) {
	if *a > *b {
		*a, *b = *b, *a
	}
}

func main() {
	x, y := 9, 4
	order(&x, &y)
	fmt.Println(x, y)
}
```
```text
4 9
```

`a, b = b, a` without stars would swap only the function's own copies of the addresses.

</details>

### Q23. Reverse a linked list (hard)
Build the list 1 → 2 → 3 with a `Node` struct. Write `reverse(head *Node) *Node`. Do not make new nodes.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Node struct {
	Value int
	Next  *Node
}

func reverse(head *Node) *Node {
	var prev *Node
	for head != nil {
		next := head.Next // remember the rest
		head.Next = prev  // turn the arrow
		prev = head
		head = next
	}
	return prev
}

func show(n *Node) {
	for ; n != nil; n = n.Next {
		fmt.Print(n.Value, " ")
	}
	fmt.Println()
}

func main() {
	list := &Node{1, &Node{2, &Node{3, nil}}}
	show(list)
	list = reverse(list)
	show(list)
}
```
```text
1 2 3 
3 2 1
```

```
before:  1 ──► 2 ──► 3 ──► nil
after:   nil ◄── 1 ◄── 2 ◄── 3
```

</details>

### Q24. A search tree (hard)
In a binary search tree, smaller values go left and bigger ones go right. Write `Insert` and a function that prints all values in order. A value that is already there is not added again.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Tree struct {
	Value       int
	Left, Right *Tree
}

func (t *Tree) Insert(v int) *Tree {
	switch {
	case t == nil:
		return &Tree{Value: v} // free place found
	case v < t.Value:
		t.Left = t.Left.Insert(v)
	case v > t.Value:
		t.Right = t.Right.Insert(v)
	}
	return t
}

func (t *Tree) Print() {
	if t == nil {
		return
	}
	t.Left.Print()
	fmt.Print(t.Value, " ")
	t.Right.Print()
}

func main() {
	var root *Tree
	for _, v := range []int{50, 20, 70, 20, 60, 10} {
		root = root.Insert(v)
	}
	root.Print()
	fmt.Println()
}
```
```text
10 20 50 60 70
```

A method with a pointer receiver can be called on a `nil` pointer. It only panics if it opens the pointer, so we test `t == nil` first.

</details>

## 09 Interfaces

### Q25. The biggest shape (easy)
Make a `Shape` interface with `Area() float64`, and the types `Square` and `Triangle`. Write a function that returns the shape with the biggest area.

<details><summary>Solution</summary>

```go
package main

import "fmt"

type Shape interface{ Area() float64 }

type Square struct{ Side float64 }
type Triangle struct{ Base, Height float64 }

func (s Square) Area() float64   { return s.Side * s.Side }
func (t Triangle) Area() float64 { return t.Base * t.Height / 2 }

func biggest(shapes ...Shape) Shape {
	var best Shape // nil for an empty list
	for _, s := range shapes {
		if best == nil || s.Area() > best.Area() {
			best = s
		}
	}
	return best
}

func main() {
	b := biggest(Square{3}, Triangle{10, 4}, Square{4})
	fmt.Printf("%T %.1f\n", b, b.Area())
	fmt.Println(biggest() == nil)
}
```
```text
main.Triangle 20.0
true
```

`biggest` works for every type that has `Area`.

</details>

### Q26. An error with details (medium)
Write a type `StockError` that holds the item, how many you want and how many there are. `buy` returns it as an `error`. In `main`, read the missing number from the error.

<details><summary>Solution</summary>

```go
package main

import (
	"errors"
	"fmt"
)

type StockError struct {
	Item       string
	Want, Have int
}

func (e *StockError) Error() string {
	return fmt.Sprintf("%s: want %d, have %d", e.Item, e.Want, e.Have)
}

func buy(stock map[string]int, item string, n int) error {
	if have := stock[item]; n > have {
		return &StockError{item, n, have}
	}
	stock[item] -= n
	return nil // a plain nil, not a nil *StockError
}

func main() {
	stock := map[string]int{"pen": 5}

	fmt.Println(buy(stock, "pen", 2))

	err := buy(stock, "pen", 10)
	var se *StockError
	if errors.As(err, &se) {
		fmt.Println(se)
		fmt.Println("missing:", se.Want-se.Have)
	}
}
```
```text
<nil>
pen: want 10, have 3
missing: 7
```

`errors.As` looks for this error type and puts it in `se`. It needs `&se`, a pointer to a pointer, because it must fill your variable.

</details>

### Q27. Sum of a mixed list (hard)
Write `sum(v any) int`. An int counts as itself. A string counts if it is a number like `"7"`. A `[]any` counts as the sum of its items, also when lists are inside lists. All other values count as 0.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"strconv"
)

func sum(v any) int {
	switch x := v.(type) {
	case int:
		return x
	case string:
		n, err := strconv.Atoi(x)
		if err != nil {
			return 0
		}
		return n
	case []any:
		total := 0
		for _, item := range x {
			total += sum(item)
		}
		return total
	default:
		return 0
	}
}

func main() {
	data := []any{1, "7", true, nil, []any{10, "x", []any{100}}}
	fmt.Println(sum(data))
}
```
```text
118
```

1 + 7 + 10 + 100 = 118. In each case, `x` already has the right type.

</details>

## 10 Concurrency

### Q28. Many cashiers, one till (medium)
100 goroutines each add 5 to the same till, 10 times. The result must always be 5000. Use a mutex.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"sync"
)

type Till struct {
	mu    sync.Mutex
	money int
}

func (t *Till) Add(n int) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.money += n
}

func main() {
	var till Till
	var wg sync.WaitGroup
	for range 100 {
		wg.Go(func() {
			for range 10 {
				till.Add(5)
			}
		})
	}
	wg.Wait()
	fmt.Println(till.money)
}
```
```text
5000
```

Take out the lock and run with `-race` to see the warning. Reading `till.money` at the end is safe, because `Wait` has returned.

</details>

### Q29. Three workers, results in order (hard)
Six words must be turned into big letters by exactly 3 workers. The result must have the same order as the input, though the workers finish in any order.

<details><summary>Solution</summary>

```go
package main

import (
	"fmt"
	"strings"
	"sync"
)

func upperAll(words []string, workers int) []string {
	out := make([]string, len(words))
	jobs := make(chan int) // we send the index, not the word

	var wg sync.WaitGroup
	for range workers {
		wg.Go(func() {
			for i := range jobs {
				out[i] = strings.ToUpper(words[i])
			}
		})
	}

	for i := range words {
		jobs <- i
	}
	close(jobs)
	wg.Wait()
	return out
}

func main() {
	words := []string{"go", "is", "fun", "with", "many", "workers"}
	fmt.Println(upperAll(words, 3))
}
```
```text
[GO IS FUN WITH MANY WORKERS]
```

Each index is received by one worker only, so no two goroutines write the same item. No mutex is needed.

</details>

### Q30. The fastest mirror (hard)
Ask three servers for the same file at the same time and take the first answer. Give up if no answer comes in time. No goroutine may hang after that.

<details><summary>Solution</summary>

```go
package main

import (
	"context"
	"fmt"
	"time"
)

type Mirror struct {
	Name  string
	Delay time.Duration // plays the role of a slow network
}

func (m Mirror) fetch(ctx context.Context, out chan<- string) {
	select {
	case <-time.After(m.Delay):
		out <- m.Name
	case <-ctx.Done(): // too late, nobody needs us
	}
}

func fastest(limit time.Duration, mirrors ...Mirror) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), limit)
	defer cancel() // tells the slower ones to stop

	out := make(chan string, len(mirrors)) // room for all: no sender hangs
	for _, m := range mirrors {
		go m.fetch(ctx, out)
	}

	select {
	case name := <-out:
		return name, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

func main() {
	a := Mirror{"Delhi", 300 * time.Millisecond}
	b := Mirror{"Mumbai", 10 * time.Millisecond}
	c := Mirror{"Chennai", 600 * time.Millisecond}

	fmt.Println(fastest(2*time.Second, a, b, c))
	fmt.Println(fastest(20*time.Millisecond, a, c))
}
```
```text
Mumbai <nil>
 context deadline exceeded
```

This program uses most of section 10: goroutines, a buffered channel, a send-only parameter, `select` and a timeout. A **context** carries the "stop" signal: `ctx.Done()` is closed when the time is over or when `cancel` is called.

</details>

## What next?
- Solved 20 or more alone: change the questions. Read the words for Q20 from a file, or add `Delete` to the tree in Q24.
- Fewer: read the quick view of the weak section again, wait a day, and try the same questions without looking.

**One line to remember:** you learn Go from the errors of your own programs, so write first and look second.

---
← [All sections](../README.md) | [Section overview](README.md) | [All sections](../README.md) →
