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
  // Photo on the first screen. Leave "" to hide it.
  photo: "assets/toby.webp",
  email: "tobiasdeacon13@gmail.com",

  // Optional. Leave "" to hide the About section and its menu link.
  about: "",

  // Only links with a real address are shown.
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/tobias-deacon" },
    { label: "Google Scholar", url: "https://scholar.google.com/citations?user=h8hhAYQAAAAJ" },
  ],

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
    id        – short name for direct links, e.g. yoursite/#aerogel
    title     – card heading, up to about 35 characters
    category  – "science" or "creative"
    kind, year – short labels
    image     – card cover, 600 x 570 px (leave out for generated artwork)
    blurb     – one or two sentences
    stats     – up to 4 pairs: ["93%", "what it means"]
    points    – up to 4 short facts
    tags      – up to 5 short words
    links     – [{ label, url }], shown as buttons
    list      – [{ label, url }], shown as a compact list, e.g. songs
    media     – what the viewer shows, in order. Each item has a name (the button),
                an optional caption, and one of these shapes:
                  { type: "model", model: "cage" }             3D model, see models/science.js
                  { type: "chart", title, unit, series, bars }  graph, see charts.js
                  { type: "image", src, alt }
                  { type: "video", src, poster }
                  { type: "embed", src }                       outside player; loads only when opened
    tint      – colour of generated artwork: "blue", "purple" or "sun"          */

const figure = (name, file, caption) => ({ type: "image", name, src: `assets/figures/${file}.webp`, alt: caption, caption });
const model = (id, caption, name = "3D model", explode) => ({ type: "model", name, model: id, explode, caption });
const SCHEMATIC = "Schematic model, not to scale.";

