# Guide for agents editing this site

Personal portfolio of **Dr. Tobias Deacon**, published with GitHub Pages.
It is a single page: a "Portfolio of Toby" headline, then a 3D hexagonal spiral of project cards around a glowing light beam.
The cards are split into two categories, **Scientific Achievements** and **Creative Work**.

Plain HTML, CSS and JavaScript, with no build step and no package.json. The only library is Three.js, used for the 3D models.
A push to `main` goes live within about a minute.

## Files

| File | Purpose | Edit it for |
|------|---------|-------------|
| `projects.js` | All content: name, links, categories and every project | **Almost every change** |
| `index.html` | Page structure | New sections only |
| `styles.css` | All styling; colours and fonts are variables at the top | Visual changes |
| `main.js` | The spiral, the category filter and the project window | Behaviour changes only |
| `charts.js` | Draws the bar graphs from numbers in `projects.js` | New graph types |
| `viewer.js` | Shows a 3D model: turn, pull apart, pick out parts | Viewer changes |
| `models/science.js` | The science models, written in code | Adding or fixing a model |
| `models/*.js` (others) | Machines from the film series | Rarely |
| `vendor/three.min.js` | Three.js r181 (MIT licence), bundled. Loads only when a model is opened | Never |
| `assets/covers`, `figures`, `films` | Card covers, figures, sample films | Images and films |
| `.nojekyll` | Tells GitHub Pages to serve files as they are | Never |

## Adding or changing a project

Copy an existing object in `window.PROJECTS` in `projects.js`. The comment above the list explains every field.

- Order in the list is the order down the spiral. Science comes first, then creative work.
- `id` gives the project a direct link: `https://snowboardingtiger.github.io/#aerogel`.
- `media` is what the viewer shows, in order. The first item opens first.

```js
media: [
  { type: "model", name: "3D model", model: "aerogel", caption: "Schematic model, not to scale." },
  { type: "chart", name: "Graph: uptake", title: "Fuel taken up (g/g)", unit: "",
    series: ["Graphene aerogel", "Polypropylene pad"],        // leave out for a single series
    bars: [{ label: "Diesel", values: [76, 14] }],            // add muted: true to a comparison bar
    caption: "Tested to ASTM F726." },
  { type: "image", name: "Making it", src: "assets/figures/aerogel-route.webp", alt: "...", caption: "..." },
  { type: "video", name: "Film", src: "assets/films/earbuds.mp4", poster: "assets/films/earbuds.webp" },
  { type: "embed", name: "Listen", src: "https://open.spotify.com/embed/..." },  // never put an embed first: it must load only on a click
]
```

- **Covers:** 600 x 570 px WebP, under about 60 KB. Keep the subject away from the top corners, which the hexagon cuts off.
- **Figures:** WebP, 1800 px wide, under about 150 KB. Dark backgrounds (`#0a1030`) suit the page best.
- **Films:** MP4, under 5 MB each.

## Adding a 3D model

Add an export to `models/science.js`. Each part has a name, a one-sentence `why`, an `explode` direction and a `build()` function that returns a Three.js object in its assembled position. The camera frames it automatically. Then use its export name as `model:` in `projects.js`.

## Rules

1. **Facts only.** Use only what the owner has supplied or what is in his own records. Never invent or round up results.
2. **Keep the labels honest.** Models, simulations and illustrative curves must say so in the caption. Do not remove those captions.
3. **Confidentiality.** Do not name anonymised clients. Do not add process settings, compositions, unpublished patent numbers or unpublished patent content.
4. Keep the site about his projects. No filler such as copyright lines, "built with" credits or counters.
5. No new libraries, trackers, analytics or build step without the owner's approval.
6. Keep the look: electric blue `#2f6bff`, neon purple `#b026ff`, and sun yellow `#ffc83d` as a small accent. Fonts are Tektur, Outfit and Azeret Mono. Two-series graphs use blue and amber, because blue and purple look alike to some colour-blind readers.
7. Keep text short and plain. Card titles should be about 35 characters or fewer.
8. Visitors with "reduce motion" turned on get a flat grid instead of the spiral. Keep that working.
9. Test on a desktop width and a phone width (375 px), with no console errors, before pushing.

## Testing locally

```
python -m http.server 5510
```

Open http://localhost:5510, scroll through the spiral, click a category, open a card, and check the console.

## Tuning the spiral (`main.js`)

- `PER_TURN`: cards per full turn. 6 makes the hexagonal tower.
- `GAP`: space between neighbouring cards. 1 means the edges touch.
- `TILT`: camera tilt in degrees.
- `RING_TEXT`: the text circling under the front card. It is built from the name and the category labels.
- Beam colours: `--beam-core`, `--beam` and `--beam-2` in `styles.css`.

## Publishing

GitHub Pages serves the `main` branch root. Commit and push to `main`; nothing else is needed.
