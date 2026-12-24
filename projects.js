/* ------------------------------------------------------------------
   EDIT THIS FILE to change what the site says.
   The name, intro, categories, projects and contact come from here.
   The jobs are in experience.js, the songs in cybomeld/songs.js.
   See AGENTS.md for the full editing guide.
   ------------------------------------------------------------------ */

window.SITE = {
  name: "Dr. Jason Tobias Deacon",
  // Big headline on the first screen: "<headline> <nickname>"
  headline: "Portfolio of",
  nickname: "Toby",
  // The line under the headline.
  intro: "Commercializing materials to better humanity.",
  // What he does for people, in one sentence.
  help: "I work out where a new material or sensor wins, who will pay for it first, and how to get it from the lab to the first order.",
  // The credentials under the two buttons. Four short ones at most.
  proof: ["Cambridge PhD in graphene", "Royal Canadian Navy coatings", "3 of 3 grants won", "Co-founder, North Star"],
  email: "tobiasdeacon13@gmail.com",
  // Where he is based, shown beside the address.
  place: "Freiburg, Germany",

  // What people should get in touch about.
  contact: "Contact me about nanomaterials, sensors, strategic commercialization, and anything bionic or cybernetic.",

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

  // The three projects shown first, each with its strongest business result.
  highlights: [
    { id: "biosensor", big: "$2M+", small: "raised for a virus sensor, with a prototype in one month" },
    { id: "navy", big: "$1M", small: "next phase won, with a coating 93% better than the benchmark" },
    { id: "north-star", big: "Lab to market", small: "AI agents that find a material its buyers" },
  ],

  // Scientific work runs in this order: from the market down to the molecule,
  // so the commercial work comes first. Every science project needs one of
  // these ids as its "scale".
  scales: [
    { id: "market", label: "Out in the world", size: "people" },
    { id: "production", label: "Production", size: "tonnes" },
    { id: "part", label: "Parts and rigs", size: "up to 1 m" },
    { id: "sample", label: "In the hand", size: "cm" },
    { id: "coating", label: "Coatings", size: "under 1 mm" },
    { id: "device", label: "Devices", size: "µm" },
    { id: "molecule", label: "Molecules", size: "nm" },
  ],
};

/*  One object per project. The site sorts them: science by scale, then creative.
    id        – short name for direct links, e.g. yoursite/#aerogel
    title     – up to about 35 characters
    category  – "science" (blue) or "creative" (purple)
    scale     – science only: an id from SITE.scales above
    kind, year – short labels
    tile      – [big, small]: the result inside its hexagon, e.g. ["93%", "better than the benchmark"]
    image     – cover, 600 x 780 px (leave out for generated artwork)
    crop      – which part of the cover the hexagon shows, e.g. "50% 30%" (optional)
    goal      – one sentence: what had to be solved
    role      – one or two sentences: what Toby was responsible for
    outcome   – one or two sentences: what came of it
    stats     – up to 3 pairs: ["93%", "what it means"]
    links     – [{ label, url }], shown as buttons
    list      – [{ label, url }], shown as a compact list, e.g. songs
    media     – what the viewer shows, best three first (the rest sit behind "more").
                Each item has a name (the button), an optional caption, and one of these shapes:
                  { type: "play", play: "rust" }               a game from play/, also opens full screen
                  { type: "model", model: "cage" }             3D model, see models/science.js
                  { type: "chart", title, unit, series, bars }  graph, see charts.js
                  { type: "image", src, alt }
                  { type: "video", src, poster }
                  { type: "embed", src }                       outside player; loads only when opened */

const figure = (name, file, caption) => ({ type: "image", name, src: `assets/figures/${file}.webp`, alt: caption, caption });
const model = (id, caption, name = "3D model", explode) => ({ type: "model", name, model: id, explode, caption });
const play = (id, name, caption) => ({ type: "play", play: id, name, caption });
const SCHEMATIC = "Schematic model, not to scale.";

