# Guide for agents editing this site

Personal portfolio of **Dr. Tobias Deacon**, published with GitHub Pages.
It is a single page: a "Portfolio of Toby" headline, then a 3D hexagonal spiral of project cards around a glowing light beam.
The cards are split into two categories, **Scientific Achievements** and **Creative Work**.

Plain HTML, CSS and JavaScript. There are no libraries, no build step and no package.json.
A push to `main` goes live within about a minute.

## Files

| File | Purpose | Edit it for |
|------|---------|-------------|
| `projects.js` | All content: name, intro, email, links, categories, projects | **Almost every change** |
| `index.html` | Page structure | New sections only |
| `styles.css` | All styling; colours and fonts are variables at the top | Visual changes |
| `main.js` | The 3D spiral engine, category filter, dialog | Behaviour changes only |
| `assets/` | Project images (create it when the first image is added) | Images |
| `.nojekyll` | Tells GitHub Pages to serve files as they are | Never |

## Adding or changing a project

Add an object to `window.PROJECTS` in `projects.js`:

```js
{
  title: "Graphene Ink Patent",
  category: "science",            // "science" or "creative"
  kind: "Patent",                 // short label: Paper, Patent, Award, Book, Film...
  year: "2024",
  blurb: "One or two sentences, shown when the card is opened.",
  tags: ["Materials", "Printing"],  // up to 4
  link: "https://...",            // "" hides the Visit button
  image: "assets/graphene-ink.jpg", // optional, 4:3 works best; "" = generated art
  tint: "blue"                    // optional: "blue", "purple" or "sun"
}
```

- Order in the list is the order down the spiral.
- Remove the two `Example ...` placeholder projects once real ones exist.
- The spiral pads itself to `minCards` (6) with "Next project" cards. These disappear as real projects are added, so there is no need to touch them.
- Images: compress to under about 300 KB, around 1200 × 900 px.

## Rules

1. **Facts only.** Only add projects, dates, titles and achievements that the owner has supplied or that come from his own records. Never invent or embellish them.
2. Keep the site's content to his personal projects. No filler such as copyright lines, "built with" credits, badges or counters.
3. Do not add libraries, frameworks, trackers, analytics or a build step without the owner's approval.
4. Keep the look: electric blue `#2f6bff`, neon purple `#b026ff`, with sun yellow `#ffc83d` used only as a small accent. Fonts are Tektur (headlines), Outfit (body) and Azeret Mono (labels).
5. On-screen text should stay short. Card titles should fit in about 2 lines.
6. Test before pushing (see below). Check there are no console errors on desktop width and on a phone width (375 px).
7. Visitors with "reduce motion" turned on get a flat grid instead of the spiral. Keep that working.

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
