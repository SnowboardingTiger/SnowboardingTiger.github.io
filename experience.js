/* ------------------------------------------------------------------
   THE CAREER. Edit this file to change the dive and the Experience section.
   Both read the same list, newest first. See AGENTS.md for the rules.

   A job:
     id        – short name for direct links, e.g. yoursite/#job-sait
     when, title, org, place – shown as they are
     about     – one line on what the job was
     cases     – the work, strongest first. Each one is a goal, what Toby did and the impact:
                   project – id from projects.js, so the case links to its page (leave out if it has none)
                   name    – heading, only needed without a project
                   goal, did, impact – one or two short sentences each
                   big, small – the result in a few characters, and what it means
     show      – how many cases are open at first. The rest wait behind a button, so the strong ones stand out.
     also      – short extra facts, shown with the rest
     dive      – leave out if the job is not a stop in the dive:
                   scene – a name from fx/dive.js,  size – the label on the ruler
                   title – shorter title for the big screen,  line – the one result
                   play  – ids of games in play/ that open from this stop
   ------------------------------------------------------------------ */
window.EXPERIENCE = {
  jobs: [
    {
      id: "north-star", when: "2025 to now", title: "Co-founder", org: "North Star (True North Material Innovations)", place: "Canada, remote",
      about: "AI tools for choosing materials and analysing their markets.",
      dive: { scene: "ship", size: "100 m", title: "Co-founder, North Star", line: "AI agents that find a new material its buyers.", play: [] },
      show: 1,
      cases: [
        { project: "north-star", big: "3 suites", small: "for sellers, founders and buyers",
          goal: "Take a new material from its datasheet to the companies most likely to buy it.",
          did: "Developed the agent that works out which products a material fits. I lead go-to-market, contracts, and investor and partner relationships.",
          impact: "One set of AI agents that chooses materials, analyses their markets and finds the buyers." },
        { project: "research-assistant", big: "1,000+", small: "conversations with the assistant",
          goal: "Make the research on 2D materials quicker to search and read.",
          did: "Built a chat assistant for 2D materials, and agents that read the literature.",
          impact: "Two working tools before North Star began, and 300+ academic papers processed." },
      ],
    },
    {
      id: "sait", when: "2023 to 2025", title: "Principal Investigator", org: "SAIT Applied Research", place: "Calgary, Canada",
      about: "Led a core team of more than seven, working with industry on advanced manufacturing and materials.",
      dive: { scene: "steel", size: "20 cm", title: "Principal Investigator, SAIT", line: "Stronger printed steel for aerospace, and 3 of 3 grants won.", play: ["print"] },
      show: 2,
      cases: [
        { project: "printed-steel", big: "~20 cm", small: "steel cube, on the way to a 1 m part",
          goal: "Print large steel parts for aerospace without the flaws that weaken them.",
          did: "Led the characterisation, from cutting and polishing to microscopy, tensile and fatigue tests, and tuned the process with a design of experiments.",
          impact: "Less oxidation, porosity and spatter. Significantly stronger parts, with better fatigue behaviour." },
        { project: "grants", big: "3 of 3", small: "grants won",
          goal: "Fund applied research that industry partners wanted done.",
          did: "Agreed the scope with each partner, then wrote the proposals as lead writer.",
          impact: "About CAD 450,000 from Alberta Innovates and NSERC for water purification, a battery anode and robotic hands." },
        { project: "ageing-chamber", big: "70 °C", small: "ageing chamber, still in use",
          goal: "Find alloys that keep their strength in a clean-fuels process.",
          did: "Designed and built a chamber that ages metal, then tested how its strength faded.",
          impact: "Clear candidate alloys for the client, and a rig the centre still uses." },
        { project: "hemp", big: "Tested", small: "so engineers can simulate it",
          goal: "Give engineers the numbers they need to design with a hemp-filled composite.",
          did: "Led the heating and strength tests and modelled the part in AutoCAD.",
          impact: "Stiffness, strength and thermal data, used in ANSYS simulations." },
      ],
      also: [
        "Trained about 10 technicians and students on eight analysis platforms, and advised five other principal investigators.",
        "Sourced about CAD 300,000 of equipment and delivered 75+ metallurgical analyses.",
        "Started a collaboration with the University of Calgary and drove a review on 2D materials as diffusion barriers to submission.",
      ],
    },
    {
      id: "nanord", when: "2022 to 2024", title: "Founder and Principal Consultant", org: "NanoRD", place: "Calgary, Canada",
      about: "My own nanotechnology consultancy, run alongside other roles. Scientific lead for company CEOs in Canada and the UK.",
      dive: { scene: "sponge", size: "1 cm", title: "Founder, NanoRD", line: "A sponge that takes up 76 times its own weight in diesel.", play: [] },
      show: 2,
      cases: [
        { project: "aerogel", big: "76×", small: "its own weight in diesel",
          goal: "Replace single-use fuel-spill pads, which end up as hazardous waste.",
          did: "Led the technical work: planned the tests and did the bench work.",
          impact: "5.4 times the uptake of a standard pad, gram for gram, and reusable. All four targets met and a field trial approved." },
        { project: "battery", big: "~40 °C", small: "peak, where a rival hit ~70 °C",
          goal: "Stop one overheating battery cell from setting off its neighbours.",
          did: "Chose the material and directed the testing at a partner laboratory, for a Canadian start-up.",
          impact: "The coating reached revenue, and partner trials began." },
        { project: "transistor", big: "£40,000", small: "UK grant won",
          goal: "Build a graphene transistor that keeps its state with the power off.",
          did: "Technical lead and adviser to a UK semiconductor start-up: concept, patents, grant and investor case.",
          impact: "Two UK patent applications, for a design that can hold three states instead of two." },
      ],
      also: ["Advised three small companies, backed by a network of 30+ materials experts."],
    },
    {
      id: "tutor", when: "2021 to 2023", title: "Chemistry Tutor", org: "Varsity Tutors", place: "Remote",
      about: "Rated 5 out of 5 over 400+ hours with 17 students.",
      cases: [],
    },
    {
      id: "quantiam", when: "2021 to 2022", title: "Research Professional II", org: "Quantiam Technologies", place: "Edmonton, Canada",
      about: "High-temperature coatings for petrochemical furnaces and oil and gas equipment.",
      dive: { scene: "healing", size: "0.1 mm", title: "Research Professional, Quantiam", line: "A coating that renews its own surface at around 600 °C.", play: ["heal"] },
      show: 2,
      cases: [
        { project: "self-healing", big: "~600 °C", small: "and the surface renews itself",
          goal: "Make coatings that last: one that repairs itself in heat, one that resists wear.",
          did: "Set the direction for the alumina coating and led development of the tungsten carbide one.",
          impact: "The alumina seals its own damage, and a client trialled the carbide in service." },
        { project: "barrier", big: "Zero", small: "chromium found at the surface",
          goal: "Stop chromium creeping out of furnace pipes and ruining their protective coating.",
          did: "Led the characterisation, and wrote heat-treatment procedures used for commercial products.",
          impact: "A layer chromium could not cross, with almost no degradation in a three-month field study." },
        { project: "coking", big: "Soot to gas", small: "confirmed by GC-MS",
          goal: "Stop carbon building up inside ethylene furnaces until they have to shut down.",
          did: "Led the testing: built the furnace rig and measured the gases coming out.",
          impact: "Showed that the coating turns the carbon into methane." },
      ],
      also: ["Delivered 120+ SEM, XRD and GC-MS analyses and documented 200+ experiments.", "Made 15+ alloys and formulations in furnaces that reach 1600 °C."],
    },
    {
      id: "glc", when: "2019 to 2021", title: "Lead Scientist, Product Development", org: "Graphene Leaders Canada", place: "Edmonton, Canada",
      about: "Led the science across four programmes and grew the team to about five.",
      dive: { scene: "flakes", size: "1 µm", title: "Lead Scientist, Graphene Leaders Canada", line: "A Navy coating 93% better than the benchmark, and a virus sensor with $2M+ raised.", play: ["rust", "sensor"] },
      show: 2,
      cases: [
        { project: "biosensor", big: "$2M+", small: "private investment raised",
          goal: "Find SARS-CoV-2 in saliva, without a nasal swab or a central laboratory.",
          did: "My idea. I pitched it, designed the sensor and its ink, and led a team of three to live-virus testing.",
          impact: "A prototype within a month, validated with live virus, then about 10,000 sensors printed at 96% yield." },
        { project: "navy", big: "93%", small: "better than the benchmark",
          goal: "Protect naval steel from seawater better than the benchmark coating.",
          did: "Set the strategy, made and tested coatings, and led three technicians from 84 formulations to one.",
          impact: "Delivered about 10% under budget, and won the $1M next phase of the Royal Canadian Navy contract." },
        { project: "scale-up", big: "2 to 3 t", small: "a year, up from 80 kg",
          goal: "Break the 80 kg a year limit on making graphene.",
          did: "Found the process, compared suppliers, negotiated the deal and led the installation.",
          impact: "Tonnes instead of kilograms, at a better price and with free maintenance." },
      ],
      also: [
        "Turned a basic laboratory into a characterisation facility: about $600k of equipment in eight major installations.",
        "Technical voice in 50+ investor presentations and proposals, and helped win at least two clients.",
        "Coordinated teams of four to eight across five projects.",
      ],
    },
    {
      id: "cambridge", when: "2015 to 2021", title: "PhD and MRes in Graphene Technology", org: "University of Cambridge", place: "Cambridge, UK", education: true,
      about: "EPSRC Centre for Doctoral Training in Graphene Technology, Emmanuel College. MRes 2015 to 2016, PhD 2016 to 2021.",
      dive: { scene: "molecule", size: "1 nm", title: "MRes and PhD, Cambridge", line: "Graphene that can tell an empty cage from a full one.", play: [] },
      show: 1,
      cases: [
        { project: "cage", big: "3.5 nm", small: "a film one cage thick",
          goal: "Graphene reacts to almost anything that touches it. Make it pick out one chosen molecule.",
          did: "Made the molecular cages, built the graphene devices and measured them together.",
          impact: "The graphene could tell an empty cage from one holding a C60 molecule." },
        { project: "devices", big: "120", small: "graphene transistors built",
          goal: "Turn graphene into working chips and printed sensors, starting from bare copper.",
          did: "Grew the graphene, made the devices in the cleanroom, mixed the inks and printed the sensors.",
          impact: "Devices measured down to 10 K, and 210 printed sensors at 95% yield." },
        { project: "copper-helix", big: "Published", small: "in Advanced Materials",
          goal: "Make copper-based polymer wires conduct better.",
          did: "Co-author of the paper.",
          impact: "Mixing the charge states of the copper raises the conductivity." },
      ],
      also: ["Four talks at the 2D Materials Conference, and co-organiser in 2019.", "350+ hours in the cleanroom."],
    },
    {
      id: "mmu", when: "2011 to 2015", title: "MChem Chemistry", org: "Manchester Metropolitan University", place: "Manchester, UK", education: true,
      about: "Integrated master's degree. MMU Gold Award.",
      dive: { scene: "atom", size: "0.1 nm", title: "MChem, Manchester Metropolitan", line: "Carbon-ball molecules for solar cells.", play: [] },
      show: 1,
      cases: [
        { project: "fullerene", big: "2", small: "candidates stood out",
          goal: "Find carbon-ball molecules that arrange themselves inside a solar cell.",
          did: "Modelled the candidates with DFT and semi-empirical methods.",
          impact: "The versions with aspartic acid and glutamic acid." },
      ],
    },
  ],

  papers: [
    { kind: "Patent application", year: "2021", title: "Printed biosensor designs using several electrodes, WO2021253130A1", role: "Inventor", url: "https://patents.google.com/patent/WO2021253130A1/en" },
    { kind: "Paper", year: "2021", title: "Electrically induced mixed valence increases the conductivity of copper helical metallopolymers, Advanced Materials", role: "Co-author", url: "https://doi.org/10.1002/adma.202100403" },
    { kind: "PhD thesis", year: "2021", title: "Sensors: Metal-Organic Cages and Graphene, University of Cambridge", role: "Author", url: "https://doi.org/10.17863/CAM.63822" },
    { kind: "Two UK patent applications", year: "", title: "Graphene transistors that remember their state", role: "Technical lead" },
  ],

  skills: [
    ["Characterisation", "Expert in SEM and FE-SEM with EDX, Raman, AFM and ¹H NMR. Hands-on with XRD, XPS, ellipsometry, UV-vis-NIR, LC-MS, GC-MS, BET, FTIR, TGA, contact angle, rheology and metallography."],
    ["Mechanical and coatings testing", "Tensile and fatigue, Taber wear (ASTM D4060), pull-off adhesion (D4541), film thickness (D7091), immersion, oil sorption (F726) and accelerated ageing."],
    ["Electrochemistry", "EIS biosensing, linear polarisation resistance (ASTM G59), electrodeposition, and electrical transport and Hall measurements at low temperature."],
    ["Making things", "CVD graphene, cleanroom lithography, RIE, evaporation, ALD, wire bonding, inkjet and screen printing, spray coating, slip casting, high-temperature furnaces, freeze-drying, exfoliation and wire-laser printing."],
    ["Synthesis", "Coordination and supramolecular chemistry, Suzuki coupling, graphene oxide, inert-atmosphere and vacuum work."],
    ["Quality and methods", "Design of experiments with ANOVA, FMEA, HAZOP, stage gates, TRL development, writing procedures, and practical experience with ISO 13485."],
    ["Software and AI", "Python, MATLAB, OriginPro, LabVIEW, JMP, AutoCAD, ORCA, Scigress, Jira and Confluence. Agentic AI with LangGraph, MCP and Vertex AI."],
    ["Leading and selling", "Team leadership, grant writing, investor pitches, B2B scoping and negotiation, buying equipment and advising clients."],
    ["Languages", "English (native) and German (B2)."],
  ],
};
