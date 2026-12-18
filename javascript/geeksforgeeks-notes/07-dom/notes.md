## ===== DOM (Document Object Model) =====
The DOM is the browser's **tree-shaped model of a web page**. The browser reads your HTML and builds this tree. JavaScript then uses the tree to read, change, add and remove things on the page while it is open. That is what makes form checks, live updates and interactive UIs possible.

Key points:
- Every HTML tag becomes a **node** in the tree.
- `<html>` is the root. `<head>` and `<body>` are its children.
- Some elements are containers (they hold children). Others are leaves (just text or nothing inside).
- You can move around the tree: parent → child, child → parent, sibling → sibling.

```js
// no-run (browser only) moving around the tree
const list = document.querySelector("ul");
console.log(list.parentElement);      // the element that holds the <ul>
console.log(list.children);           // its <li> elements
console.log(list.firstElementChild);  // first <li>
console.log(list.firstElementChild.nextElementSibling); // second <li>
```

### Structure of the DOM
Think of a tree:
- **root**: `document`
- **branches**: `<html>`, `<head>`, `<body>`, and the elements inside them
- **leaves**: text, attributes, and elements with nothing inside

```
document
└── html
    ├── head
    │   └── title ── "My Page"
    └── body
        ├── h1 ── "Students"
        └── ul
            ├── li ── "Asha"
            └── li ── "Ravi"
```

### Why do we need the DOM?
- **Dynamic updates**: change the page without reloading it (fetching new data, showing form errors).
- **User interaction**: react to clicks, typing, form submits.
- **Flexibility**: add, change or remove elements and styles at any time.
- **Same everywhere**: one standard interface that works in every browser.

### What can you do with it?
1. **Access** elements (find them).
2. **Modify** content, attributes and styles.
3. **React** to events.
4. **Create and remove** elements on the fly.

### Types of DOM
| Type | Used for |
|---|---|
| **Core DOM** | The base standard for any kind of document. Every DOM implementation must support it. |
| **XML DOM** | XML documents |
| **HTML DOM** | HTML pages: get, change, add and delete HTML elements |

### Properties of the DOM
- **Node-based**: everything is a node (element nodes, text nodes, attribute nodes).
- **Hierarchical**: parent and child relationships form a tree.
- **Live**: change the DOM and the page updates right away.
- **Platform-independent**: the same API in any browser and OS.

### The Document
`document` is the loaded page and your **main entry point**. Through it you can read page info (like `document.URL` and `document.title`) and create, change and manage elements.
- Normal HTML pages (served as `text/html`) are an **HTMLDocument**.
- XML and SVG documents are an **XMLDocument**.

### The Window (BOM)
The **BOM (Browser Object Model)** lets JS talk to the **browser itself**: the window size, URL, history, alerts. It has no official standard, but all browsers support almost the same things.
- `window` is the browser window (or tab).
- Global variables and functions become members of `window`.
- `document` is a property of `window`. So `document` and `window.document` are the same thing.

```js
// no-run (browser only)
window.document.getElementById("header"); // same as document.getElementById("header")
console.log(window.innerWidth, window.location.href);
```

### Objects and Interfaces
DOM objects are grouped into **APIs**. The core DOM describes documents in general, and the HTML DOM API adds HTML-specific objects, like `HTMLTableElement` for `<table>`.

An **interface** is a blueprint: the list of properties and methods an object type has. Each one builds on the one above it:

```
EventTarget        → can listen for events (addEventListener)
  └── Node         → any point in the tree (parentNode, childNodes)
       ├── Document      → the page, the entry point (getElementById)
       └── Element
            └── HTMLElement      → any HTML tag (style, innerText)
                 └── HTMLTableElement → only <table> (insertRow(), rows)
```

So a `<table>` element gets **everything** from the levels above it, plus its own table methods.

### Accessing data from the DOM
```js
// no-run (browser only)
document.getElementsByTagName("p")[0];      // first <p> (a list, index starts at 0)
document.getElementById("intro");           // one element by id
document.getElementsByClassName("note");    // all elements with class "note"
document.querySelectorAll("ul li");         // all matches of a CSS selector

// ready-made collections (each has a .length)
document.forms;    // all <form>
document.images;   // all <img>
document.links;    // all <a href> and <area href>
document.scripts;  // all <script>
document.anchors;  // <a name="..."> (old, rarely used)
```

### DOM Data Types
| Type | Meaning |
|---|---|
| **Document** | The whole page |
| **Node** | Any piece of the tree, even invisible ones like text or comments |
| **Element** | A node that is a real tag: `div`, `p`, `img` |
| **NodeList** | A group of nodes, like all `<button>` or all `<p>` |

