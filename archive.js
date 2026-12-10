// Archive: hovering a project name shows that project's whole image or video
// in the box on the right; the box takes its format. Leaving the list shows
// nothing again. Projects without an image show nothing either.
(function () {
  const box = document.querySelector(".archive-photo");
  const rows = document.querySelectorAll(".archive-row[data-key]");
  if (!box || !rows.length) return;

  const media = new Map(
    [...box.querySelectorAll("[data-key]")].map((el) => [el.dataset.key, el])
  );
  let current = null;

  function loaded(el) {
    if (!el) return false;
    if (el.tagName === "VIDEO") return el.readyState >= 1 && el.videoWidth > 0;
    return el.getAttribute("src") && el.complete && el.naturalWidth > 0;
  }

  function show(key) {
    current = key;
    const target = media.has(key) ? media.get(key) : null; // no entry → nothing
    media.forEach((el) => {
      const active = el === target;
      el.classList.toggle("is-active", active);
      if (el.tagName === "VIDEO") {
        if (active) {
          el.currentTime = 0;
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      }
    });
    // nothing hovered (or no image for this project): show nothing
    box.classList.toggle("is-empty", false);
    box.classList.toggle("is-portrait", portrait(target));
  }

  function portrait(el) {
    if (!loaded(el)) return false;
    const w = el.tagName === "VIDEO" ? el.videoWidth : el.naturalWidth;
    const h = el.tagName === "VIDEO" ? el.videoHeight : el.naturalHeight;
    return h > w;
  }

  // media load (or fail) after the page: update the box when they do
  media.forEach((el) => {
    el.addEventListener(el.tagName === "VIDEO" ? "loadedmetadata" : "load", () => {
      if (el.dataset.key === current) show(current);
    });
    el.addEventListener("error", () => setTimeout(() => {
      if (el.dataset.key === current) box.classList.toggle("is-empty", !loaded(el));
    }, 0));
  });

  // While scrolling with a still mouse, the row under the cursor changes:
  // check which row is under the mouse after every scroll.
  let mouse = null;
  document.addEventListener("mousemove", (e) => {
    mouse = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener(
    "scroll",
    () => {
      if (!mouse) return;
      const el = document.elementFromPoint(mouse.x, mouse.y);
      const row = el && el.closest(".archive-row[data-key]");
      const key = row ? row.dataset.key : null;
      if (key !== current) show(key);
    },
    { passive: true }
  );

  rows.forEach((row) => {
    row.addEventListener("mouseenter", () => show(row.dataset.key));
    row.addEventListener("focus", () => show(row.dataset.key));
    row.addEventListener("mouseleave", () => show(null));
    row.addEventListener("blur", () => show(null));
  });

  show(null);
})();
