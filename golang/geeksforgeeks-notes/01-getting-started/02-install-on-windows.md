# Installing Go on Windows
**Source:** https://www.geeksforgeeks.org/go-language/how-to-install-go-on-windows/

> Notes are in my own words, with my own examples.

To install Go on Windows, download the **MSI file** (a Windows installer) from the official site and click through it.

> **The rule:** install from **go.dev/dl**, open a **new** terminal, and check with `go version`.

**Not tested here:** these notes were written on a Mac. The Windows steps come from the official install page (go.dev/doc/install) and were **not run**. The Go program and the errors on this page were run on macOS.

## Before you start

| Question | Answer |
|---|---|
| Which Windows? | Windows 10 or later, or Windows Server 2016 or later |
| Which file for a normal PC? | `windows-amd64.msi` (Intel **and** AMD, 64-bit) |
| Which file for an ARM laptop? | `windows-arm64.msi` |
| Which file for old 32-bit Windows? | `windows-386.msi` |

To see your type: **Settings → System → About → System type**.

"amd64" is only the name of the 64-bit design. It is also right for Intel.

## Install, step by step
1. Open **https://go.dev/dl/**.
2. Download the `.msi` file for your PC, for example `go1.27.5.windows-amd64.msi`.
3. Open the file. Click **Next**, accept the licence, keep the folder, click **Install**.
4. Close every open terminal.
5. Open a new one: Start menu → type `cmd` → Enter.
6. Check:

```
go version
```

You should see one line with the version and `windows/amd64`.

The installer puts Go in `Program Files` and changes the **PATH** for you. PATH is the list of folders where Windows looks for commands.

**Why a new terminal?** A terminal reads PATH only once, when it opens. An old window does not know about Go.

## MSI or ZIP?

| | MSI | ZIP |
|---|---|---|
| Installs by clicking | Yes | No, you unpack it yourself |
| Sets PATH | Yes | No, you do it |
| Choose it when | Normal use | You may not run installers |

## Your first program on Windows

```
mkdir hello
cd hello
go mod init example/hello
notepad main.go
```

`go mod init` makes `go.mod`, the file that names your project. It is like `package.json`. Put this in `main.go`:

```go
package main

import (
	"fmt"
	"path/filepath"
)

func main() {
	file := filepath.Base("reports/march.txt")
	fmt.Println("Go works. File name:", file)
}
```
```text
Go works. File name: march.txt
```

Then run it, or build it:

| Command | Result |
|---|---|
| `go run .` | Runs the program, keeps no program file in the folder |
| `go build` | Makes `hello.exe` |
| `hello.exe` | Runs it in Command Prompt |
| `.\hello.exe` | Runs it in PowerShell |

The `.exe` name comes from the last part of the module name, `example/hello`.

## Folders to know

| Name | What it is | See it with |
|---|---|---|
| GOROOT | Where Go itself is | `go env GOROOT` |
| GOPATH | Your Go folder: downloaded packages and tools | `go env GOPATH` |
| `GOPATH\bin` | Tools from `go install` | Add it to PATH to use them by name |

You do **not** need to set GOROOT or GOPATH yourself. Many older guides say you must, and that your code must be inside GOPATH. With modules (`go.mod`) your project can be in any folder.

## Update or remove
- **Update:** download the newer MSI and run it.
- **Remove:** Settings → Apps → find Go → Uninstall.

## Common mistakes
- Checking in the **old** terminal. Windows says it does not know `go`. Open a new one.
- Downloading the arm64 file for an Intel PC, or the file for another system.
- Saving the program as `main.go.txt` in Notepad. Choose "All files" when saving, or use VS Code with the Go extension.
- Running `go run .` in a folder without Go files. The message is `no Go files in ...`.
- Following an old guide that sets GOROOT by hand. After an update it can point to the wrong place.

## Quick practice
1. Your PC has an Intel 64-bit processor. Which file?
2. The install worked, but `go` is not found. What do you try first?
3. Do you have to put your project inside GOPATH?

<details><summary>Answers</summary>

1. `windows-amd64.msi`.
2. Close the terminal and open a new one.
3. No. With `go.mod` any folder is fine.

</details>

**One line to remember:** MSI from go.dev/dl, new terminal, `go version`.

---
← [Introduction to Go](01-introduction.md) | [Section overview](README.md) · [Quick view](notes.md) | [Installing Go on macOS](03-install-on-macos.md) →