```js
// no-run (browser only)
const p = document.querySelector("p");
console.log(p.nodeType === Node.ELEMENT_NODE);           // true  (1)
console.log(p.firstChild.nodeType === Node.TEXT_NODE);   // true  (3), the text inside
```

### Commonly used DOM methods
| Method | What it does |
|---|---|
| `getElementById(id)` | One element by its unique id |
| `getElementsByClassName(cls)` | All elements with that class |
| `querySelector(sel)` | **First** match of a CSS selector |
| `querySelectorAll(sel)` | **All** matches of a CSS selector |
| `createElement(tag)` | Make a new element |
| `appendChild(node)` | Add a child inside an element |
| `remove()` | Remove an element from the page |
| `addEventListener(type, fn)` | Run a function when an event happens |

### Example: read one element and write into another
```html
<h2>College Portal</h2>
<p id="intro">Notes for every subject, in one place.</p>
<p id="demo"></p>

<script>
  const intro = document.getElementById("intro");
  document.getElementById("demo").innerHTML =
    "Portal introduction is: " + intro.innerHTML;
</script>
<!-- the empty paragraph now shows:
     Portal introduction is: Notes for every subject, in one place. -->
```

### Example: create, add and remove elements (my addition)
```html
<ul id="students"></ul>

<script>
  const list = document.getElementById("students");
  for (const name of ["Asha", "Ravi", "Neha"]) {
    const li = document.createElement("li");
    li.textContent = name;
    list.appendChild(li);
  }
  list.lastElementChild.remove();           // removes "Neha"
  console.log(list.children.length);        // 2
</script>
```

### A table as a DOM tree
```html
<table>
  <tr><td>Car</td><td>Scooter</td></tr>
  <tr><td>Bus</td><td>Train</td></tr>
</table>
```
```
table
└── tbody          (the browser adds this by itself)
    ├── tr
    │   ├── td ── "Car"
    │   └── td ── "Scooter"
    └── tr
        ├── td ── "Bus"
        └── td ── "Train"
```
The table holds rows, each row holds cells, and each cell holds text. Each of these is a node you can reach with JS:
```html
<table id="vehicles">
  <tr><td>Car</td><td>Scooter</td></tr>
</table>

<script>
  const table = document.getElementById("vehicles");
  console.log(table.rows[0].cells[1].textContent); // Scooter
  const row = table.insertRow();                    // HTMLTableElement method
  row.insertCell().textContent = "Bus";
  console.log(table.rows.length);                   // 2
</script>
```

### What the DOM is NOT
- It is **not** a file format and not your source code. It's the in-memory model the browser builds from it.
- It does **not** describe the meaning of your page. It only describes the document as objects.
- It is **not** a set of data structures. It's an **interface** (a spec of objects and methods). Each browser implements it in its own way.
- It does **not** decide which elements make sense where. That's up to HTML and you.

### Example: add two numbers from inputs
```html
<input type="text" id="num1" value="12">
<input type="text" id="num2" value="30">
<button onclick="add()">Add</button>
<p id="result"></p>

<script>
  function add() {
    const a = Number(document.getElementById("num1").value);
    const b = Number(document.getElementById("num2").value);
    const sum = a + b;
    console.log(sum);                               // 42
    const out = document.getElementById("result");
    out.textContent = "Addition : " + sum;          // Addition : 42
    out.style.color = "red";
  }
</script>
```
`.value` is always a **string**, so convert it with `Number()` first. Otherwise `"12" + "30"` gives `"1230"`.



## ===== Selecting DOM Elements =====
Before you can change text, styles or add events, you must **select** the element. There are five main ways.

### 1. getElementById
Returns **one** element (ids should be unique), or `null` if none.
```html
<h1 id="title">Exam Results</h1>

<script>
  const title = document.getElementById("title");
  title.style.color = "green";
  title.style.textAlign = "center";
  title.style.fontSize = "30px";
</script>
```

### 2. getElementsByClassName
Returns an **HTMLCollection** of all elements with that class. Use an index to get one.
```html
<h1 class="heading">Asha</h1>
<h2 class="heading">Ravi</h2>

<script>
  const items = document.getElementsByClassName("heading");
  items[0].style.color = "green";
  items[1].style.color = "red";
  console.log(items.length);   // 2
</script>
```

### 3. getElementsByTagName
Returns an **HTMLCollection** of all elements with that tag.
```html
<p>First paragraph</p>
<p>Second paragraph</p>

<script>
  const paras = document.getElementsByTagName("p");
  paras[0].style.color = "green";
  paras[0].style.fontSize = "25px";
  paras[1].style.color = "blue";
</script>
```

