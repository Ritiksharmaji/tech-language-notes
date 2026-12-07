# Custom Events

**Source:** https://www.geeksforgeeks.org/javascript/javascript-custom-events/
**Date studied:** 2026-12-07

## Key points
- Besides built-in events (`click`, `input`…), you can create **your own named events** — a simple way for separate parts of a page to talk without knowing about each other (loose coupling).
- Three steps: **create** the event → **listen** with `addEventListener` → **fire** it with `target.dispatchEvent(event)`.
- Two constructors:

| Constructor | Carries data? | Example |
|-------------|---------------|---------|
| `new Event("name", options)` | no | `new Event("refresh")` |
| `new CustomEvent("name", { detail, ...options })` | yes, in `event.detail` | `new CustomEvent("cart:add", { detail: { id: 3 } })` |

- Options (all default to `false`) (my addition — the article skips most of these):

| Option | Meaning |
|--------|---------|
| `bubbles` | event travels up to ancestors (needed for delegation / listening on `document`) |
| `cancelable` | a listener may call `e.preventDefault()` |
| `composed` | crosses a shadow DOM boundary (web components) |

- `dispatchEvent()` is **synchronous** — all listeners run before it returns (my addition).
- `dispatchEvent()` **returns `false`** if the event was cancelable and some listener called `preventDefault()` → the sender can "ask permission" (my addition).
- Any `EventTarget` can dispatch: elements, `document`, `window`, or even a plain `new EventTarget()` (my addition).
- Use cases: a widget announcing "I changed", form steps, decoupled modules, web components talking to the page.

## Example
```html
<!doctype html>
<html>
  <body>
    <div id="shop">
      <button class="buy" data-item="Pen" data-price="20">Buy Pen (₹20)</button>
      <button class="buy" data-item="Book" data-price="250">Buy Book (₹250)</button>
    </div>
    <p id="cart">Cart: 0 items, ₹0</p>
    <p id="log"></p>

    <script>
      const shop = document.getElementById("shop");
      const cartText = document.getElementById("cart");
      const log = document.getElementById("log");
      const LIMIT = 200;
      let count = 0;
      let total = 0;

      // sender: knows nothing about the cart, just announces
      shop.addEventListener("click", (e) => {
        const btn = e.target.closest("button.buy");
        if (!btn) return;
        const event = new CustomEvent("cart:add", {
          bubbles: true,      // so document-level listeners hear it
          cancelable: true,   // so a listener can veto it
          detail: { item: btn.dataset.item, price: Number(btn.dataset.price) },
        });
        const allowed = btn.dispatchEvent(event);  // runs listeners synchronously
        log.textContent = allowed ? `Added ${event.detail.item}` : `Blocked ${event.detail.item}`;
      });

      // listener 1: a "rule" module that can cancel
      document.addEventListener("cart:add", (e) => {
        if (e.detail.price > LIMIT) e.preventDefault();
      });

      // listener 2: the cart module
      document.addEventListener("cart:add", (e) => {
        if (e.defaultPrevented) return;
        count += 1;
        total += e.detail.price;
        cartText.textContent = `Cart: ${count} items, ₹${total}`;
      });

      // Click "Buy Pen"  → cart "Cart: 1 items, ₹20",  log "Added Pen"
      // Click "Buy Book" → cart unchanged,             log "Blocked Book"
    </script>
  </body>
</html>
```

## Common mistakes / gotchas
- **Forgetting `bubbles: true`** — dispatching on a button but listening on `document` silently does nothing; custom events don't bubble by default (built-in `click` does).
- Data must go in **`detail`**: `new CustomEvent("x", { item: 1 })` — `item` is ignored. `new Event(...)` has no `detail` at all.
- `preventDefault()` does nothing unless the event was created with `cancelable: true`.
- Listener must be registered **before** dispatch — events aren't queued for late listeners.
- Event names are case-sensitive; `"cartAdd"` ≠ `"cartadd"`. Avoid names that clash with built-ins; a prefix like `cart:add` helps (my addition).
- The article's counter example resets the counter before logging, so its console output reads "0 times" — confusing, not a bug in custom events.
- In React/Vue, parent–child communication normally uses props/callbacks or `emit` — DOM custom events are more natural in plain JS and web components.

## My doubts / to revisit
- [ ] Using `new EventTarget()` as a tiny event bus in Node / plain JS ([Higher Order Functions](../08-advanced-topics/04-higher-order-functions.md) for the callback side)
- [ ] `composed: true` + shadow DOM in web components
