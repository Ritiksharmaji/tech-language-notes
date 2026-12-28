# GUI Libraries
**Source:** https://www.geeksforgeeks.org/python/python3-gui-application-overview/

> Notes are in my own words, with my own examples.

**GUI** means graphical user interface: a program with a window, buttons and text boxes. Python needs a library for this.

> **The rule:** make a window, put **widgets** in it, connect functions to events, and start the **event loop**.

- A **widget** is one part of the window: a button, a label, a text box.
- The **event loop** waits for clicks and keys, and calls your functions. In a browser JavaScript has one all the time. Here you start it with `mainloop()`.

> **How this page was tested:** the checker's Python (Homebrew 3.15) has no Tkinter, so it skips these blocks. I ran them with macOS's own Python 3.9.6 and Tk 8.5, without a person clicking: a script pressed the buttons and closed the windows. The library table was not tested.

## The main libraries

| Library | Install | Good for | Look |
|---|---|---|---|
| **Tkinter** | Usually comes with Python | Learning, small tools | Simple |
| **PyQt / PySide** | `pip install PyQt6` or `PySide6` | Big desktop programs | Modern, many widgets |
| **Kivy** | `pip install kivy` | Touch screens and mobile apps | Its own style |
| **wxPython** | `pip install wxPython` | Desktop programs that look native | Like the operating system |

**Which one?**

| Situation | Choose |
|---|---|
| First GUI program | Tkinter |
| Professional desktop program | PySide6 or PyQt6 |
| Must also run on a phone | Kivy |
| Must look like other programs of the system | wxPython |

PyQt and PySide are two Python packages for the same library, **Qt**. The code is almost the same. The **licences** differ, so read them before you sell a program.

## Do I have Tkinter?

```bash
python3 -m tkinter
```

A small test window should open. If you see a `ModuleNotFoundError` with `_tkinter` in it, this Python was installed without it. With Homebrew there is a separate `python-tk` package. On Ubuntu or Debian it is `python3-tk`.

## The first window

```python no-run
import tkinter as tk

window = tk.Tk()
window.title("Hello")

label = tk.Label(window, text="Good morning")
label.pack(padx=40, pady=20)

window.mainloop()
```

| Line | Does |
|---|---|
| `tk.Tk()` | Makes the main window |
| `tk.Label(window, ...)` | Makes a text, inside `window` |
| `.pack()` | Puts it on the screen. Without it, you see nothing |
| `.mainloop()` | Shows the window and waits, until it is closed |

## A window that does something
`ttk` is the newer set of widgets inside Tkinter. It looks better.

```python no-run
import tkinter as tk
from tkinter import ttk

window = tk.Tk()
window.title("Bill")

amount = tk.StringVar(master=window)
result = tk.StringVar(master=window, value="Type an amount")


def calculate():
    try:
        value = float(amount.get())
    except ValueError:
        result.set("Please type a number")
        return
    result.set(f"With tax: {value * 1.05:.2f}")


entry = ttk.Entry(window, textvariable=amount)
button = ttk.Button(window, text="Calculate", command=calculate)
output = ttk.Label(window, textvariable=result)

entry.grid(row=0, column=0, padx=10, pady=10)
button.grid(row=0, column=1, padx=10)
output.grid(row=1, column=0, columnspan=2, pady=10)

window.mainloop()
```

- **`StringVar`** is a value that is connected to a widget. Change it, and the screen changes. It is a little like state in React.
- **`command=calculate`** has no brackets. You give the function, and Tkinter calls it later.
- With `200` in the box, the label shows `With tax: 210.00`. With `abc`, it shows `Please type a number`.

## Common widgets

| Widget | For | HTML |
|---|---|---|
| `Label` | Text | `<span>` |
| `Button` | A click | `<button>` |
| `Entry` | One line of text | `<input>` |
| `Text` | Many lines | `<textarea>` |
| `Checkbutton` | Yes or no | `<input type="checkbox">` |
| `Frame` | A box around other widgets | `<div>` |

## Placing the widgets

| Method | How | Use it for |
|---|---|---|
| `pack()` | One after the other | Very simple windows |
| `grid(row=, column=)` | Rows and columns | Most windows and forms |
| `place(x=, y=)` | Exact position | Rarely |

Do not use `pack` and `grid` in the **same** parent.

## Do something later: `after`
A long job stops the event loop, and the window freezes. `after(ms, function)` is like `setTimeout`.

```python no-run
import tkinter as tk

window = tk.Tk()
label = tk.Label(window, text="3", font=("Arial", 30))
label.pack(padx=40, pady=20)


def tick(seconds):
    label.config(text=str(seconds))
    if seconds > 0:
        window.after(1000, tick, seconds - 1)


tick(3)
window.mainloop()
```

Never use `time.sleep(1)` here. The window cannot answer while Python sleeps.

## Keep the logic outside the window
Then you can test it without a GUI. This block runs anywhere:

```python
def bill_text(typed):
    try:
        value = float(typed)
    except ValueError:
        return "Please type a number"
    return f"With tax: {value * 1.05:.2f}"


print(bill_text("200"))
print(bill_text("abc"))
```
```text
With tax: 210.00
Please type a number
```

## When to use a GUI library
- **Yes:** a small tool for people who do not use the terminal.
- **Yes:** the program must work without internet.
- **No:** many users on many devices. A web page is easier to share.

## Common mistakes
- `command=calculate()` with brackets. The function runs once at the start, and the button does nothing.
- Forgetting `pack()` or `grid()`. The widget exists, but you cannot see it.
- Forgetting `mainloop()`. The program ends, and the window closes at once.
- `label = tk.Label(...).pack()`. `pack` returns `None`, so `label` is `None`. Use two lines.
- Mixing `pack` and `grid` in one parent. Depending on the Tk version you get an error, or a wrong or frozen window. Choose one.
- Naming your file `tkinter.py`. Python then imports your file.

## Quick practice
1. What does the event loop do?
2. What is wrong with `Button(window, command=save())`?
3. You need a form with labels on the left and boxes on the right. `pack` or `grid`?

<details><summary>Answers</summary>

1. It waits for clicks and keys, and calls your functions.
2. The brackets call `save` at once. Write `command=save`.
3. `grid`

</details>

**One line to remember:** window, widgets, functions, `mainloop()`: start with Tkinter, and move to Qt when the program grows.

---
← [DSA Libraries](03-dsa-libraries.md) | [Section overview](README.md) · [Quick view](notes.md) | [Quick view](notes.md) →
