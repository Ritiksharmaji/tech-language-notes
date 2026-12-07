# DOM Elements (Selecting & Working with Elements)

**Source:** https://www.geeksforgeeks.org/javascript/how-to-select-dom-elements-in-javascript/
**Date studied:** 2026-12-07

## Key points
- Before you can change an element you have to **select** it. Five classic methods:

| Method | Returns | When nothing matches | Live? |
|--------|---------|----------------------|-------|
| `getElementById("id")` | one `Element` | `null` | — |
| `getElementsByClassName("cls")` | `HTMLCollection` | empty collection | **live** |
| `getElementsByTagName("li")` | `HTMLCollection` | empty collection | **live** |
| `querySelector("css")` | first matching `Element` | `null` | — |
| `querySelectorAll("css")` | `NodeList` | empty `NodeList` | **static** |

- `querySelector(All)` accept **any CSS selector**: `"#id"`, `".card.active"`, `"ul > li:first-child"`, `"[data-id='3']"` — the modern default.
- **Live vs static** (my addition): a live collection updates itself when the DOM changes; a `querySelectorAll` result is a snapshot.
- `NodeList` has `forEach`; `HTMLCollection` doesn't. Convert either with `[...list]` or `Array.from(list)` to get `map`/`filter` (my addition).
- You can search inside an element, not just `document`: `card.querySelector(".price")`.
- Walking up/sideways (my addition): `el.closest(".card")` (nearest ancestor matching, incl. itself), `el.matches(".active")`, `parentElement`, `children`, `nextElementSibling`.
- Once selected, the usual tools (my addition):

| Want to… | Use |
|----------|-----|
| add / remove / toggle a class | `el.classList.add("x")`, `.remove("x")`, `.toggle("x")`, `.contains("x")` |
| read `data-*` attributes | `el.dataset.userId` ↔ `data-user-id="7"` (always strings) |
| any attribute | `el.getAttribute("href")`, `el.setAttribute("aria-pressed", "true")` |
| inline style | `el.style.backgroundColor = "gold"` (camelCase) |
| show / hide | `el.hidden = true` |
| text | `el.textContent = "..."` |

## Example
```html
<!doctype html>
<html>
  <head>
    <style>
      .selected { background: gold; }
    </style>
  </head>
  <body>
    <ul id="team">
      <li class="member" data-user-id="1" data-role="dev">Asha</li>
      <li class="member" data-user-id="2" data-role="design">Ravi</li>
    </ul>
    <button id="add">Add member</button>
    <p id="info">Click a name</p>

    <script>
      const team = document.getElementById("team");
      const live = team.getElementsByClassName("member");   // live HTMLCollection
      const snapshot = team.querySelectorAll(".member");    // static NodeList
      const info = document.querySelector("#info");

      console.log(live.length, snapshot.length);            // 2 2
      console.log(document.querySelector(".missing"));      // null (not an error)

      snapshot.forEach((li) => {
        console.log(li.dataset.userId, li.dataset.role);    // "1" "dev", then "2" "design"
      });

      document.querySelector("#add").addEventListener("click", () => {
        const li = document.createElement("li");
        li.className = "member";
        li.dataset.userId = String(live.length + 1);        // sets data-user-id
        li.dataset.role = "qa";
        li.textContent = "Meera";
        team.append(li);
        console.log(live.length, snapshot.length);          // 3 2  ← live grew, snapshot didn't
      });

      // one listener on the <ul>, works for members added later too
      team.addEventListener("click", (e) => {
        const li = e.target.closest("li.member");
        if (!li) return;
        li.classList.toggle("selected");
        const on = li.classList.contains("selected");
        info.textContent = `${li.textContent} (#${li.dataset.userId}, ${li.dataset.role}) ${on ? "selected" : "unselected"}`;
      });
      // Click "Ravi"  → Ravi turns gold; info: "Ravi (#2, design) selected"
      // Click again   → gold removed;    info: "Ravi (#2, design) unselected"
    </script>
  </body>
</html>
```

## Common mistakes / gotchas
- Forgetting the `#` / `.`: `querySelector("team")` looks for a `<team>` **tag**. `getElementById` is the opposite — pass `"team"`, **not** `"#team"`.
- `getElementsByClassName(...)` returns a collection — `els.style.color = "red"` does nothing useful; index it (`els[0]`) or loop.
- `HTMLCollection.forEach` → `TypeError: ... is not a function`. Use `for...of` or `Array.from`.
- Looping a **live** collection while removing items from it skips elements, because indexes shift under you.
- `dataset` values are **strings**: `li.dataset.userId + 1` → `"11"`. Convert with `Number(...)`.
- `data-user-id` ↔ `dataset.userId` (kebab-case in HTML, camelCase in JS).
- The article's `getElementsByClassName` example has a typo in a variable name, so it would throw a `ReferenceError` if copied as-is.

## My doubts / to revisit
- [ ] Performance of `querySelectorAll` vs `getElementsBy*` on very large pages
- [ ] Event delegation with `closest()` in depth — see [addEventListener](04-addeventlistener.md)