### 4. querySelector
Returns the **first** element that matches a CSS selector (`#id`, `.class`, `tag`, `div > p`...), or `null`.
```html
<div class="notice">Library closed on Sunday</div>
<div class="notice">Fees due on Friday</div>

<script>
  const first = document.querySelector(".notice");
  first.style.color = "green";
  console.log(first.textContent);   // Library closed on Sunday  (only the first one)
</script>
```

### 5. querySelectorAll
Returns a **NodeList** of **all** matches. NodeList has `forEach`.
```html
<h1 class="tag">HTML</h1>
<p class="tag">CSS</p>

<script>
  const all = document.querySelectorAll(".tag");
  all[0].style.color = "green";
  all[1].style.color = "red";
  all.forEach((el) => console.log(el.tagName, el.textContent)); // H1 HTML, then P CSS
</script>
```

### Live HTMLCollection vs static NodeList (my addition)
`getElementsBy...` lists are **live**: they update when the page changes. A `querySelectorAll` list is a **snapshot**.
```html
<p class="x">one</p>

<script>
  const live = document.getElementsByClassName("x");
  const snap = document.querySelectorAll(".x");
  const p = document.createElement("p");
  p.className = "x";
  document.body.appendChild(p);
  console.log(live.length, snap.length);   // 2 1
</script>
```



## ===== Custom Events =====
Custom events are **events you invent yourself**, like `"orderPlaced"` or `"quizFinished"`. One part of your app fires the event, and other parts listen for it. Neither part needs to know about the other, so the code stays **loosely coupled**. You can attach them to elements, to `document`, or to any `EventTarget`.

### How to create and trigger one
1. **Create** the event: `new Event(name)` or `new CustomEvent(name, { detail })`.
2. **Listen** for it with `addEventListener` on an element or on `document`.
3. **Fire** it with `dispatchEvent()` when the moment comes.

### Syntax
```js
// no-run (template)
const simple = new Event("myEvent");                                  // no data
const withData = new CustomEvent("myEvent", { detail: { id: 7 } });   // carries data in .detail
target.dispatchEvent(withData);
```

Custom events also work outside the browser, on any `EventTarget`:
```js
const shop = new EventTarget();

shop.addEventListener("orderPlaced", (e) => {
  console.log("Order for", e.detail.item, "x", e.detail.qty);
});

shop.dispatchEvent(new CustomEvent("orderPlaced", { detail: { item: "Notebook", qty: 3 } }));
// Order for Notebook x 3
```

### Example 1: a button starts a process
```html
<button id="start">Start Process</button>

<script>
  const startProcess = new Event("startProcess");

  document.addEventListener("startProcess", () => {
    console.log("Custom event 'startProcess' was triggered");
    alert("Process Started!");
  });

  document.getElementById("start").addEventListener("click", () => {
    console.log("Button clicked. Triggering custom event...");
    document.dispatchEvent(startProcess);
  });
</script>
<!-- click → Button clicked. Triggering custom event...
           → Custom event 'startProcess' was triggered
           → alert "Process Started!" -->
```

### Condition-based dispatching
Fire the event **only when a condition is true**. Here that's every 5th click:
```html
<button id="clicker">Click me</button>

<script>
  let count = 0;

  document.addEventListener("fiveClicks", () => {
    console.log("You clicked 5 times!");
  });

  document.getElementById("clicker").addEventListener("click", () => {
    count++;
    if (count === 5) {
      document.dispatchEvent(new Event("fiveClicks"));
      count = 0;                          // start counting again
    }
    console.log("Button clicked", count, "times");
  });
</script>
<!-- clicks 1-4 → Button clicked 1..4 times
     click 5    → You clicked 5 times!   then   Button clicked 0 times (it was reset) -->
```

### Sending data with CustomEvent and bubbling (my addition)
```html
<div id="quiz">
  <button id="finish">Finish quiz</button>
</div>

<script>
  document.getElementById("quiz").addEventListener("quizFinished", (e) => {
    console.log(`${e.detail.name} scored ${e.detail.score}`);
  });

  document.getElementById("finish").addEventListener("click", (e) => {
    e.target.dispatchEvent(new CustomEvent("quizFinished", {
      detail: { name: "Asha", score: 18 },
      bubbles: true,                      // so the parent #quiz hears it
    }));
  });
</script>
<!-- click → Asha scored 18 -->
```
Custom events **don't bubble by default**. Add `bubbles: true` if a parent should hear them.

### Why use custom events?
- **Modularity**: parts of the app stay separate.
- **Flexibility**: you're not limited to `click`, `input` and the other built-in events.
- **Communication**: components can talk without direct references to each other.

### Real-world use cases
- **Modular apps**: decoupled modules notify each other.
- **Form validation**: fire `"fieldInvalid"` when an input value changes and fails a check.
- **Animations**: when one animation ends, fire an event that starts the next one.
- **Component communication**: child to parent (or back) in apps and frameworks like React or Vue.

