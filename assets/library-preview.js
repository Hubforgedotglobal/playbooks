(() => {
  "use strict";
  const buttons = [...document.querySelectorAll(".book .peek")];
  if (!buttons.length || typeof HTMLDialogElement !== "function") return;

  const dialog = document.createElement("dialog");
  dialog.className = "preview";
  dialog.setAttribute("aria-labelledby", "preview-title");
  dialog.innerHTML = `
    <div class="preview-head">
      <div><p>Look inside</p><h2 id="preview-title"></h2></div>
      <button type="button" class="preview-close" aria-label="Close preview">×</button>
    </div>
    <div class="preview-stage">
      <button type="button" class="preview-step" data-step="-1" aria-label="Previous page">‹</button>
      <img class="preview-page" alt="">
      <button type="button" class="preview-step" data-step="1" aria-label="Next page">›</button>
    </div>
    <p class="preview-count" aria-live="polite"></p>
    <div class="preview-thumbs" role="group" aria-label="Sample pages"></div>
    <div class="preview-actions">
      <button type="button" class="preview-read">Read the full book</button>
      <button type="button" class="preview-save">Download PDF</button>
    </div>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  const page = get(".preview-page"), thumbs = get(".preview-thumbs");
  let card, numbers = [], index = 0, opener;

  const source = number => `assets/previews/${card.dataset.slug}/p${number}.jpg`;
  function show(next) {
    index = (next + numbers.length) % numbers.length;
    page.src = source(numbers[index]);
    page.alt = `${card.dataset.title}, PDF page ${numbers[index]}`;
    get(".preview-count").textContent = `Sample ${index + 1} of ${numbers.length} · PDF page ${numbers[index]}`;
    [...thumbs.children].forEach((thumb, i) => thumb.setAttribute("aria-pressed", String(i === index)));
  }
  function open(button) {
    opener = button;
    card = button.closest(".book");
    numbers = button.dataset.pages.split(",").map(Number);
    get("#preview-title").textContent = card.dataset.title;
    thumbs.replaceChildren(...numbers.map((number, i) => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.setAttribute("aria-label", `PDF page ${number}`);
      const img = document.createElement("img");
      img.src = source(number);
      img.alt = "";
      thumb.append(img);
      thumb.addEventListener("click", () => show(i));
      return thumb;
    }));
    // Open on the first inside page; the cover is already on the shelf.
    show(numbers.length > 1 ? 1 : 0);
    dialog.showModal();
    document.documentElement.classList.add("preview-open");
  }

  buttons.forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => open(button));
    const cover = button.closest(".book").querySelector(".shelf-cover");
    cover?.addEventListener("click", () => open(button));
  });
  get(".preview-close").addEventListener("click", () => dialog.close());
  dialog.querySelectorAll(".preview-step").forEach(step =>
    step.addEventListener("click", () => show(index + Number(step.dataset.step))));
  // Reuse the card's own links so download counts keep working.
  get(".preview-read").addEventListener("click", () => card.querySelector(".book-actions [data-pdf-view]").click());
  get(".preview-save").addEventListener("click", () => card.querySelector(".book-actions [data-pdf-download]").click());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
  let startX = null;
  page.addEventListener("pointerdown", event => { startX = event.clientX; });
  page.addEventListener("pointerup", event => {
    if (startX !== null && Math.abs(event.clientX - startX) > 40) show(index + (event.clientX < startX ? 1 : -1));
    startX = null;
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("preview-open");
    opener?.focus();
  });
})();
