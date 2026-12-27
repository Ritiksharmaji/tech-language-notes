# Installing Go on macOS
**Source:** https://www.geeksforgeeks.org/go-language/how-to-install-golang-on-macos/

> Notes are in my own words, with my own examples.

On a Mac you install Go in one of two ways: the **official package** (a `.pkg` file) or **Homebrew** (a tool that installs programs from the terminal).

> **The rule:** choose **one** way, open a new terminal, and check with `go version`.

**What was tested:** the check commands below were run on a Mac with Go from Homebrew. The install steps themselves were not run again. The `.pkg` steps come from go.dev/doc/install.

## Before you start
Go 1.27 needs **macOS 13 (Ventura) or later**. Find your chip:

```
uname -m
```

| Answer | Chip | File from go.dev/dl |
|---|---|---|
| `arm64` | Apple silicon (M1 and later) | `darwin-arm64.pkg` |
| `x86_64` | Intel | `darwin-amd64.pkg` |

**darwin** is the name of the system under macOS. In Go it always means "Mac".

## Way 1: the official package
1. Open **https://go.dev/dl/** and download the `.pkg` for your chip.
2. Open it and follow the steps.
3. Close the terminal and open a new one.
4. Run `go version`.

Go is now in `/usr/local/go`. The package also adds `/usr/local/go/bin` to your **PATH**, the list of folders where the terminal looks for commands.

## Way 2: Homebrew
If you already use Homebrew:

```
brew install go
go version
```

## Which way?

| | Package | Homebrew |
|---|---|---|
| Needs another tool | No | Yes, Homebrew |
| Update | Download the new `.pkg` | `brew upgrade go` |
| Remove | Delete `/usr/local/go` and `/etc/paths.d/go` | `brew uninstall go` |
| Good for | A simple start | People who already use `brew` |

## Check that it works
A program can tell you about the Go that built it:

```go varies
package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("Version:", runtime.Version())
	fmt.Println("System: ", runtime.GOOS)
	fmt.Println("Chip:   ", runtime.GOARCH)
}
```
```text
Version: go1.27.4
System:  darwin
Chip:    arm64
```

This output depends on your Mac and your Go version.

To run it, make a project:

```
mkdir hello
cd hello
go mod init example/hello
```

`go mod init` makes `go.mod`, the file that names your project, like `package.json`. Save the program as `main.go` in the same folder and run `go run .`

## Useful questions for `go env`

| Command | Tells you | On the test Mac |
|---|---|---|
| `go env GOROOT` | Where Go itself is | A folder inside `/opt/homebrew` |
| `go env GOPATH` | Where packages and tools go | `go` in the home folder |
| `which go` | Which `go` the terminal uses | `/opt/homebrew/bin/go` |

You do not set GOROOT or GOPATH yourself. With `go.mod` your project can be in any folder.

## Use tools from `go install`
`go install` puts tools in the `bin` folder of GOPATH. To use them by name, add this line to `~/.zshrc`:

```
export PATH="$PATH:$(go env GOPATH)/bin"
```

`~/.zshrc` is a file that the Mac terminal reads each time it opens.

## Build for another system
A Mac can build a program for Windows or Linux. Tell Go the target with two words before the command:

```
GOOS=windows GOARCH=amd64 go build
```

In the project `example/hello` this makes `hello.exe`. It was built on the Mac, but it runs only on Windows.

## Common mistakes
- Installing **both** ways. Then two Go versions exist, and the terminal uses the first one in PATH. `which go` shows which.
- Seeing `command not found: go` in the **old** terminal. Open a new one.
- Taking the Intel file for an M-series Mac. Check with `uname -m`.
- Setting GOROOT in `~/.zshrc` because an old guide says so. Remove it; Go finds its own folder.

## Quick practice
1. `uname -m` prints `arm64`. Which file do you download?
2. How do you see which `go` the terminal uses?
3. What does `darwin` mean?

<details><summary>Answers</summary>

1. The one with `darwin-arm64.pkg`.
2. `which go`.
3. macOS.

</details>

**One line to remember:** one way to install, a new terminal, `go version`.

---
← [Installing Go on Windows](02-install-on-windows.md) | [Section overview](README.md) · [Quick view](notes.md) | [Hello World](04-hello-world.md) →