### In short
`Event` and `CustomEvent` let you create your own events on top of the built-in ones. This keeps your app flexible, modular and loosely connected.



## ===== addEventListener() =====
`addEventListener()` attaches a **handler** to an element. The element waits for an event (`click`, `keydown`, `submit`...) and runs your function each time it happens.

### Syntax
```js
// no-run (template)
element.addEventListener(event, handler, useCapture);
```
- **element**: the target: `document`, `window`, a button, a div...
- **event**: the event name as a string, **without** "on": `"click"`, `"keydown"`, `"submit"`.
- **handler**: the function to run (anonymous or named). It receives the **event object**.
- **useCapture** (optional, default `false`): `true` means listen in the **capture** phase (top → down) instead of the bubble phase (bottom → up). An options object also works here: `{ once: true }`, `{ capture: true }` (my addition).

### How it works
1. Pick an element.
2. Choose the event type (`click`, `mouseover`, `keyup`...).
3. Give the function to run.

The listener **keeps watching** and runs the function every time the event fires, until you remove it.

### Basic example: a button changes a heading
```html
<button id="show">Show name</button>
<h1 id="text"></h1>

<script>
  document.getElementById("show").addEventListener("click", () => {
    document.getElementById("text").textContent = "College Portal";
  });
</script>
<!-- before click: empty heading. After click: College Portal -->
```

### Multiple listeners on one element
One element can have **many** listeners, for the same event or for different ones:
```html
<button id="myButton">Hover or click me</button>
<h1 id="message"></h1>

<script>
  const btn = document.getElementById("myButton");
  const msg = document.getElementById("message");

  btn.addEventListener("click", () => {
    btn.style.backgroundColor = "lightblue";
    msg.textContent = "Button was clicked!";
  });
  btn.addEventListener("mouseenter", () => (msg.textContent = "Mouse is over the button!"));
  btn.addEventListener("mouseleave", () => (msg.textContent = "Mouse left the button!"));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      msg.style.color = "green";
      msg.textContent = "Enter key pressed!";
    }
  });
</script>
```

Two `click` listeners on the same button **both** run, in the order you added them (my addition):
```html
<button id="b">Go</button>
<script>
  const b = document.getElementById("b");
  b.addEventListener("click", () => console.log("first"));
  b.addEventListener("click", () => console.log("second"));
  b.click();   // first, second
</script>
```
With `onclick =`, the second one would **replace** the first.

### Listening on window
`window` gets **global** events: resize, scroll, keys pressed anywhere.
```html
<h2 id="size"></h2>
<p id="key">Press a key</p>

<script>
  const size = document.getElementById("size");
  const key = document.getElementById("key");

  window.addEventListener("resize", () => {
    size.textContent = `Width: ${window.innerWidth}, Height: ${window.innerHeight}`;
    size.style.fontSize = window.innerWidth / 50 + "px";   // text grows with the window
  });

  window.addEventListener("scroll", () => {
    size.textContent = `Scrolled: ${Math.round(window.scrollY)}px`;
    document.body.style.backgroundColor = window.scrollY > 300 ? "#eef" : "white";
  });

  window.addEventListener("keydown", (e) => {
    key.textContent = "You pressed: " + e.key;
    key.style.color = e.key === "Enter" ? "green" : e.key === "Escape" ? "red" : "#333";
  });
</script>
```

### Removing a listener (my addition)
`removeEventListener` needs the **same function reference**, so use a named function, not an inline arrow.
```html
<button id="once">Click</button>
<script>
  const btn = document.getElementById("once");
  function handler() {
    console.log("clicked");
    btn.removeEventListener("click", handler);   // runs only one time
  }
  btn.addEventListener("click", handler);
  btn.click();   // clicked
  btn.click();   // (nothing)
</script>
```
`{ once: true }` does the same thing for you: `btn.addEventListener("click", handler, { once: true })`.

### Why use addEventListener()?
- **Cleaner code**: JS stays out of the HTML (no `onclick="..."` in the markup).
- **Multiple listeners** on one element (`onclick` allows only one).
- **Control over propagation**: choose bubbling or capturing.
- **Removable** with `removeEventListener()`.
- **Works the same** in all modern browsers.
- **Better than inline handlers** for performance and organisation.
- **Event object**: gives details like mouse position (`e.clientX`) or the key pressed (`e.key`).

### One line to remember
**DOM = the page as a tree of objects. Select with `getElementById` / `querySelector`, change with `.textContent` / `.style`, react with `addEventListener`, and create your own events with `CustomEvent` + `dispatchEvent`.**
