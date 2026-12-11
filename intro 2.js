// Intro animation
// 1. The orange page fades in.
// 2. The letters of "m¡a" are traced, starting at the bottom left of the m
//    (a mask of thick strokes is drawn along each letter).
// 3. The logo moves into the upper left corner (onto the header logo)
//    while the landing page is revealed.
// Click or press any key to skip. Plays once per visit (sessionStorage).

(function () {
  const root = document.documentElement;
  const intro = document.querySelector(".intro");
  window.__introStarted = true;

  if (!intro) return;
  if (!root.classList.contains("intro-running")) {
    intro.remove();
    return;
  }

  // ── Settings ──
  const FADE_IN = 600; // ms, page fades in
  const DRAW = 2400; // ms, tracing all letters (one continuous movement)
  const HOLD = 400; // ms, finished logo stays in the center
  const MOVE = 1100; // ms, logo moves into the corner
  const EASE_DRAW = "cubic-bezier(0.45, 0, 0.55, 1)"; // soft start and end of the whole tracing
  const EASE_MOVE = "cubic-bezier(0.7, 0, 0.15, 1)";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const logo = intro.querySelector(".intro-logo");
  const strokes = [...intro.querySelectorAll(".intro-strokes path")];
  const target = document.querySelector(".site-header .logo-mark");

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let skipped = false;
  let moving = false;

  // Fade in
  intro.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: reduceMotion ? 1 : FADE_IN,
    fill: "forwards",
  });

  // Trace the letters as ONE continuous movement: all strokes share one
  // timeline, each stroke takes up its share of the total length, so the
  // speed never drops between strokes or letters.
  const lengths = strokes.map((path) => path.getTotalLength());
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let done = 0;
  const drawings = strokes.map((path, i) => {
    const length = lengths[i];
    const start = done / total;
    done += length;
    const end = done / total;
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    return path.animate(
      [
        { offset: 0, strokeDashoffset: length },
        { offset: start, strokeDashoffset: length },
        { offset: end, strokeDashoffset: 0 },
        { offset: 1, strokeDashoffset: 0 },
      ],
      {
        duration: reduceMotion ? 1 : DRAW,
        delay: reduceMotion ? 0 : FADE_IN * 0.6,
        easing: EASE_DRAW,
        fill: "forwards",
      }
    );
  });

  const skip = () => {
    if (moving) return;
    skipped = true;
    drawings.forEach((animation) => animation.finish());
  };
  intro.addEventListener("click", skip);
  window.addEventListener("keydown", skip);

  Promise.all(drawings.map((animation) => animation.finished))
    .then(() => wait(skipped || reduceMotion ? 150 : HOLD))
    .then(moveToCorner);

  function moveToCorner() {
    moving = true;
    window.removeEventListener("keydown", skip);
    root.classList.remove("intro-hide-page"); // landing page is ready underneath
    // Start the landing text fade-in while the orange intro background disappears
    setTimeout(() => window.dispatchEvent(new Event("intro:reveal")), (reduceMotion ? 300 : MOVE) * 0.4);

    const from = logo.getBoundingClientRect();
    const to = target ? target.getBoundingClientRect() : null;
    const duration = reduceMotion ? 300 : MOVE;

    if (to && to.width) {
      const scale = to.width / from.width;
      const dx = to.left - from.left;
      const dy = to.top - from.top;
      logo.animate(
        [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }],
        { duration: reduceMotion ? 1 : duration, easing: EASE_MOVE, fill: "forwards" }
      );
    }

    // The orange intro background disappears and reveals the landing page
    const reveal = intro.animate(
      [{ backgroundColor: getComputedStyle(intro).backgroundColor }, { backgroundColor: "transparent" }],
      { duration: duration * 0.55, delay: duration * 0.35, easing: "ease-out", fill: "forwards" }
    );

    Promise.all([reveal.finished, wait(duration)]).then(finish);
  }

  function finish() {
    root.classList.remove("intro-running", "intro-hide-page");
    intro.remove();
    try {
      sessionStorage.setItem("introSeen", "1");
    } catch (e) {}
  }
})();