window.PROJECTS = [
  /* ================= SCIENTIFIC ACHIEVEMENTS ================= */
  {
    id: "north-star",
    title: "AI agents for new materials",
    category: "science", kind: "North Star", year: "2025 to now",
    image: "assets/covers/north-star.webp",
    blurb: "North Star takes a new material from its datasheet to the companies most likely to buy it. I co-founded True North Material Innovations, the company behind it.",
    points: [
      "Developed an industry-grade AI agent that works out which products a niche functional material fits.",
      "It belongs to a wider set of agents for materials selection and market analysis.",
      "I lead go-to-market strategy, market analysis, contracts and partner relationships.",
    ],
    tags: ["LangGraph", "MCP", "Vertex AI", "Python"],
    links: [{ label: "Visit North Star", url: "https://the-northstar.ca/ca" }],
    media: [
      { type: "image", name: "Datasheet to buyers", src: "assets/figures/agentic-stream-with-pathway-1200.jpg", alt: "A glowing path across a graphene lattice, from a datasheet to buyers, above the pathway of agents", caption: "One run, drawn as a path across graphene. Below it, the pathway as it appears in the product." },
      { type: "image", name: "Three suites", src: "assets/figures/three-suites-stack-1200.jpg", alt: "Three stacked hexagonal layers: Material Suite, Founder Suite and Innovator Suite", caption: "One engine with three ways in: sell a material, build a venture, or source a material." },
    ],
  },
  {
    id: "cage",
    title: "Molecular cages on graphene",
    category: "science", kind: "Cambridge PhD", year: "2016 to 2021",
    image: "assets/covers/cage.webp",
    blurb: "My PhD put molecular cages on graphene, so that a one-atom-thick sheet could sense what the cage had caught.",
    stats: [
      ["2.1 to 19.5 V", "shift in the graphene's neutral point with a filled cage on top"],
      ["3.5 ± 0.4 nm", "thinnest cage film, one layer, measured by AFM"],
    ],
    points: [
      "Made iron(II) metal-organic cages and proved that C60 sits inside them by NMR, mass spectrometry and UV-vis.",
      "The graphene told an empty cage apart from one holding C60.",
      "Measured devices down to 10 K and in fields up to 2 T.",
    ],
    tags: ["Graphene", "Sensors", "Supramolecular"],
    links: [{ label: "Read the thesis", url: "https://doi.org/10.17863/CAM.63822" }],
    media: [
      model("cage", SCHEMATIC + " The C60 and the lattice follow the real bond pattern."),
      { type: "chart", name: "Graph: doping", title: "Charge neutrality point of one device", unit: "V", bars: [{ label: "Cage with C60", values: [19.5] }, { label: "Empty cage", values: [15.7], muted: true }, { label: "Bare graphene", values: [2.1], muted: true }], caption: "The same Hall bar, measured in vacuum at 100 K. Source: PhD thesis." },
      { type: "chart", name: "Graph: mobility", title: "Hall mobility of the same device (m²/Vs)", unit: "", series: ["Electrons", "Holes"], bars: [{ label: "Bare graphene", values: [1.7, 0.97], text: ["1.70", "0.97"] }, { label: "Empty cage", values: [0.54, 0.38] }, { label: "Cage with C60", values: [0.27, 0.26] }], caption: "The guest slows electrons more than holes. Source: PhD thesis." },
      figure("Measured curves", "cage-measured", "Transfer curves, Hall mobility and Raman clusters for the three states. MOC-1 is the cage."),
      figure("Evidence", "cage-evidence", "Five independent lines of evidence that C60 is inside the cage."),
      figure("Synthesis", "cage-synthesis", "The cage assembles itself in one pot around iron(II)."),
      figure("Why it works", "cage-doping", "A charged cage pushes electrons away beneath it, which shifts the graphene's Fermi level. Schematic."),
    ],
  },
  {
    id: "devices",
    title: "Graphene devices from scratch",
    category: "science", kind: "Cambridge PhD", year: "2016 to 2021",
    image: "assets/covers/hallbar.webp",
    blurb: "I grew graphene on copper, moved it onto silicon and turned it into working chips in the cleanroom, then printed sensors from graphene inks.",
    stats: [
      ["120", "graphene transistors built"],
      ["30", "Hall bars built"],
      ["210", "sensors inkjet-printed onto CMOS chips"],
      ["95%", "yield of the printed sensors"],
    ],
    points: [
      "Growth, transfer, laser lithography, plasma etching, metal evaporation, atomic layer deposition and wire bonding.",
      "Formulated the graphene-cage inks and tested the printed sensors in a home-built gas rig.",
    ],
    tags: ["CVD", "Cleanroom", "Lithography", "Inkjet"],
    media: [
      model("hallbar", SCHEMATIC, "3D model", 0.6),
      figure("Eight steps", "device-steps", "From growth on copper to a measured Hall bar."),
    ],
  },
  {
    id: "biosensor",
    title: "Saliva sensor for COVID-19",
    category: "science", kind: "Biosensor", year: "2020 to 2021",
    image: "assets/covers/biosensor.webp",
    blurb: "When the pandemic stopped normal work, I designed a graphene sensor that looks for SARS-CoV-2 in saliva, pitched it, and led it from idea to live-virus testing at Graphene Leaders Canada.",
    stats: [
      ["1 month", "from funding to a working prototype"],
      ["TRL 5", "validated with live virus at a university virology institute"],
      ["~10,000", "sensors screen-printed at 96% yield"],
      ["$2M+", "private investment raised"],
    ],
    points: [
      "Formulated the graphene ink and moved production to screen printing on flexible film.",
      "Wrote the procedures and quality checks that let technicians run the line.",
      "Named inventor on the published patent application.",
    ],
    tags: ["Graphene ink", "Impedance", "Screen printing"],
    links: [{ label: "Patent application", url: "https://patents.google.com/patent/WO2021253130A1/en" }],
    media: [
      model("biosensor", SCHEMATIC),
      figure("How it works", "sensor-steps", "From saliva to a result. Curves are illustrative."),
      figure("Sensor design", "sensor-design", "Three printed electrodes on polyimide film."),
      figure("Patent design", "sensor-patent", "The published design compares two differently treated electrodes to cancel the background."),
      figure("Reading the signal", "sensor-impedance", "The circuit model behind the reading. The plot is simulated, not measured data."),
    ],
  },
  {
    id: "navy",
    title: "Corrosion armour for naval ships",
    category: "science", kind: "Coating", year: "2019 to 2021",
    image: "assets/covers/navy.webp",
    blurb: "A graphene coating that protects steel from seawater, developed for the Royal Canadian Navy. I was Lead Scientist at Graphene Leaders Canada, with three technicians.",
    stats: [
      ["93%", "better than the benchmark in linear polarisation resistance (ASTM G59)"],
      ["30%", "better wear resistance (ASTM D4060)"],
      ["84 to 1", "formulations narrowed to a winner"],
      ["$1M", "commercialisation phase won"],
    ],
    points: [
      "Finished the $200,000 first phase about 10% under budget.",
      "Corrosion performance was measured by an independent laboratory.",
      "Graphene in an inorganic zinc coating won.",
    ],
    tags: ["Graphene", "Corrosion", "Zinc", "ASTM"],
    media: [
      model("navy", SCHEMATIC),
      figure("84 to 1", "navy-funnel", "How 84 formulations became one. Band widths are schematic."),
      figure("Why it works", "navy-why", "Graphene links the zinc particles, so more of the zinc protects the steel. A working explanation."),
      figure("Making samples", "navy-coupons", "From bare steel to a coated, measured sample."),
      figure("The test", "navy-lpr", "How linear polarisation resistance ranks coatings. Model curves, not project data."),
    ],
  },
  {
    id: "aerogel",
    title: "A reusable sponge for fuel spills",
    category: "science", kind: "Graphene aerogel", year: "2022 to 2024",
    image: "assets/covers/aerogel.webp",
    blurb: "A freeze-dried graphene aerogel that soaks up diesel, squeezes out and goes again. I was technical lead and did the bench work through my consultancy, NanoRD.",
    stats: [
      ["76 g/g", "diesel uptake, 5.4 times a standard pad"],
      ["88%", "of capacity left after ten reuses"],
      ["~97%", "less waste per 100 kg of diesel"],
      ["4 of 4", "success criteria met, field trial approved"],
    ],
    points: [
      "By volume the two are close: 0.74 against 0.70 g/cm³. The gain is in reuse and avoided waste.",
      "Five batches varied by only 6%.",
    ],
    tags: ["Aerogel", "Freeze-drying", "ASTM F726"],
    media: [
      model("aerogel", SCHEMATIC),
      { type: "chart", name: "Graph: uptake", title: "Fuel taken up per gram of sorbent (g/g)", unit: "", series: ["Graphene aerogel", "Polypropylene pad"], bars: [{ label: "Diesel", values: [76, 14] }, { label: "Light crude oil", values: [71, 12] }], caption: "Tested to ASTM F726." },
      { type: "chart", name: "Graph: surface", title: "Surface area, by drying method", unit: "m²/g", bars: [{ label: "Freeze-dried aerogel", values: [412] }, { label: "Oven-dried control", values: [46], muted: true }], caption: "Freeze-drying keeps the sheets apart. Measured by nitrogen sorption (BET)." },
      figure("Making it", "aerogel-route", "Graphite to graphene oxide, to a gel, to a dry sponge."),
      figure("Simulated microscopy", "aerogel-sem", "Computer-generated images of the structure. These are not real micrographs."),
      figure("Drying matters", "aerogel-drying", "Freeze-dried against oven-dried."),
      figure("Chemistry check", "aerogel-reduction", "XPS, XRD and Raman confirm the oxygen was removed. The XRD traces are schematic."),
    ],
  },
  {
    id: "battery",
    title: "Keeping batteries cool",
    category: "science", kind: "Thermal coating", year: "2022 to 2024",
    image: "assets/covers/battery.webp",
    blurb: "A sprayed graphene and silicone coating that spreads heat away from a hot cell before it can set off its neighbours. I chose the route and directed the testing for a Canadian battery start-up.",
    stats: [
      ["~40 °C", "peak temperature with the coating"],
      ["~70 °C", "peak with a competing product"],
    ],
    points: ["The product reached revenue, and the client began trials with a partner.", "Testing ran through a partner laboratory, with thermal-camera imaging."],
    tags: ["Batteries", "Graphene", "Heat"],
    media: [
      model("battery", SCHEMATIC),
      { type: "chart", name: "Graph: peak heat", title: "Peak temperature on the thermal camera", unit: "°C", bars: [{ label: "Graphene coating", values: [40], text: ["about 40 °C"] }, { label: "Competing product", values: [70], text: ["about 70 °C"], muted: true }], caption: "Approximate values." },
      figure("How it works", "battery-how", "The coating links the cells and carries heat sideways. Colours are illustrative."),
      figure("Heat model", "battery-model", "A heat-flow model matched to the two peak temperatures. Not thermal-camera images."),
    ],
  },
  {
    id: "transistor",
    title: "A transistor that remembers",
    category: "science", kind: "Semiconductor", year: "2022 to 2024",
    image: "assets/covers/gfet.webp",
    blurb: "Graphene switched by a ferroelectric layer keeps its state with the power off, and can hold three states instead of two. I was technical lead and adviser to a UK semiconductor start-up.",
    stats: [["£40,000", "UK grant won"], ["−1 / 0 / +1", "three states from one device"]],
    points: ["Technical lead on two UK patent applications.", "Built and delivered the investor presentation.", "Designed to fit the last stages of standard chip making."],
    tags: ["Graphene", "Ferroelectric", "Logic"],
    media: [
      model("gfet", "General principle, not the patented design. Not to scale."),
      figure("How it works", "gfet-how", "The ferroelectric's polarisation sets the state of the graphene. General principle, not the patented design."),
      figure("The physics", "gfet-physics", "Band structure, memory loop and channel resistance. Model curves, not measured data."),
    ],
  },
  {
    id: "scale-up",
    title: "Graphene by the tonne",
    category: "science", kind: "Scale-up", year: "2020 to 2021",
    image: "assets/covers/exfoliation.webp",
    blurb: "Graphene Leaders Canada made about 80 kg a year with ultrasound. I found, negotiated and brought in a high-pressure process that made tonnes.",
    stats: [["2 to 3 t", "of dispersion a year, up from 80 kg"], ["Single layer", "quality reached, checked by Raman"]],
    points: ["Compared suppliers, then negotiated a lower price, faster delivery and free maintenance.", "Led installation and quality checks."],
    tags: ["Graphene", "Process", "Manufacturing"],
    media: [
      model("exfoliation", SCHEMATIC + " Pull it apart to turn graphite into graphene.", "3D model", 0.3),
      { type: "chart", name: "Graph: output", title: "Graphene output per year", unit: "kg", bars: [{ label: "High-pressure process", values: [2500], text: ["2,000 to 3,000 kg"] }, { label: "Ultrasound", values: [80], muted: true }], caption: "The new figure is for dispersion. Its bar is drawn at the middle of the 2 to 3 tonne range." },
      figure("The two processes", "scale-process", "Why one scales and the other does not."),
    ],
  },
  {
    id: "barrier",
    title: "A wall that chromium can't cross",
    category: "science", kind: "Coating", year: "2021 to 2022",
    image: "assets/covers/barrier.webp",
    blurb: "Inside petrochemical furnaces, chromium creeps out of the pipe and ruins its protective coating. At Quantiam Technologies we put a refractory-metal layer in its way. I led the characterisation.",
    stats: [["None", "chromium found at the coating surface"], ["~3 months", "in the field with almost no degradation"]],
    points: ["Ran the electron microscopy and X-ray diffraction across the heat treatments.", "Wrote the heat-treatment procedures used for commercial products.", "Coated complex shapes, including the inside of pipes."],
    tags: ["Alloys", "SEM/EDX", "XRD", "Furnaces"],
    media: [
      model("barrier", SCHEMATIC),
      figure("Why it matters", "barrier-why", "Chromium (green) without and with the barrier. Schematic."),
      figure("Diffusion model", "barrier-model", "What a barrier does to the chromium profile. A model in arbitrary units, not measured data."),
      figure("Making it", "barrier-route", "Slip casting, baking, furnace treatment and inspection."),
    ],
  },
  {
    id: "coking",
    title: "Turning furnace soot into gas",
    category: "science", kind: "Catalytic coating", year: "2021 to 2022",
    image: "assets/covers/coking.webp",
    blurb: "Carbon builds up inside ethylene furnaces until they have to shut down. This coating turns it into methane instead. I led the testing at Quantiam Technologies and built the rig.",
    points: ["Built a quartz-tube furnace rig with temperature sensors along its length.", "Showed by gas chromatography and mass spectrometry that the conversion was specific."],
    tags: ["Catalysis", "GC-MS", "Petrochemicals"],
    media: [
      model("coking", SCHEMATIC),
      figure("The reaction", "coking-how", "How the coating removes carbon. Schematic."),
      figure("The rig", "coking-rig", "The furnace rig I built. The trace on the right is illustrative."),
    ],
  },
  {
    id: "self-healing",
    title: "Coatings that heal and endure",
    category: "science", kind: "Two coatings", year: "2021 to 2022",
    image: "assets/covers/wear.webp",
    blurb: "Two programmes at Quantiam Technologies: an alumina coating that repairs its own surface at around 600 °C, and a hard coating with finer tungsten carbide for parts that wear out.",
    points: ["Set the direction for the alumina coating and led its characterisation.", "Led development of the carbide coating, which a client trialled in service."],
    tags: ["Alumina", "Tungsten carbide", "Wear"],
    media: [
      model("wear", SCHEMATIC + " It shows the two coatings together. They were separate products."),
      figure("Self-healing", "alumina-heals", "Aluminium held in the coating moves up and reseals the surface. Schematic."),
      figure("Finer carbide", "carbide-fine", "Smaller particles wear more evenly. Schematic."),
    ],
  },
  {
    id: "printed-steel",
    title: "3D-printed steel for aerospace",
    category: "science", kind: "Metal printing", year: "2023 to 2025",
    image: "assets/covers/ded.webp",
    blurb: "A laser melts steel wire and builds a part layer by layer. At SAIT in Calgary I led the characterisation that showed what weakens large builds and which settings make them stronger.",
    stats: [["~20 cm", "printed steel cube, on the way to a 1 m part"], ["3", "defects tackled: oxidation, porosity and spatter"]],
    points: ["Varied laser power, scan speed and shielding gas in a designed experiment.", "Tensile properties rose significantly and fatigue behaviour improved.", "Cut, polished, imaged and broke the samples to see what changed."],
    tags: ["Additive", "Steel", "Fatigue", "SEM/EDX"],
    media: [
      model("ded", SCHEMATIC, "3D model", 0.1),
      figure("The process", "ded-process", "Wire-laser deposition and the defects we targeted."),
      figure("Melt-pool model", "ded-melt-pool", "How speed and power change the melt pool. A textbook model, not the project's settings or data."),
      figure("Robot set-up", "ded-robot", "The laser head rides on a robot arm. Schematic."),
      figure("Testing route", "ded-metallography", "From printed block to test result."),
    ],
  },
  {
    id: "ageing-chamber",
    title: "A chamber that ages metal",
    category: "science", kind: "Test rig", year: "2023 to 2025",
    image: "assets/covers/chamber.webp",
    blurb: "A clean-fuels company needed alloys that would last in its process. At SAIT I designed and built a chamber that ages samples at up to 70 °C in a simulated contaminant environment.",
    points: ["Pulled samples at set times and tested how their strength faded.", "The study picked out clear candidate alloys.", "The chamber is still in use."],
    tags: ["Alloys", "Ageing", "Tensile"],
    media: [model("chamber", SCHEMATIC), figure("Study design", "chamber-design", "The chamber and the test plan. The curves are illustrative, not measured data.")],
  },
  {
    id: "hemp",
    title: "Building with hemp",
    category: "science", kind: "Composite", year: "2023 to 2025",
    image: "assets/covers/hemp.webp",
    blurb: "A hot-pressed composite filled with hemp, a renewable natural filler. At SAIT I measured how it behaves with heat and load, so engineers could design with it.",
    points: ["Heated samples in oxygen and in nitrogen, then tested their strength.", "Supplied stiffness, strength and thermal data for ANSYS simulations.", "Modelled the part geometry in AutoCAD."],
    tags: ["Sustainable", "Composites", "ANSYS"],
    media: [model("hemp", SCHEMATIC), figure("From material to simulation", "hemp-route", "Five steps from a pressed sample to a simulated part.")],
  },
  {
    id: "copper-helix",
    title: "Wires wound from copper",
    category: "science", kind: "Advanced Materials", year: "2021",
    image: "assets/covers/helix.webp",
    blurb: "A co-authored paper in Advanced Materials on copper helical metallopolymers. Mixing the charge states of the copper makes them conduct better.",
    tags: ["Polymers", "Copper", "Publication"],
    links: [{ label: "Read the paper", url: "https://doi.org/10.1002/adma.202100403" }],
    media: [model("helix", "Illustration of a double helix around copper ions. Not the published structure.", "3D model", 0.15)],
  },
  {
    id: "grants",
    title: "Three grants out of three",
    category: "science", kind: "Research funding", year: "2023 to 2025",
    image: "assets/covers/grants.webp",
    blurb: "At SAIT I was lead writer on three applied-research grants with industry partners, from Alberta Innovates and NSERC. All three were funded.",
    stats: [["3 of 3", "grants won"], ["~CAD 450,000", "in total funding"]],
    points: ["Metals for water purification.", "A new graphitic anode for batteries.", "3D-printed robotic hands."],
    tags: ["Grant writing", "Partnerships"],
    media: [model("grants", "Illustrations of the three topics, not the funded designs.", "3D model", 0), figure("How they were won", "grants-summary", "The three projects and the steps to funding.")],
  },
  {
    id: "research-assistant",
    title: "A research assistant for 2D materials",
    category: "science", kind: "AI tools", year: "Since 2023", tint: "sun",
    blurb: "Before North Star I built AI helpers for materials research: a chat assistant for 2D materials, and agents that read the literature.",
    stats: [["1,000+", "conversations with the assistant"], ["300+", "academic papers processed"]],
    tags: ["AI", "2D materials", "Literature"],
  },
  {
    id: "fullerene",
    title: "Molecules that build solar cells",
    category: "science", kind: "MChem dissertation", year: "2011 to 2015",
    image: "assets/covers/fullerene.webp",
    blurb: "For my master's at Manchester Metropolitan University I modelled carbon balls joined to amino acids, looking for ones that arrange themselves inside a solar cell.",
    points: ["Two candidates stood out: the aspartic acid and glutamic acid versions.", "Modelled with DFT and semi-empirical methods.", "In the lab, made a Suzuki coupling product in 72% yield."],
    tags: ["DFT", "Fullerenes", "Solar"],
    media: [
      model("fullerene", "Simplified structure. The carbon ball follows the real bond pattern.", "3D model", 0),
      figure("The dissertation", "mchem-dissertation", "Building blocks, method and result."),
      figure("Lab synthesis", "mchem-suzuki", "A two-step synthesis from the same degree."),
    ],
  },

  /* ================= CREATIVE WORK ================= */
  {
    id: "default-alive",
    title: "Default Alive: Pre-Seed",
    category: "creative", kind: "Novel", year: "2026",
    image: "assets/covers/novel.webp",
    blurb: "A literary coming-of-age novel set on the Yorkshire coast. It is Book One of the Default Alive series.",
    points: ["Published in English and German, as an ebook and a paperback."],
    tags: ["Fiction", "Yorkshire", "Series"],
    links: [{ label: "See the book", url: "https://www.amazon.co.uk/dp/B0HWCVP113" }],
    media: [{ type: "image", name: "Cover", src: "assets/figures/default-alive-cover.webp", alt: "Cover of Default Alive, Book One: Pre-Seed, by Jason Deacon. A blue unicorn, half stone, on a carousel pole." }],
  },
  {
    id: "cybomeld",
    title: "Cybomeld",
    category: "creative", kind: "Music", year: "On Spotify",
    image: "assets/covers/equaliser.webp",
    blurb: "My music project: electronic tracks with a cybernetic streak, released as singles.",
    list: [
      { label: "Take Me Higher", url: "https://open.spotify.com/track/75fnIvPDiRpn0dOFv3kEuU" },
      { label: "You Saved Me", url: "https://open.spotify.com/track/1zuxlqDnsKGBJJ2473Hrz5" },
      { label: "Am I Forever Dreaming?", url: "https://open.spotify.com/track/0NX29Jxxnm9clDEW5q3nYK" },
      { label: "Gib Nicht Auf (Extended Version)", url: "https://open.spotify.com/track/6vpefcUuPIzjJ506V8N8fz" },
      { label: "A Sentient Night", url: "https://open.spotify.com/track/6Ii8wbubx3CllMwG3YUlRv" },
      { label: "Angels of Metal", url: "https://open.spotify.com/track/2w9uj07rZL3El07AiPLWRH" },
      { label: "All I Need, Is You By Me", url: "https://open.spotify.com/track/75DoPzVjYXGAs6JAZ01mBU" },
      { label: "Progressive Overload", url: "https://open.spotify.com/track/3CAyNg8RiFdSKyCdAqJi9F" },
      { label: "Cybernetically Augmented Biological Artificial Lifeform ONLINE", url: "https://open.spotify.com/track/25HlegrP3pylcJD4Jg80Hq" },
    ],
    tags: ["Electronic", "Singles"],
    links: [{ label: "Cybomeld on Spotify", url: "https://open.spotify.com/artist/5UkrHV3AQoxyNnFTDEfrlH" }],
    media: [
      model("equaliser", "A circular equaliser. Pull it apart ring by ring.", "3D model", 0.12),
      { type: "embed", name: "Listen", src: "https://open.spotify.com/embed/artist/5UkrHV3AQoxyNnFTDEfrlH", caption: "Player from Spotify. It loads only when you open this tab." },
    ],
  },
  {
    id: "breakdowns",
    title: "Machines, pulled apart in 3D",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/jet-engine.webp",
    blurb: "Everyday machines taken apart in 3D, then run as one. These are the models from the films. Turn them and pull them apart yourself.",
    stats: [["50+", "machines modelled and filmed"]],
    points: ["Every model is written in code, part by part.", "Generic designs, not any one brand's product."],
    tags: ["Three.js", "3D", "Animation"],
    links: [{ label: "@breakdowninventions on Instagram", url: "https://www.instagram.com/breakdowninventions/" }],
    media: [
      model("jet-engine", "A jet engine in eight parts.", "Jet engine", 0.45),
      model("car-engine", "A four-cylinder engine in ten parts.", "Car engine", 0.6),
      model("watch", "A mechanical watch in nine parts.", "Watch", 0.5),
      model("ev-drivetrain", "An electric car's drivetrain in eight parts.", "Electric car", 0.3),
      model("earbuds", "A wireless earbud in nine parts.", "Earbud", 0.5),
      { type: "video", name: "Film", src: "assets/films/earbuds.mp4", poster: "assets/films/earbuds.webp", caption: "What's inside a wireless earbud? 1 min 8 s." },
    ],
  },
  {
    id: "eight-bit",
    title: "How materials work, in 8-bit",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/touchscreens.webp",
    blurb: "Materials science told like an old video game: graphene, touchscreens, aerogels, concrete and more, each in under a minute.",
    stats: [["50+", "films made"]],
    tags: ["Pixel art", "Materials", "Education"],
    links: [{ label: "@8bitmaterials on Instagram", url: "https://www.instagram.com/8bitmaterials/" }],
    media: [
      { type: "video", name: "Touchscreens", src: "assets/films/touchscreens.mp4", poster: "assets/films/touchscreens.webp", caption: "How touchscreens work. 59 s." },
      { type: "video", name: "Graphene", src: "assets/films/graphene.mp4", poster: "assets/films/graphene.webp", caption: "How graphene works. 58 s." },
    ],
  },
  {
    id: "german",
    title: "German, one card at a time",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/german.webp",
    blurb: "Short German lessons made to look like a printed phrasebook, each with its own worksheet.",
    stats: [["50+", "lessons made"]],
    tags: ["Language", "Typography", "Education"],
    links: [{ label: "@klargerman on Instagram", url: "https://www.instagram.com/klargerman/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/german.mp4", poster: "assets/films/german.webp", caption: "Formal emails in German. 58 s." }],
  },
  {
    id: "sales-plates",
    title: "The honest sales manual",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/sales.webp",
    blurb: "Honest sales techniques drawn like plates from an old engraved manual, with the research behind each one.",
    tags: ["Engraving style", "Sales", "Education"],
    links: [{ label: "@visualsaleskills on Instagram", url: "https://www.instagram.com/visualsaleskills/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/sales.mp4", poster: "assets/films/sales.webp", caption: "The cost of doing nothing. 59 s." }],
  },
  {
    id: "tactics",
    title: "Every move has a name",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/archery.webp",
    blurb: "Strategy from battlefields, martial arts and archery, explained on a glowing briefing screen.",
    tags: ["Strategy", "History", "3D camera"],
    links: [{ label: "@tacticsvisual on Instagram", url: "https://www.instagram.com/tacticsvisual/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/archery.mp4", poster: "assets/films/archery.webp", caption: "Aiming off in a crosswind. 56 s." }],
  },
  {
    id: "one-line",
    title: "One line, one idea",
    category: "creative", kind: "Film series", year: "2026",
    image: "assets/covers/brain.webp",
    blurb: "The science of habits and growth, told with a single line drawing. The quietest of the series.",
    tags: ["Line art", "Psychology", "Education"],
    links: [{ label: "@visualactualization on Instagram", url: "https://www.instagram.com/visualactualization/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/brain.mp4", poster: "assets/films/brain.webp", caption: "Left brain, right brain: one study and one myth. 40 s." }],
  },
];
