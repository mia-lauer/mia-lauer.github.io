const canvas = document.querySelector(".canvas");
const viewport = document.querySelector(".viewport");
const TALL_BAR = 76;

function fitCanvas() {
  if (!canvas || !viewport) return;
  // About / Contact: the 1920 × 1080 Figma canvas always fits the window –
  // no scrolling. It is scaled by width or height (whichever is smaller);
  // the canvas then stretches to fill the rest, so the 20px margins stay
  // exactly 20px, the nav/photo stay at the right edge and the text/photo
  // keep their Figma distance (50px) to the bottom edge.
  const margin = 20;
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const scale = Math.min((w - 2 * margin) / 1880, h / 1080);
  const shift = margin - margin * scale;
  const page = canvas.firstElementChild;
  canvas.style.width = `${(w - 2 * margin) / scale + 2 * margin}px`;
  if (page) {
    page.style.width = "100%";
    page.style.height = `${(h - shift) / scale}px`;
    // About: photo and text always end exactly 50 screen px above the bottom
    // content ends 50 screen px above the footer (footer: 25px from the bottom)
    const footer = document.querySelector(".site-footer--fixed");
    const footerSpace = footer && getComputedStyle(footer).position === "fixed" ? footer.offsetHeight + 25 : 0;
    page.style.setProperty("--bottom-gap", (50 + footerSpace) / scale);
  }
  canvas.style.transform = `translate(${shift}px, ${shift}px) scale(${scale})`;
  viewport.style.height = `${h}px`;
}

function renderProjects() {
  const work = document.getElementById("work");
  if (!work || typeof projects === "undefined") return;

  projects.forEach((project, index) => {
    const section = document.createElement("section");
    section.className = "project";
    section.id = project.id;
    section.style.setProperty("--index", index);
    section.style.setProperty("--project-color", `var(${project.color})`);
    section.style.background = `var(${project.color})`;

    // Horizontal values come straight from Figma (1920px wide frame).
    // Vertical layout is the same for every card (see .project-body in style.css).
    const frame = project.image || project.placeholder;
    section.style.setProperty("--title-w", `calc(${project.titleWidth} * var(--k))`);
    section.style.setProperty("--media-x", `calc(${frame.x} * var(--u))`);
    section.style.setProperty("--media-w", `calc(${frame.width} * var(--u))`);
    section.style.setProperty("--media-radius", `${frame.radius || 0}px`);

    const sentinel = document.createElement("div");
    sentinel.className = "project-sentinel";
    sentinel.dataset.index = String(index);
    sentinel.style.setProperty("--index", index); // used for the scroll snap position

    const bar = document.createElement("a");
    bar.className = "project-bar";
    bar.href = `#${project.id}`;
    bar.style.setProperty("--index", index);
    bar.style.background = `var(${project.color})`;
    bar.tabIndex = -1;
    bar.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "project-bar-label";

    const number = document.createElement("span");
    number.className = "project-bar-index";
    number.textContent = `[${project.number}]`;

    const barTitle = document.createElement("span");
    barTitle.className = "project-bar-title";
    barTitle.textContent = project.barTitle;

    const barCategory = document.createElement("span");
    barCategory.className = "project-bar-category";
    barCategory.textContent = project.barCategory;

    label.append(number, barTitle, barCategory);
    bar.append(label);

    const body = document.createElement("div");
    body.className = "project-body";

    const indexLabel = document.createElement("p");
    indexLabel.className = "project-index";
    indexLabel.textContent = `[${project.number}]`;

    const title = document.createElement("h2");
    title.className = "project-title";
    title.append(document.createTextNode(project.title));
    const category = document.createElement("span");
    category.textContent = project.category;
    title.append(category);

    // with a detail page, the photo is a link to it
    const media = document.createElement(project.page ? "a" : "div");
    media.className = "media";
    if (project.page) {
      media.href = project.page;
      media.setAttribute("aria-label", `${project.title} – view project`);
    }

    if (project.image) {
      const image = document.createElement("img");
      image.src = project.image.src;
      // if the file isn't there (yet): try the fallback, otherwise show a grey area
      image.addEventListener("error", () => {
        if (project.image.fallback && !image.dataset.triedFallback) {
          image.dataset.triedFallback = "1";
          image.src = project.image.fallback;
        } else {
          image.remove();
          media.classList.add("is-placeholder");
        }
      });
      image.alt = project.image.alt;
      media.append(image);
    } else {
      media.classList.add("is-placeholder");
    }

    body.append(indexLabel, title, media);
    section.append(body);

    // The whole card (not only the photo) opens the case study
    if (project.page) {
      section.classList.add("is-link");
      section.addEventListener("click", (event) => {
        if (event.target.closest("a")) return; // the photo link handles itself
        if (String(window.getSelection()).length) return; // text was selected, not clicked
        if (event.metaKey || event.ctrlKey) {
          window.open(project.page, "_blank");
        } else {
          window.location.href = project.page;
        }
      });
    }
    const contact = work.querySelector(".touch");
    work.insertBefore(sentinel, contact);
    work.insertBefore(section, contact);
    work.insertBefore(bar, contact);
  });
}

