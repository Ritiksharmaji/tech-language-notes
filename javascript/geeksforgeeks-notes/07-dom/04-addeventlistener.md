# addEventListener()

**Source:** https://www.geeksforgeeks.org/javascript/javascript-addeventlistener-with-examples/
**Date studied:** 2026-12-07

## Key points
- `target.addEventListener(type, listener, options)` registers a function to run **each time** the event fires on that target.
- Works on any `EventTarget`: elements, `document`, `window` (`resize`, `scroll`, `keydown`).
- You can attach **many** listeners for the same or different events — unlike `el.onclick = fn`, which keeps only the last one.
- The browser doesn't "keep checking" — it **calls** the registered listeners when the event happens (the article's wording is misleading).
- The listener receives an **event object**:

| Property / method | Meaning |
|-------------------|---------|
| `e.type` | `"click"`, `"keydown"`… |
| `e.target` | element where the event **started** (e.g. the `<li>` clicked) |
| `e.currentTarget` | element whose listener is **running now** |
| `e.key` | key name for keyboard events (`"Enter"`, `"Escape"`) |
| `e.preventDefault()` | stop the default action (form submit, link navigation) |
| `e.stopPropagation()` | stop bubbling to ancestors |

- Third argument: either `true`/`false` (`useCapture`) **or** an options object (my addition — the article shows only the boolean):

| Option | Effect |
|--------|--------|
| `capture: true` | run during the capture phase (top-down) instead of bubble phase |
| `once: true` | auto-removed after the first call |
| `passive: true` | promise not to call `preventDefault()` → smoother scroll/touch |
| `signal: controller.signal` | removed when `controller.abort()` is called |

- **Propagation:** capture (window → target) → target → **bubble** (target → window). Most events bubble.
- **Event delegation** (my addition): put **one** listener on a parent and use `e.target.closest(...)` to find which child was hit — fewer listeners, and it works for children added later.
- Remove with `removeEventListener(type, sameFunctionReference)` or, more simply, an `AbortController` signal.

## Example
```html
<!doctype html>
<html>
  <body>
    <ul id="todos">
      <li>Learn DOM <button class="del">x</button></li>
      <li>Revise closures <button class="del">x</button></li>
    </ul>
    <button id="add">Add task</button>
    <button id="welcome">Say hi (once)</button>
    <button id="stop">Stop key logging</button>
    <p id="out"></p>

    <script>
      const list = document.getElementById("todos");
      const out = document.getElementById("out");

      // 1. delegation: one listener handles every "x" button, even future ones
      list.addEventListener("click", (e) => {
        const btn = e.target.closest("button.del");
        if (!btn) return;                              // clicked the text, not "x"
        console.log(e.currentTarget === list);         // true — listener lives on <ul>
        btn.closest("li").remove();
        out.textContent = `${list.children.length} tasks left`;
      });

      let n = 0;
      document.getElementById("add").addEventListener("click", () => {
        n += 1;
        const li = document.createElement("li");
        li.append(`New task ${n} `);
        const del = document.createElement("button");
        del.className = "del";
        del.textContent = "x";
        li.append(del);
        list.append(li);                               // its "x" works with no new listener
      });

      // 2. once: runs on the first click only
      document.getElementById("welcome").addEventListener(
        "click",
        () => { out.textContent = "Hi Asha!"; },
        { once: true }
      );

      // 3. signal: remove a listener without keeping a reference to it
      const controller = new AbortController();
      document.addEventListener(
        "keydown",
        (e) => { out.textContent = `Key: ${e.key}`; },
        { signal: controller.signal }
      );
      document.getElementById("stop").addEventListener("click", () => controller.abort());

      // 4. passive: we never call preventDefault here, so scrolling isn't blocked
      window.addEventListener("scroll", () => {}, { passive: true });

      // Click first "x"           → "1 tasks left"
      // Click "Add task", its "x" → task added, then removed → "1 tasks left"
      // Click "Say hi" twice      → "Hi Asha!" only the first time
      // Press Enter               → "Key: Enter"
      // Click "Stop key logging", press Enter → text no longer changes
    </script>
  </body>
</html>
```

## Common mistakes / gotchas
- `btn.addEventListener("click", handle())` **calls** `handle` immediately and registers its return value. Pass the function: `handle` or `() => handle(x)`.
- Event names have **no `on` prefix**: `"click"`, not `"onclick"`.
- `removeEventListener` needs the **same function reference** (and same `capture` flag). An inline arrow can't be removed later — store it, or use `signal`.
- `e.target` may be a **child** of the element you listened on (an `<span>` inside a button). Use `e.currentTarget` or `e.target.closest(...)`.
- Inside an **arrow** listener `this` is not the element; in a regular `function` listener `this === e.currentTarget`.
- `getElementById` returns `null` for a wrong id → `null.addEventListener` → `TypeError`. Check the id and that the script runs after the markup.
- Calling `preventDefault()` in a `passive: true` listener is ignored (browsers log a warning).
- Each `addEventListener` with the same function + type + capture is **deduplicated** — adding it twice still runs it once (my addition).

## My doubts / to revisit
- [ ] Capture vs bubble order with nested elements — try `capture: true` on parent and child ([Custom Events](03-custom-events.md) use the same propagation)
- [ ] Throttling/debouncing `scroll` and `resize` handlers with closures ([Closure](../08-advanced-topics/01-closure.md))
