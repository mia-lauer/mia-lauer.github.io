// Scrolling is the browser's normal, free scrolling (no stops / no snapping).
// The earlier section-stop versions are saved in _backup-vor-stack-fix/.

// Project reveal (as on maximiliankaspar.com): when a project card comes in
// from below, its number, title and photo rise 80px and fade in
// (0.6s, soft in-out, small random delay each). Resets when the card is
// below the screen again, so it plays every time you scroll down to it.
(function () {
  const RISE = 80; // px
  const DURATION = 500; // ms
  const MAX_DELAY = 50; // ms random delay per element
  const EASE = "cubic-bezier(0.455, 0.03, 0.515, 0.955)"; // GSAP power2.inOut

  if (!("IntersectionObserver" in window)) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll(".project").forEach((card) => {
    const parts = card.querySelectorAll(".project-index, .project-title, .media");
    let animations = [];

    const hide = () => {
      animations.forEach((animation) => animation.cancel());
      animations = [];
      card.classList.add("is-waiting");
    };

    const play = () => {
      card.classList.remove("is-waiting");
      animations = [...parts].map((part) =>
        part.animate(
          [
            { opacity: 0, transform: `translateY(${reduceMotion.matches ? 0 : RISE}px)` },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: reduceMotion.matches ? 300 : DURATION,
            delay: reduceMotion.matches ? 0 : Math.random() * MAX_DELAY,
            easing: EASE,
            fill: "both",
          }
        )
      );
    };

    hide();
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && card.classList.contains("is-waiting")) play();
        else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) hide();
      },
      { rootMargin: "0px 0px 15% 0px" } // starts shortly before the card is visible ("top 115%")
    ).observe(card);
  });
})();