window.PROJECTS = [
  /* ================= SCIENTIFIC ACHIEVEMENTS ================= */
  {
    id: "north-star",
    title: "AI agents for new materials",
    category: "science", scale: "market", kind: "North Star", year: "2025 to now",
    tile: ["3 suites", "for sellers, founders and buyers"],
    image: "assets/covers/north-star.webp",
    goal: "Take a new material from its datasheet to the companies most likely to buy it.",
    role: "Co-founder of True North Material Innovations. I developed the agent that works out which products a material fits, and I lead go-to-market strategy, contracts and partnerships.",
    outcome: "North Star: a set of AI agents for choosing materials and analysing their markets, with suites for sellers, founders and buyers.",
    links: [{ label: "Visit North Star", url: "https://the-northstar.ca/ca" }],
    media: [
      { type: "image", name: "Datasheet to buyers", src: "assets/figures/agentic-stream-with-pathway-1200.jpg", alt: "A glowing path across a graphene lattice, from a datasheet to buyers, above the pathway of agents", caption: "One run, drawn as a path across graphene. Below it, the pathway as it appears in the product." },
      { type: "image", name: "Three suites", src: "assets/figures/three-suites-stack-1200.jpg", alt: "Three stacked hexagonal layers: Material Suite, Founder Suite and Innovator Suite", caption: "One engine with three ways in: sell a material, build a venture, or source a material." },
    ],
  },
  {
    id: "cage",
    title: "Molecular cages on graphene",
    category: "science", scale: "molecule", kind: "Cambridge PhD", year: "2016 to 2021",
    tile: ["3.5 nm", "a film one cage thick"],
    image: "assets/covers/cage.webp",
    goal: "Graphene reacts to almost anything that touches it. Make it pick out one chosen molecule.",
    role: "PhD researcher at Cambridge. I made the molecular cages, built the graphene devices and measured them together.",
    outcome: "The graphene could tell an empty cage from one holding a C60 molecule.",
    stats: [["3.5 nm", "thinnest cage film, a single layer"], ["2.1 to 19.5 V", "shift in the graphene's neutral point with a filled cage on top"]],
    links: [{ label: "Read the thesis", url: "https://doi.org/10.17863/CAM.63822" }],
    media: [
      model("cage", SCHEMATIC + " The C60 and the lattice follow the real bond pattern."),
      { type: "chart", name: "Graph: doping", title: "Charge neutrality point of one device", unit: "V", bars: [{ label: "Cage with C60", values: [19.5] }, { label: "Empty cage", values: [15.7], muted: true }, { label: "Bare graphene", values: [2.1], muted: true }], caption: "The same Hall bar, measured in vacuum at 100 K. Source: PhD thesis." },
      figure("Evidence", "cage-evidence", "Five independent lines of evidence that C60 is inside the cage."),
      { type: "chart", name: "Graph: mobility", title: "Hall mobility of the same device (m²/Vs)", unit: "", series: ["Electrons", "Holes"], bars: [{ label: "Bare graphene", values: [1.7, 0.97], text: ["1.70", "0.97"] }, { label: "Empty cage", values: [0.54, 0.38] }, { label: "Cage with C60", values: [0.27, 0.26] }], caption: "The guest slows electrons more than holes. Source: PhD thesis." },
      figure("Measured curves", "cage-measured", "Transfer curves, Hall mobility and Raman clusters for the three states. MOC-1 is the cage."),
      figure("Synthesis", "cage-synthesis", "The cage assembles itself in one pot around iron(II)."),
      figure("Why it works", "cage-doping", "A charged cage pushes electrons away beneath it, which shifts the graphene's Fermi level. Schematic."),
    ],
  },
  {
    id: "devices",
    title: "Graphene devices from scratch",
    category: "science", scale: "device", kind: "Cambridge PhD", year: "2016 to 2021",
    tile: ["120", "graphene transistors"],
    image: "assets/covers/hallbar.webp",
    goal: "Turn graphene into working chips and printed sensors, starting from bare copper.",
    role: "I grew the graphene, made the devices in the cleanroom, mixed the inks and printed the sensors.",
    outcome: "Devices measured down to 10 K, and printed sensors with a 95% yield.",
    stats: [["120", "graphene transistors"], ["30", "Hall bars"], ["210", "sensors printed onto CMOS chips"]],
    media: [
      model("hallbar", SCHEMATIC, "3D model", 0.6),
      figure("Eight steps", "device-steps", "From growth on copper to a measured Hall bar."),
    ],
  },
  {
    id: "biosensor",
    title: "Saliva sensor for COVID-19",
    category: "science", scale: "sample", kind: "Biosensor", year: "2020 to 2021",
    tile: ["$2M+", "raised for a virus sensor"],
    image: "assets/covers/biosensor.webp",
    goal: "Find SARS-CoV-2 in saliva, without a nasal swab or a central laboratory.",
    role: "Lead Scientist at Graphene Leaders Canada. The project was my idea: I pitched it, designed the sensor and its ink, and led it to live-virus testing.",
    outcome: "Validated with live virus at a university virology institute (TRL 5), then moved into screen-printed production.",
    stats: [["1 month", "from funding to a working prototype"], ["~10,000", "sensors printed at 96% yield"], ["$2M+", "private investment raised"]],
    links: [{ label: "Patent application", url: "https://patents.google.com/patent/WO2021253130A1/en" }],
    media: [
      play("sensor", "Catch the virus", "An illustration. The real sensor was validated with live virus."),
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
    category: "science", scale: "coating", kind: "Coating", year: "2019 to 2021",
    tile: ["93%", "better than the benchmark"],
    image: "assets/covers/navy.webp",
    goal: "Protect naval steel from seawater better than the benchmark coating.",
    role: "Lead Scientist at Graphene Leaders Canada on the Royal Canadian Navy contract. I set the strategy, made and tested coatings, and led three technicians.",
    outcome: "Graphene in an inorganic zinc coating won. An independent laboratory measured the corrosion results. We finished about 10% under budget and secured the $1M next phase.",
    stats: [["93%", "better than the benchmark in the corrosion test (ASTM G59)"], ["30%", "better wear resistance (ASTM D4060)"], ["84 to 1", "formulations narrowed to a winner"]],
    media: [
      play("rust", "Beat the rust", "A game, not the lab test. There, the coating beat the benchmark by 93%."),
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
    category: "science", scale: "sample", kind: "Graphene aerogel", year: "2022 to 2024",
    tile: ["5.4×", "a standard pad, gram for gram"],
    image: "assets/covers/aerogel.webp",
    goal: "Replace single-use fuel-spill pads, which end up as hazardous waste.",
    role: "Technical lead through my consultancy, NanoRD. I planned the tests and did the bench work.",
    outcome: "It met all four targets and a field trial was approved. Volume for volume it holds about as much as a standard pad; the gain is in reuse and less waste.",
    stats: [["76 g/g", "diesel uptake, 5.4 times a standard pad"], ["88%", "of capacity left after ten reuses"], ["~97%", "less waste per 100 kg of diesel"]],
    media: [
      model("aerogel", SCHEMATIC),
      { type: "chart", name: "Graph: uptake", title: "Fuel taken up per gram of sorbent (g/g)", unit: "", series: ["Graphene aerogel", "Polypropylene pad"], bars: [{ label: "Diesel", values: [76, 14] }, { label: "Light crude oil", values: [71, 12] }], caption: "Tested to ASTM F726." },
      figure("Making it", "aerogel-route", "Graphite to graphene oxide, to a gel, to a dry sponge."),
      { type: "chart", name: "Graph: surface", title: "Surface area, by drying method", unit: "m²/g", bars: [{ label: "Freeze-dried aerogel", values: [412] }, { label: "Oven-dried control", values: [46], muted: true }], caption: "Freeze-drying keeps the sheets apart. Measured by nitrogen sorption (BET)." },
      figure("Simulated microscopy", "aerogel-sem", "Computer-generated images of the structure. These are not real micrographs."),
      figure("Drying matters", "aerogel-drying", "Freeze-dried against oven-dried."),
      figure("Chemistry check", "aerogel-reduction", "XPS, XRD and Raman confirm the oxygen was removed. The XRD traces are schematic."),
    ],
  },
  {
    id: "battery",
    title: "Keeping batteries cool",
    category: "science", scale: "coating", kind: "Thermal coating", year: "2022 to 2024",
    tile: ["~40 °C", "where a rival hit ~70 °C"],
    image: "assets/covers/battery.webp",
    goal: "Stop one overheating battery cell from setting off its neighbours.",
    role: "Principal consultant to a Canadian battery start-up. I chose the material and directed the testing at a partner laboratory.",
    outcome: "A sprayed graphene and silicone coating that spreads the heat. The product reached revenue and partner trials began.",
    stats: [["~40 °C", "peak temperature with the coating"], ["~70 °C", "peak with a competing product"]],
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
    category: "science", scale: "device", kind: "Semiconductor", year: "2022 to 2024",
    tile: ["£40,000", "UK grant won"],
    image: "assets/covers/gfet.webp",
    goal: "Build a graphene transistor that keeps its state with the power off.",
    role: "Technical lead and adviser to a UK semiconductor start-up: the concept, patents, grant and investor case.",
    outcome: "Two UK patent applications and a UK grant, for a design that can hold three states instead of two.",
    stats: [["£40,000", "UK grant won"], ["−1 / 0 / +1", "three states from one device"]],
    media: [
      model("gfet", "General principle, not the patented design. Not to scale."),
      figure("How it works", "gfet-how", "The ferroelectric's polarisation sets the state of the graphene. General principle, not the patented design."),
      figure("The physics", "gfet-physics", "Band structure, memory loop and channel resistance. Model curves, not measured data."),
    ],
  },
  {
    id: "scale-up",
    title: "Graphene by the tonne",
    category: "science", scale: "production", kind: "Scale-up", year: "2020 to 2021",
    tile: ["2 to 3 t", "a year, up from 80 kg"],
    image: "assets/covers/exfoliation.webp",
    goal: "Break the 80 kg a year limit on making graphene.",
    role: "At Graphene Leaders Canada I found the process, compared suppliers, negotiated the deal and led the installation.",
    outcome: "Tonnes a year instead of kilograms, with single-layer quality within reach.",
    stats: [["2 to 3 t", "of dispersion a year, up from 80 kg"]],
    media: [
      model("exfoliation", SCHEMATIC + " Pull it apart to turn graphite into graphene.", "3D model", 0.3),
      { type: "chart", name: "Graph: output", title: "Graphene output per year", unit: "kg", bars: [{ label: "High-pressure process", values: [2500], text: ["2,000 to 3,000 kg"] }, { label: "Ultrasound", values: [80], muted: true }], caption: "The new figure is for dispersion. Its bar is drawn at the middle of the 2 to 3 tonne range." },
      figure("The two processes", "scale-process", "Why one scales and the other does not."),
    ],
  },
  {
    id: "barrier",
    title: "A wall that chromium can't cross",
    category: "science", scale: "coating", kind: "Coating", year: "2021 to 2022",
    tile: ["Zero", "chromium at the surface"],
    image: "assets/covers/barrier.webp",
    goal: "Stop chromium creeping out of furnace pipes and ruining their protective coating.",
    role: "Characterisation lead at Quantiam Technologies. I also wrote the heat-treatment procedures used for commercial products.",
    outcome: "A refractory-metal layer that chromium could not cross.",
    stats: [["Zero", "chromium found at the coating surface"], ["~3 months", "in the field with almost no degradation"]],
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
    category: "science", scale: "coating", kind: "Catalytic coating", year: "2021 to 2022",
    tile: ["Soot to gas", "confirmed by GC-MS"],
    image: "assets/covers/coking.webp",
    goal: "Stop carbon building up inside ethylene furnaces until they have to shut down.",
    role: "Project leader for testing at Quantiam Technologies. I built the furnace rig and measured the gases coming out.",
    outcome: "Showed that the coating turns carbon into methane, confirmed by gas chromatography and mass spectrometry.",
    media: [
      model("coking", SCHEMATIC),
      figure("The reaction", "coking-how", "How the coating removes carbon. Schematic."),
      figure("The rig", "coking-rig", "The furnace rig I built. The trace on the right is illustrative."),
    ],
  },
  {
    id: "self-healing",
    title: "Coatings that heal and endure",
    category: "science", scale: "coating", kind: "Two coatings", year: "2021 to 2022",
    tile: ["~600 °C", "and it renews itself"],
    image: "assets/covers/wear.webp",
    goal: "Make coatings that last: one that repairs itself in heat, one that resists wear.",
    role: "At Quantiam Technologies I set the direction for the alumina coating and led development of the carbide one.",
    outcome: "An alumina coating that renews its own surface at around 600 °C, and a fine tungsten carbide coating that a client trialled in service.",
    media: [
      play("heal", "Break it, it heals", "An illustration of the alumina coating. The real one works at around 600 °C."),
      model("wear", SCHEMATIC + " It shows the two coatings together. They were separate products."),
      figure("Self-healing", "alumina-heals", "Aluminium held in the coating moves up and reseals the surface. Schematic."),
      figure("Finer carbide", "carbide-fine", "Smaller particles wear more evenly. Schematic."),
    ],
  },
  {
    id: "printed-steel",
    title: "3D-printed steel for aerospace",
    category: "science", scale: "part", kind: "Metal printing", year: "2023 to 2025",
    tile: ["~20 cm", "printed steel cube"],
    image: "assets/covers/ded.webp",
    goal: "Print large steel parts for aerospace without the flaws that weaken them.",
    role: "Principal Investigator at SAIT in Calgary. I led the characterisation, from cutting and polishing to microscopy, tensile and fatigue tests.",
    outcome: "Better laser and gas settings cut oxidation, porosity and spatter, with significantly stronger parts and better fatigue behaviour.",
    stats: [["~20 cm", "printed steel cube, on the way to a 1 m part"]],
    media: [
      play("print", "Print the part", "A simple picture of the process. It holds no settings from the project."),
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
    category: "science", scale: "part", kind: "Test rig", year: "2023 to 2025",
    tile: ["70 °C", "ageing chamber, still in use"],
    image: "assets/covers/chamber.webp",
    goal: "Find alloys that keep their strength in a clean-fuels process.",
    role: "Principal Investigator at SAIT. I designed and built a chamber that ages metal at up to 70 °C, then tested how its strength faded.",
    outcome: "Clear candidate alloys for the client, and a chamber that is still in use.",
    media: [model("chamber", SCHEMATIC), figure("Study design", "chamber-design", "The chamber and the test plan. The curves are illustrative, not measured data.")],
  },
  {
    id: "hemp",
    title: "Building with hemp",
    category: "science", scale: "sample", kind: "Composite", year: "2023 to 2025",
    tile: ["Tested", "so engineers can simulate it"],
    image: "assets/covers/hemp.webp",
    goal: "Give engineers the numbers they need to design with a hemp-filled composite.",
    role: "Principal Investigator at SAIT. I led the heating and strength tests and modelled the part in AutoCAD.",
    outcome: "Stiffness, strength and thermal data, used in ANSYS simulations.",
    media: [model("hemp", SCHEMATIC), figure("From material to simulation", "hemp-route", "Five steps from a pressed sample to a simulated part.")],
  },
  {
    id: "copper-helix",
    title: "Wires wound from copper",
    category: "science", scale: "molecule", kind: "Advanced Materials", year: "2021",
    tile: ["Published", "in Advanced Materials"],
    image: "assets/covers/helix.webp",
    goal: "Make copper-based polymer wires conduct better.",
    role: "Co-author.",
    outcome: "Mixing the charge states of the copper raises the conductivity. Published in Advanced Materials.",
    links: [{ label: "Read the paper", url: "https://doi.org/10.1002/adma.202100403" }],
    media: [model("helix", "Illustration of a double helix around copper ions. Not the published structure.", "3D model", 0.15)],
  },
  {
    id: "grants",
    title: "Three grants out of three",
    category: "science", scale: "market", kind: "Research funding", year: "2023 to 2025",
    tile: ["3 of 3", "grants won"],
    image: "assets/covers/grants.webp",
    goal: "Fund applied research that industry partners wanted done.",
    role: "Lead writer at SAIT. I agreed the scope with each partner, then wrote the proposal.",
    outcome: "Three out of three funded by Alberta Innovates and NSERC: metals for water purification, a graphitic battery anode and 3D-printed robotic hands.",
    stats: [["3 of 3", "grants won"], ["~CAD 450,000", "in total funding"]],
    media: [model("grants", "Illustrations of the three topics, not the funded designs.", "3D model", 0), figure("How they were won", "grants-summary", "The three projects and the steps to funding.")],
  },
  {
    id: "research-assistant",
    title: "A research assistant for 2D materials",
    category: "science", scale: "market", kind: "AI tools", year: "Since 2023",
    tile: ["1,000+", "conversations with the assistant"],
    image: "assets/covers/research-assistant.webp",
    goal: "Make the research on 2D materials quicker to search and read.",
    role: "I built a chat assistant for 2D materials, and agents that read the literature.",
    outcome: "Two working tools, built before North Star.",
    stats: [["1,000+", "conversations with the assistant"], ["300+", "academic papers processed"]],
  },
  {
    id: "fullerene",
    title: "Molecules that build solar cells",
    category: "science", scale: "molecule", kind: "MChem dissertation", year: "2011 to 2015",
    tile: ["2", "candidates stood out"],
    image: "assets/covers/fullerene.webp",
    goal: "Find carbon-ball molecules that arrange themselves inside a solar cell.",
    role: "Master's researcher at Manchester Metropolitan University. I modelled the candidates with DFT and semi-empirical methods.",
    outcome: "Two candidates stood out: the aspartic acid and glutamic acid versions.",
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
    tile: ["4 editions", "English and German"],
    image: "assets/covers/novel-tile.webp",
    goal: "Tell a coming-of-age story set on the Yorkshire coast.",
    role: "Author.",
    outcome: "Book One of the Default Alive series, published in English and German as an ebook and a paperback.",
    links: [{ label: "See the book", url: "https://www.amazon.co.uk/dp/B0HWCVP113" }],
    media: [{ type: "image", name: "Cover", src: "assets/figures/default-alive-cover.webp", alt: "Cover of Default Alive, Book One: Pre-Seed, by Jason Deacon. A blue unicorn, half stone, on a carousel pole." }],
  },
  {
    id: "cybomeld",
    title: "Cybomeld",
    category: "creative", kind: "Music", year: "2023 to now",
    tile: ["9", "singles released"],
    image: "assets/covers/equaliser.webp",
    goal: "Make electronic music about people and machines growing together.",
    role: "Producer. Cybomeld is my own music project.",
    outcome: "Nine singles on Spotify, Apple Music, YouTube Music, Deezer, Audiomack and SoundCloud. New: Lose Control, drum and bass you can play along with.",
    links: [{ label: "Open the Cybomeld page", url: "cybomeld/", main: true }],
    media: [
      model("equaliser", "A circular equaliser. Pull it apart ring by ring.", "3D model", 0.12),
      { type: "embed", name: "Listen", src: "https://open.spotify.com/embed/artist/5UkrHV3AQoxyNnFTDEfrlH", caption: "Player from Spotify. It loads only when you open this tab." },
    ],
  },
  {
    id: "breakdowns",
    title: "Machines, pulled apart in 3D",
    category: "creative", kind: "Film series", year: "2026",
    tile: ["50+", "machines modelled and filmed"],
    image: "assets/covers/jet-engine.webp",
    goal: "Show how everyday machines work by taking them apart in 3D.",
    role: "Creator. Every model is written in code, part by part, as a generic design rather than any one brand's product.",
    outcome: "A film series, and models you can turn and pull apart here.",
    stats: [["50+", "machines modelled and filmed"]],
    links: [{ label: "@breakdowninventions on Instagram", url: "https://www.instagram.com/breakdowninventions/" }],
    media: [
      play("xray", "X-ray", "Three of the machines, seen from the inside."),
      model("jet-engine", "A jet engine in eight parts.", "Jet engine", 0.45),
      model("car-engine", "A four-cylinder engine in ten parts.", "Car engine", 0.6),
      { type: "video", name: "Film", src: "assets/films/earbuds.mp4", poster: "assets/films/earbuds.webp", caption: "What's inside a wireless earbud? 1 min 8 s." },
      model("watch", "A mechanical watch in nine parts.", "Watch", 0.5),
      model("ev-drivetrain", "An electric car's drivetrain in eight parts.", "Electric car", 0.3),
      model("earbuds", "A wireless earbud in nine parts.", "Earbud", 0.5),
    ],
  },
  {
    id: "eight-bit",
    title: "How materials work, in 8-bit",
    category: "creative", kind: "Film series", year: "2026",
    tile: ["50+", "8-bit films made"],
    image: "assets/covers/touchscreens.webp",
    goal: "Explain materials science like an old video game, in under a minute.",
    role: "Creator.",
    outcome: "Films on graphene, touchscreens, aerogels, concrete and more.",
    stats: [["50+", "films made"]],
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
    tile: ["50+", "lessons made"],
    image: "assets/covers/german.webp",
    goal: "Teach German one small card at a time.",
    role: "Creator.",
    outcome: "Short lessons that look like a printed phrasebook, each with its own worksheet.",
    stats: [["50+", "lessons made"]],
    links: [{ label: "@klargerman on Instagram", url: "https://www.instagram.com/klargerman/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/german.mp4", poster: "assets/films/german.webp", caption: "Formal emails in German. 58 s." }],
  },
  {
    id: "sales-plates",
    title: "The honest sales manual",
    category: "creative", kind: "Film series", year: "2026",
    tile: ["Honest", "selling, with the research behind it"],
    image: "assets/covers/sales.webp",
    goal: "Teach honest selling, with the research behind each technique.",
    role: "Creator.",
    outcome: "A film series drawn like plates from an old engraved manual.",
    links: [{ label: "@visualsaleskills on Instagram", url: "https://www.instagram.com/visualsaleskills/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/sales.mp4", poster: "assets/films/sales.webp", caption: "The cost of doing nothing. 59 s." }],
  },
  {
    id: "tactics",
    title: "Every move has a name",
    category: "creative", kind: "Film series", year: "2026",
    tile: ["Every move", "gets a name"],
    image: "assets/covers/archery.webp",
    goal: "Give every strategic move a name people remember.",
    role: "Creator.",
    outcome: "Films on battlefields, martial arts and archery, told on a glowing briefing screen.",
    links: [{ label: "@tacticsvisual on Instagram", url: "https://www.instagram.com/tacticsvisual/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/archery.mp4", poster: "assets/films/archery.webp", caption: "Aiming off in a crosswind. 56 s." }],
  },
  {
    id: "one-line",
    title: "One line, one idea",
    category: "creative", kind: "Film series", year: "2026",
    tile: ["One line", "for each idea"],
    image: "assets/covers/brain.webp",
    goal: "Explain the science of habits and growth as simply as possible.",
    role: "Creator.",
    outcome: "Films told with a single line drawing. The quietest of the series.",
    links: [{ label: "@visualactualization on Instagram", url: "https://www.instagram.com/visualactualization/" }],
    media: [{ type: "video", name: "Film", src: "assets/films/brain.mp4", poster: "assets/films/brain.webp", caption: "Left brain, right brain: one study and one myth. 40 s." }],
  },
];
