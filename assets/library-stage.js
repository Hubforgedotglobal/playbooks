(() => {
  "use strict";
  const stage = document.querySelector(".stage");
  if (!stage) return;
  const ring = stage.querySelector(".stage-ring");
  const books = [...ring.querySelectorAll(".stage-book")];
  const chips = [...stage.querySelectorAll(".stage-chip")];
  const hero = stage.closest(".hero");
  const get = selector => stage.querySelector(selector);
  const count = books.length;
  let current = 0, startX = null, dragged = false;
  let manual = false, holdUntil = 0, stopped = false, onScreen = true;

  const card = () => document.querySelector(`.book[data-slug="${books[current].dataset.slug}"]`);
  function show(next) {
    current = (next + count) % count;
    const spread = Math.min(250, Math.max(92, ring.clientWidth * 0.19));
    books.forEach((book, i) => {
      // Shortest way round, so the shelf loops in both directions.
      const d = ((i - current + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
      const far = Math.abs(d);
      book.style.transform = `translateX(-50%) translateX(${d * spread}px) translateZ(${-far * 170}px) rotateY(${-Math.sign(d) * 34}deg)`;
      book.style.opacity = far > 2 ? "0" : "1";
      book.style.filter = `brightness(${1 - far * 0.24})`;
      book.style.zIndex = String(count - far);
      book.style.pointerEvents = far > 2 ? "none" : "";
      book.tabIndex = d === 0 ? 0 : -1;
      book.setAttribute("aria-current", String(d === 0));
    });
    const book = books[current], title = card().dataset.title;
    hero.style.setProperty("--glow", book.dataset.glow);
    get(".stage-title").setAttribute("aria-live", manual ? "polite" : "off");
    chips.forEach(chip => chip.setAttribute("aria-current", String(chip.dataset.slug === book.dataset.slug)));
    get(".stage-title").textContent = title;
    get(".stage-word").textContent = title.split(/[ ,]+/).find(word => word.length > 4) || title;
    get(".stage-open").href = book.href;
  }

  // A reader's own choice stays put for a while before rotation resumes.
  function choose(next) {
    manual = true;
    holdUntil = Date.now() + 9000;
    show(next);
    manual = false;
  }

  stage.classList.add("is-live");
  get(".stage-caption").hidden = false;
  chips.forEach(chip => chip.addEventListener("click", event => {
    event.preventDefault();
    choose(books.findIndex(book => book.dataset.slug === chip.dataset.slug));
  }));
  books.forEach((book, i) => book.addEventListener("click", event => {
    // A side book comes forward first; the front one opens.
    if (i === current && !dragged) return;
    event.preventDefault();
    if (!dragged) choose(i);
  }));
  get(".stage-prev").addEventListener("click", () => choose(current - 1));
  get(".stage-next").addEventListener("click", () => choose(current + 1));
  get(".stage-peek").addEventListener("click", () => card().querySelector(".peek").click());
  get(".stage-save").addEventListener("click", () => card().querySelector(".book-actions [data-pdf-download]").click());
  stage.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") choose(current - 1);
    if (event.key === "ArrowRight") choose(current + 1);
  });
  ring.addEventListener("pointerdown", event => { startX = event.clientX; dragged = false; });
  addEventListener("pointerup", event => {
    if (startX === null) return;
    const moved = event.clientX - startX;
    startX = null;
    dragged = Math.abs(moved) > 30;
    if (dragged) choose(current - Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / 160)));
  });
  // A vertical page scroll cancels the touch: forget it, or rotation would stay paused.
  addEventListener("pointercancel", () => { startX = null; });
  ring.addEventListener("dragstart", event => event.preventDefault());
  addEventListener("resize", () => show(current));
  show(0);

  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm) return;
  const pause = get(".stage-pause");
  pause.hidden = false;
  pause.addEventListener("click", () => {
    stopped = !stopped;
    holdUntil = 0;
    pause.textContent = stopped ? "Play rotation" : "Pause rotation";
  });
  if (typeof IntersectionObserver === "function")
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: 0.25 }).observe(ring);
  setInterval(() => {
    // Never move a book from under someone who is pointing at it or using the keyboard.
    // Touch screens keep a stale hover after a tap, so only trust it for a mouse.
    const hovering = matchMedia("(hover: hover)").matches &&
      (ring.matches(":hover") || get(".stage-actions").matches(":hover"));
    const busy = hovering ||
      stage.querySelector(":focus-visible") || document.querySelector("dialog[open]");
    if (stopped || busy || !onScreen || document.hidden || startX !== null || Date.now() < holdUntil) return;
    show(current + 1);
  }, 2800);
})();
