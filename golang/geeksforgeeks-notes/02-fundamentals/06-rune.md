# Rune
**Source:** https://www.geeksforgeeks.org/go-language/rune-in-golang/

> Notes are in my own words, with my own examples.

A **rune** is **one character**, stored as its number.

> **The rule:** `rune` = `int32` = the **Unicode number** of a character. It is written in **single quotes**.

**Unicode** is a world-wide list that gives every character a number: `A` is 65, `₹` is 8377.

```go
package main

import "fmt"

func main() {
	letter := 'A'
	fmt.Println(letter)
	fmt.Printf("%c %d %U %T\n", letter, letter, letter, letter)
}
```
```text
65
A 65 U+0041 int32
```

`Println` shows the number, because a rune **is** a number. `%c` shows the character.

| Verb | Shows |
|---|---|
| `%c` | The character: `A` |
| `%d` | The number: `65` |
| `%U` | The Unicode form: `U+0041` |
| `%q` | The character in quotes: `'A'` |

`%T` prints `int32`, because `rune` is only another name for it.

## Three kinds of quotes

| Written | Type | Meaning |
|---|---|---|
| `'A'` | `rune` | One character |
| `"A"` | `string` | Text, 0 or more characters |
| `` `A` `` | `string` | Text exactly as written, also over many lines |

In JavaScript `'A'` and `"A"` are the same. In Go they are different types. Java's `char` is closer, but a rune has room for **every** character, also emoji.

```go error
package main

import "fmt"

func main() {
	grade := 'AB'
	fmt.Println(grade)
}
```
```text
more than one character in rune literal
```

## Rune or byte?
A string is stored as **bytes** (small numbers from 0 to 255). Go uses UTF-8: a simple letter needs 1 byte, other characters need 2 to 4.

| Character | Unicode number | Bytes |
|---|---|---|
| `a` | 97 | 1 |
| `é` | 233 | 2 |
| `₹` | 8377 | 3 |
| `😀` | 128512 | 4 |

```go
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	price := "₹50"
	fmt.Println(len(price))
	fmt.Println(utf8.RuneCountInString(price))
}
```
```text
5
3
```

- `len` counts **bytes**: 3 + 1 + 1 = 5.
- `RuneCountInString` counts **characters**: 3.

## Walk through a string

```go
package main

import "fmt"

func main() {
	word := "né!"
	for i, r := range word {
		fmt.Printf("position %d: %c\n", i, r)
	}
	fmt.Println(word[1])
}
```
```text
position 0: n
position 1: é
position 3: !
195
```

- `range` gives **whole characters**. The position jumps from 1 to 3, because `é` needs 2 bytes.
- `word[1]` gives **one byte**. 195 is only the first half of `é`.

| | `word[i]` | `range word` |
|---|---|---|
| Gives | A byte | A rune |
| Safe for all languages | No | **Yes** |

## Change characters: use `[]rune`
You cannot change a letter in a string. Turn it into a list of runes, change it, and turn it back.

```go
package main

import "fmt"

func main() {
	letters := []rune("café")
	letters[3] = 'e'
	fmt.Println(string(letters))
	fmt.Println(len(letters))
}
```
```text
cafe
4
```

## Calculate and test
A rune is a number, so you can add to it. The package `unicode` answers questions about characters.

```go
package main

import (
	"fmt"
	"unicode"
)

func main() {
	fmt.Printf("%c\n", 'a'+2)
	fmt.Println('7' - '0')
	fmt.Println(unicode.IsLetter('é'), unicode.IsDigit('x'))
	fmt.Printf("%c\n", unicode.ToUpper('é'))
}
```
```text
c
7
true false
É
```

`'7' - '0'` turns the character 7 into the number 7.

## When to use runes
- Count letters, turn text around, check each character.
- Any text from users. Names and emoji are not only a-z.
- For plain work (join, search, split), stay with `string`.

## One more detail
Some characters on the screen are made of **more than one** rune. A family emoji or `e` + a separate accent looks like one character, but the count is higher. For everyday text, runes are enough.

## Common mistakes
- `'hello'` for text. Use `"hello"`.
- `string(65)` to get `"65"`. You get `"A"`. `go vet` warns about it. Use `strconv.Itoa(65)`.
- `"a" + 'b'`: `mismatched types untyped string and untyped rune`. Write `"a" + string('b')`.
- Using `len` to count letters.

## Quick practice
1. What does `fmt.Println('B')` print?
2. What is `len("é")`?
3. Which loop gives whole characters?

<details><summary>Answers</summary>

1. 66.
2. 2.
3. `for _, r := range text`.

</details>

**One line to remember:** a string is bytes; a rune is one whole character, stored as a number.

---
← [Constants](05-constants.md) | [Section overview](README.md) · [Quick view](notes.md) | [Operators](07-operators.md) →
