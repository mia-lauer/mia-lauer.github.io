const projects = [
  {
    id: "project-01",
    number: "01",
    title: "Morena",
    category: "Editorial Design",
    barTitle: "Morena",
    barCategory: "Editorial",
    page: "morena.html", // detail page (click on the photo)
    color: "--color-project-1",
    height: 1080,
    indexTop: 20,
    titleTop: 157,
    titleWidth: 317,
    image: {
      src: "assets/morena/DSCF9752-2400.webp",
      alt: "Morena editorial",
      radius: 10,
    },
  },
  {
    id: "project-02",
    number: "02",
    title: "International Food",
    category: "Exhibition Design",
    barTitle: "International Dinner",
    barCategory: "Exhibition Design",
    page: "international-food.html", // detail page (click on the photo)
    color: "--color-project-3",
    height: 1080,
    indexTop: 179,
    titleTop: 316,
    titleWidth: 508,
    image: {
      src: "assets/international-food-2400.webp",
      alt: "Projected dining table for the International Food installation",
      x: 442,
      y: 179,
      width: 1366,
      height: 862,
      radius: 10,
      crop: { width: "100%", height: "105.69%", left: "0", top: "-5.67%" },
    },
  },
  {
    id: "project-03",
    number: "03",
    title: "Große Bühne, schwere Frage",
    category: "Editorial Design",
    barTitle: "Große Bühne, schwere Frage",
    barCategory: "Editorial",
    page: "project-01.html", // detail page (click on the photo)
    color: "--color-project-2",
    height: 1080,
    indexTop: 20,
    titleTop: 157,
    titleWidth: 508,
    image: {
      src: "assets/grosse-buehne/DSCF8896-3-1880.webp", // Figma card image (Dec 2026)
      alt: "Open magazine spread titled Große Bühne, schwere Frage",
      x: 442,
      y: 20,
      width: 1349,
      height: 1040,
      radius: 10,
      crop: { width: "101.42%", height: "164.49%", left: "-0.73%", top: "-32.24%" },
    },
  },
  {
    id: "project-04",
    number: "04",
    title: "Gefunden, Gebraucht, Unterwegs",
    category: "Editorial Design",
    barTitle: "Gefunden, Gebraucht, Unterwegs",
    barCategory: "Editorial Design",
    page: "gefunden.html", // detail page (click on the photo)
    color: "--color-project-4",
    height: 1387,
    indexTop: 254,
    titleTop: 391,
    titleWidth: 402, // title wraps after "Gebraucht," (as in Figma)
    image: {
      src: "assets/gefunden/mockup_gefunden_HR%201-1434.webp", // Figma card image (Dec 2026)
      fallback: "assets/gefunden-2048.webp", // used until the new mockup is exported
      alt: "Printed brochure leaning against a television",
      x: 442, // same left edge as the other projects
      y: 254,
      width: 1457, // runs to 21px from the right edge (as in Figma)
      height: 855,
      radius: 10,
      crop: { width: "100%", height: "105.3%", left: "0", top: "-5.3%" },
    },
  },
];