// Card stack:
// - Card i sticks directly below the i bars above it: top = i × bar step.
// - Bar i appears when card i+1 has reached its place (it covers card i).
// - Bars are always the slim 32px version.
// Positions are measured with the (non-sticky) sentinels, so the result
// never feeds back into itself.

function watchStack() {
  const root = document.documentElement;
  const cards = [...document.querySelectorAll(".project")];
  const sentinels = [...document.querySelectorAll(".project-sentinel")];
  const bars = [...document.querySelectorAll(".project-bar")];
  if (!cards.length) return;

  const css = getComputedStyle(root);
  const tall = parseFloat(css.getPropertyValue("--bar-height")) || 76;
  const compact = parseFloat(css.getPropertyValue("--bar-height-compact")) || 32;

  let ticking = false;

  const update = () => {
    ticking = false;
    const tops = sentinels.map((s) => s.getBoundingClientRect().top);

    const step = compact; // bars always stay slim
    root.style.setProperty("--bar-step", `${step}px`);
    root.classList.toggle("bars-compact", step < tall);

    bars.forEach((bar, i) => {
      const next = tops[i + 1];
      const collapsed = next !== undefined && next <= (i + 1) * step + 1;
      if (bar.classList.contains("is-collapsed") === collapsed) return;
      bar.classList.toggle("is-collapsed", collapsed);
      bar.tabIndex = collapsed ? 0 : -1;
      bar.setAttribute("aria-hidden", String(!collapsed));
    });
  };

  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

// The hero is sticky, so it never "leaves" the screen by itself.
// The nav is shown while the hero is on screen and the first project card
// has not yet been pulled up to the nav.
function watchLandingNav() {
  const header = document.querySelector(".site-header");
  const landing = document.getElementById("landing");
  const firstCard = document.querySelector(".project-sentinel");
  if (!header || !landing) return;

  let ticking = false;

  const setHeroTop = () => {
    const overflow = landing.offsetHeight - window.innerHeight;
    document.documentElement.style.setProperty("--hero-top", `${Math.min(0, -overflow)}px`);
  };

  const update = () => {
    ticking = false;
    const hero = landing.getBoundingClientRect();
    const cardTop = firstCard ? firstCard.getBoundingClientRect().top : Infinity;
    const visible =
      hero.top < window.innerHeight &&
      hero.bottom > 0 &&
      cardTop > header.getBoundingClientRect().bottom + 20;
    header.classList.toggle("is-hidden", !visible);
    header.setAttribute("aria-hidden", String(!visible));
  };

  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => {
    setHeroTop();
    request();
  });
  setHeroTop();
  update();
}

