# Installing Python
**Source:** https://www.geeksforgeeks.org/python/download-and-install-python-3-latest-version/

> Notes are in my own words, with my own examples.

Installing Python means getting the `python3` program on your computer. After that, each project gets its own **virtual environment**: a folder with its own packages.

> **The rule:** install Python once per computer, and make one virtual environment per project.

**What was tested:** the Python programs on this page and `python3 -m venv` were run on macOS with Python 3.15.2. The install steps for Windows, macOS and Linux were **not** run. They follow the pages on python.org and brew.sh.

After installing, this program tells you which Python you have. The output depends on your computer.

```python varies
import platform
import sys

print(platform.python_version())
print(sys.executable)
```
```text
3.15.2
/opt/homebrew/bin/python3
```

`sys.executable` is the path of the Python that is running. It is useful when you have more than one.

## First, check if you already have it

| System | Command |
|---|---|
| macOS, Linux | `python3 --version` |
| Windows | `python --version` or `py list` |

On macOS, `/usr/bin/python3` belongs to Apple's developer tools and is usually older. Leave it there and install a new one next to it.

## Windows (not run)
The way python.org recommends now is the **Python install manager**, a small tool that downloads Python versions for you.

1. Get it from the Microsoft Store, or from https://www.python.org/downloads/.
2. Open a **new** terminal.
3. Type:

```
py install 3.15
py list
python --version
```

| Command | What it does |
|---|---|
| `py install 3.15` | Adds Python 3.15 |
| `py list` | Shows the installed versions |
| `python shop.py` | Runs a file with the default version |
| `py -V:3.14 shop.py` | Runs a file with version 3.14 |

Older guides tell you to tick "Add python.exe to PATH" in an `.exe` installer. **PATH** is the list of folders where the terminal looks for programs. That installer still exists for 3.15, but you do not need it with the install manager.

## macOS (not run)
Choose **one** way.

| Way | Steps |
|---|---|
| python.org | Download the `.pkg`, open it, click through. Then double-click `Install Certificates.command` in `/Applications/Python 3.15/` |
| Homebrew (a package tool for the terminal) | `brew install python` |

The certificates step lets Python open `https` addresses safely. Homebrew users do not have this step.

## Linux (not run)
Most Linux systems already have `python3`. You may need to add the parts for virtual environments.

| System | Command |
|---|---|
| Ubuntu, Debian | `sudo apt update`, then `sudo apt install python3 python3-venv` |
| Fedora | `sudo dnf install python3` |

The version may be older than the newest one. That is usually fine for learning. Do not remove the system Python, because other programs use it.

## Virtual environments
Project A needs version 1 of a package, and project B needs version 2. With one shared place, they fight. A **virtual environment** (short: venv) gives each project its own place.

| JavaScript | Python |
|---|---|
| `node_modules` folder | `.venv` folder |
| `npm install axios` | `python -m pip install requests` |
| `package.json` (simple use) | `requirements.txt` |

**pip** is Python's package installer, like npm.

### Step 1: create it
In the project folder:

```
python3 -m venv .venv
```

On Windows write `python -m venv .venv`. `.venv` is only a name, but many editors look for it.

### Step 2: activate it
**Activate** means: in this terminal, `python` and `pip` now come from the project folder.

| Terminal | Command |
|---|---|
| macOS, Linux | `source .venv/bin/activate` |
| Windows PowerShell | `.venv\Scripts\Activate.ps1` |
| Windows cmd | `.venv\Scripts\activate.bat` |

The prompt then starts with `(.venv)`. To leave, type `deactivate`.

### Step 3: install packages (not run)

```
python -m pip install requests
python -m pip freeze > requirements.txt
```

On another computer: `python -m pip install -r requirements.txt`.

### Am I inside a venv?
Inside a venv, `sys.prefix` (the folder in use) is different from `sys.base_prefix` (the real install).

```python varies
import sys

print("In a venv:", sys.prefix != sys.base_prefix)
```
```text
In a venv: False
```

### Should `.venv` go to Git?
**No.** It is big and works only on your computer. Commit `requirements.txt`. Since Python 3.13, `venv` puts a `.gitignore` file inside the folder, so Git skips it.

## Common mistakes
- **Installing packages without a venv.** Homebrew Python and many Linux systems refuse: `error: externally-managed-environment`. The fix is a venv, not the flag `--break-system-packages`.
- **Forgetting to activate** in a new terminal. Then you get `ModuleNotFoundError: No module named 'requests'`, although you installed it.
- **PowerShell blocks the script.** The Python docs give this fix for your user: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`. It lets local scripts run, so read about it first. Or use cmd, or run `.venv\Scripts\python.exe` directly.
- **Moving or renaming the project folder.** Paths are saved inside the venv. Delete `.venv` and create it again.
- **Naming your file like a module**, for example `random.py`. Then `import random` in that folder loads your file.

## Quick practice
1. Which command creates a venv named `.venv` on macOS?
2. You open a new terminal and `import requests` fails. What did you probably forget?
3. Which one do you commit: `.venv` or `requirements.txt`?

<details><summary>Answers</summary>

1. `python3 -m venv .venv`
2. To activate the venv in this terminal.
3. `requirements.txt`.

</details>

**One line to remember:** one Python for the computer, one `.venv` for each project.

---
← [Introduction to Python](01-introduction.md) | [Section overview](README.md) · [Quick view](notes.md) | [Applications, Advantages and Disadvantages](03-applications.md) →
