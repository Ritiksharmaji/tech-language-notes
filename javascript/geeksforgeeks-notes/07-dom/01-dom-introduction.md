# DOM Introduction

**Source:** https://www.geeksforgeeks.org/javascript/dom-document-object-model/
**Date studied:** 2026-12-07

## Key points
- The **DOM (Document Object Model)** is the browser's live, in-memory **tree of objects** built from the HTML. JavaScript reads and changes the page through this tree, not through the HTML text.
- Every piece of the page is a **node**: the document itself, elements (`<p>`), text inside elements, comments.
- The tree starts at `document` → `<html>` → `<head>` / `<body>` → nested elements.
- `window` is the global object of the tab (part of the BOM, the Browser Object Model); `window.document` is the entry point to the DOM.
- The DOM is **live**: change a node and the page re-renders — no reload needed.
- Interface chain (each level adds features):

| Interface | What it adds | Example |
|-----------|--------------|---------|
| `EventTarget` | `addEventListener`, `dispatchEvent` | `window`, any node |
| `Node` | tree links: `parentNode`, `childNodes`, `textContent` | text nodes, elements |
| `Element` | attributes, `classList`, `querySelector` | `<svg>`, `<div>` |
| `HTMLElement` | `style`, `dataset`, `hidden`, `click()` | `<div>`, `<button>` |
| `HTMLInputElement` etc. | tag-specific stuff: `value`, `checked` | `<input>` |

- Common jobs and the API for each:

| Job | API |
|-----|-----|
| Find one element | `document.querySelector(".card")`, `document.getElementById("id")` |
| Find many | `document.querySelectorAll("li")` |
| Read/write text | `el.textContent` |
| Read/write markup | `el.innerHTML` (careful — see gotchas) |
| Create & insert | `document.createElement("li")`, `parent.append(child)` |
| Remove | `el.remove()` |
| Styles / classes | `el.style.color`, `el.classList.add("active")` |
| React to the user | `el.addEventListener("click", fn)` |

- **`textContent` vs `innerHTML`:** `textContent` treats the value as **plain text** (safe); `innerHTML` **parses it as HTML** — if the string comes from a user, it can inject scripts (**XSS**) (my addition).
- `append()` accepts several nodes *and* plain strings; the older `appendChild()` takes exactly one node (my addition).
- Scripts must run **after** the elements exist: put `<script>` at the end of `<body>`, use `<script defer>`, or wait for `DOMContentLoaded` (my addition).

## Example
```html
<!doctype html>
<html>
  <body>
    <h1 id="title">Shopping list</h1>
    <input id="item" placeholder="Add an item" />
    <button id="add">Add</button>
    <ul id="list"></ul>

    <script>
      const title = document.getElementById("title");
      const input = document.querySelector("#item");
      const list = document.querySelector("#list");

      console.log(title.textContent);      // "Shopping list"
      console.log(title.nodeName);         // "H1"
      console.log(title.parentNode === document.body); // true

      function addItem(text) {
        const li = document.createElement("li");
        li.textContent = text;             // plain text → safe even for "<b>hi</b>"
        list.append(li);
      }

      document.querySelector("#add").addEventListener("click", () => {
        const text = input.value.trim();
        if (!text) return;                 // ignore empty input
        addItem(text);
        input.value = "";
        title.textContent = `Shopping list (${list.children.length})`;
      });

      addItem("Milk");                     // page starts with 1 item
      // Type "Bread" + click Add → list shows Milk, Bread; heading "Shopping list (2)"
      // Type "<img src=x onerror=alert(1)>" + click Add → shown as literal text, no alert
    </script>
  </body>
</html>
```

## Common mistakes / gotchas
- **Script runs too early:** a `<script>` in `<head>` without `defer` runs before `<body>` exists → `getElementById` returns `null` → `null.addEventListener` throws `TypeError`.
- `el.innerHTML = userInput` is an **XSS hole**. Use `textContent` for text, or build nodes with `createElement`.
- `el.innerHTML += "..."` re-parses the whole element — existing child nodes are recreated and **lose their event listeners**.
- `getElementsByTagName` / `getElementsByClassName` return a **live `HTMLCollection`**; `querySelectorAll` returns a **static `NodeList`**. They are not the same type (the article lumps them together).
- Attributes are **not** child nodes in the tree — read them with `getAttribute` / properties, not `childNodes`.
- The article's table example uses a `<ROWS>` tag and an input with `type=".text"` — neither is valid HTML; browsers just silently recover.
- `childNodes` includes whitespace **text nodes**; use `children` when you only want elements (my addition).

## My doubts / to revisit
- [ ] Live `HTMLCollection` vs static `NodeList` — test what happens when I add elements after selecting ([DOM Elements](02-dom-elements.md))
- [ ] Inline `onclick="..."` vs `addEventListener` — why the second is preferred ([addEventListener](04-addeventlistener.md))