// Shared settings for the text fade-ins (landing + "Let's get in touch")
const ENTER_STAGGER = 250; // ms between the steps
const ENTER_DURATION = 1500; // ms per step
const ENTER_DISTANCE = 24; // px the texts move while fading in
const ENTER_EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

// Landing: navigation, then "Mia Lauer", then the intro text fade in from
// the top, one after another. Runs on every page load; if the intro plays,
// it starts when the intro reveals the landing page.
function landingEnter() {
  const root = document.documentElement;
  window.__landingStarted = true;
  if (!root.classList.contains("landing-enter")) return;

  const STAGGER = ENTER_STAGGER;
  const DURATION = ENTER_DURATION;
  const DISTANCE = ENTER_DISTANCE;

  const groups = [
    document.querySelectorAll(
      root.classList.contains("intro-running") ? ".site-header .nav" : ".site-header .logo, .site-header .nav"
    ),
    document.querySelectorAll(".hero-title"),
    document.querySelectorAll(".hero-intro"),
  ];

  const play = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animations = [];
    groups.forEach((elements, step) => {
      elements.forEach((element) => {
        animations.push(
          element.animate(
            [
              { opacity: 0, transform: `translateY(-${reduceMotion ? 0 : DISTANCE}px)` },
              { opacity: 1, transform: "none" },
            ],
            {
              duration: reduceMotion ? 300 : DURATION,
              delay: step * STAGGER,
              easing: ENTER_EASE,
              fill: "both",
            }
          )
        );
      });
    });
    root.classList.remove("landing-enter");
    Promise.all(animations.map((animation) => animation.finished)).then(() =>
      animations.forEach((animation) => animation.cancel())
    );
  };

  if (root.classList.contains("intro-running")) {
    window.addEventListener("intro:reveal", play, { once: true });
  } else {
    // wait for the fonts so the text doesn't change shape mid-animation
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]).then(play);
  }
}

// "Let's get in touch": every time you scroll down to it, the title and then
// the contact lines (one after another) fade in from the bottom.
// Scrolling back up above it resets it, so it plays again next time.
function watchTouch() {
  const touch = document.querySelector(".touch");
  if (!touch || !("IntersectionObserver" in window)) return;

  const title = touch.querySelector(".touch-title");
  const terms = [...touch.querySelectorAll(".touch-list dt")];
  // steps: title, then each contact line (label + value together)
  const steps = [[title], ...terms.map((dt) => [dt, dt.nextElementSibling])].map((group) =>
    group.filter(Boolean)
  );
  let animations = [];

  const hide = () => {
    animations.forEach((animation) => animation.cancel());
    animations = [];
    touch.classList.add("is-waiting");
  };

  const play = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    touch.classList.remove("is-waiting");
    animations = [];
    steps.forEach((group, step) => {
      group.forEach((element) => {
        animations.push(
          element.animate(
            [
              { opacity: 0, transform: `translateY(${reduceMotion ? 0 : ENTER_DISTANCE}px)` },
              { opacity: 1, transform: "none" },
            ],
            {
              duration: reduceMotion ? 300 : ENTER_DURATION,
              delay: step * ENTER_STAGGER,
              easing: ENTER_EASE,
              fill: "both",
            }
          )
        );
      });
    });
  };

  hide();

  const observer = new IntersectionObserver(
    ([entry]) => {
      const below = entry.boundingClientRect.top > 0;
      if (entry.isIntersecting && touch.classList.contains("is-waiting")) {
        play(); // scrolled down to it (also when jumping there): play
      } else if (!entry.isIntersecting && below) {
        hide(); // it's below the screen again: reset for next time
      }
    },
    { threshold: 0.35 }
  );
  observer.observe(touch);
}

renderProjects();
fitCanvas();
watchStack();
watchLandingNav();
landingEnter();
watchTouch();
window.addEventListener("resize", fitCanvas);
