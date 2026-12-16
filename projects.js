/* ------------------------------------------------------------------
   EDIT THIS FILE to change what the site says.
   Everything on the page (name, intro, categories, spiral cards, contact)
   comes from here. See AGENTS.md for the full editing guide.
   ------------------------------------------------------------------ */

window.SITE = {
  name: "Dr. Tobias Deacon",
  // Big headline on the first screen: "<headline> <nickname>"
  headline: "Portfolio of",
  nickname: "Toby",
  role: "Scientific achievements & creative work",
  // Optional line under the headline. Leave "" to hide it.
  intro: "",
  email: "tobiasdeacon13@gmail.com",

  // Optional. Leave "" to hide the About section and its menu link.
  about: "",

  // Optional. Only links with a real address are shown, e.g.
  // { label: "LinkedIn", url: "https://www.linkedin.com/in/..." }
  links: [],

  // The two categories. Every project below needs one of these ids.
  categories: [
    { id: "science", label: "Scientific Achievements", short: "Science" },
    { id: "creative", label: "Creative Work", short: "Creative" },
  ],

  // The spiral always shows at least this many cards; empty spaces
  // become quiet "next project" cards until real projects fill them.
  minCards: 6,
};

/*  One object per project, in spiral order (top to bottom).
    title     – card heading
    category  – "science" or "creative" (from the list above)
    kind      – short label (Paper, Patent, Award, Book, Film, App...)
    year      – any text
    blurb     – one or two sentences shown when the card is opened
    tags      – up to 4 short words
    link      – where "Visit" goes ("" hides the button)
    image     – optional path, e.g. "assets/my-project.jpg" (4:3 looks best).
                Leave "" to use the generated artwork.
    tint      – optional art colour: "blue", "purple" or "sun".
                Default: blue for science, purple for creative.          */

window.PROJECTS = [
  {
    title: "Example Scientific Achievement",
    category: "science",
    kind: "Placeholder",
    year: "2026",
    blurb: "Replace with a paper, patent, award or discovery. Edit it in projects.js.",
    tags: ["Research"],
    link: "",
    image: "",
  },
  {
    title: "Example Creative Work",
    category: "creative",
    kind: "Placeholder",
    year: "2026",
    blurb: "Replace with a book, film, artwork or other creative project. Edit it in projects.js.",
    tags: ["Creative"],
    link: "",
    image: "",
  },
];
