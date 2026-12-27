(() => {
  "use strict";
  const grid = document.querySelector("[data-library-grid]");
  if (!grid || !grid.querySelector(".spine")) return;
  // Books are shown a batch at a time, so the page stays short as the library grows.
  const BATCH = 12;
  const books = () => [...grid.querySelectorAll(".book")];
  let chosen, limit = BATCH, signature;
  const more = document.createElement("button");
  more.type = "button";
  more.className = "shelf-more";
  grid.after(more);

  function open(book) {
    books().forEach(item => {
      item.classList.toggle("is-open", item === book);
      item.querySelector(".spine").setAttribute("aria-expanded", String(item === book));
    });
  }
  // Search, topics and sorting hide or move cards: page them again and keep one open.
  function settle() {
    const visible = books().filter(book => !book.hidden);
    const next = visible.map(book => book.dataset.slug).join();
    if (next !== signature) { limit = BATCH; signature = next; }
    books().forEach(book => book.classList.remove("is-later"));
    visible.slice(limit).forEach(book => book.classList.add("is-later"));
    const shown = visible.slice(0, limit);
    open(shown.includes(chosen) ? chosen : shown[0]);
    const rest = visible.length - shown.length;
    more.hidden = rest === 0;
    more.textContent = `Show ${Math.min(rest, BATCH)} more (${rest} left)`;
  }

  grid.classList.add("is-compact");
  books().forEach(book => {
    const spine = book.querySelector(".spine");
    spine.hidden = false;
    spine.addEventListener("click", () => {
      chosen = book;
      open(book);
      // The small card disappears, so move focus to what it revealed.
      book.querySelector(".book-actions a")?.focus({ preventScroll: true });
      book.scrollIntoView({ block: "nearest" });
    });
  });
  more.addEventListener("click", () => {
    const first = limit;
    limit += BATCH;
    settle();
    books().filter(book => !book.hidden)[first]?.querySelector(".spine").focus();
  });
  new MutationObserver(settle).observe(grid, { childList: true, subtree: true, attributeFilter: ["hidden"] });
  settle();
})();
