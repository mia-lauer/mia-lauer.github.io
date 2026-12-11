// Detail pages: images are referenced by their Figma layer name
// (data-file="assets/<project>/<layer name>"). An export from Figma keeps that
// name, so the file can be dropped in as is: .jpg, .png, .jpeg or .webp all work,
// with or without the @2x that Figma adds.
// Until the file is there, the area stays grey.
function loadWithFallback(img) {
  const base = img.dataset.file;
  // Figma adds "@2x" / "@3x" when exporting at a higher scale – both work
  const names = ["", "@2x", "@3x", "@4x", "@1x"];
  const types = ["webp", "jpg", "png", "jpeg", "webp", "JPG", "PNG"];
  const candidates = names.flatMap((suffix) => types.map((type) => `${base}${suffix}.${type}`));
  let i = 0;
  const next = () => {
    if (i >= candidates.length) {
      img.removeAttribute("src");
      img.style.visibility = "hidden";
      return;
    }
    img.src = encodeURI(candidates[i++]);
  };
  img.addEventListener("error", next);
  next();
}
document.querySelectorAll("img[data-file]").forEach(loadWithFallback);

// Slideshows (Figma prototype: "After delay 500 ms → Change to next variant",
// no transition, endless loop). Images: <data-dir><frame name>.png/.jpg (…)
// Pauses while off screen; with "reduce motion" only the first image is shown.
document.querySelectorAll(".case-slides[data-slides]").forEach((box) => {
  const frames = box.dataset.slides.trim().split(/\s+/);
  const interval = Number(box.dataset.interval) || 500;
  const images = frames.map((name, i) => {
    const img = document.createElement("img");
    img.alt = "";
    img.dataset.file = box.dataset.dir + name;
    if (i > 0) img.hidden = true;
    box.append(img);
    loadWithFallback(img);
    return img;
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (images.length < 2 || reduceMotion) return;

  let current = 0;
  let timer = null;
  const step = () => {
    images[current].hidden = true;
    current = (current + 1) % images.length;
    images[current].hidden = false;
  };
  const start = () => { if (!timer) timer = setInterval(step, interval); };
  const stop = () => { clearInterval(timer); timer = null; };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(box);
  } else {
    start();
  }
});

// Big videos load only when they come near the screen (saves the first load)
(() => {
  const vids = document.querySelectorAll("video[data-src]");
  const start = (v) => { v.src = v.dataset.src; v.removeAttribute("data-src"); v.play().catch(() => {}); };
  if (!("IntersectionObserver" in window)) return vids.forEach(start);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { start(e.target); io.unobserve(e.target); }
  }), { rootMargin: "800px 0px" });
  vids.forEach((v) => io.observe(v));
})();
