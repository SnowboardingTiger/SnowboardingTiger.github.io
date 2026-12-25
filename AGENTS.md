# Guide for agents editing this site

Personal portfolio of **Dr. Jason Tobias Deacon** ("Toby"), published with GitHub Pages at https://snowboardingtiger.github.io.
It is for clients and employers first: it says what he does for them, shows his strongest results, and then explains every job as goal, what he did and impact. There is no CV to download, because the site is the CV: printing the page gives a plain four-page version with every job opened.

The page, from top to bottom:

1. **First screen**: his portrait under a helmet that the cursor wipes away.
2. **Highlights**: the three strongest results, as hexagons.
3. **The dive**: his career as one fall from a ship (100 m) down to an atom (0.1 nm). Each stop is a job.
4. **Experience**: every job as goal, what I did, impact. Then education, papers and patents, skills.
5. **Projects**: all projects as hexagons with the picture outside and the result inside, or as a plain list (`/#list`).
6. **Music**: a field of hexagons that moves to his song, with a link to the Cybomeld page.
7. **Contact**.

`/cybomeld/` is the page for his music. `/privacy/` is the privacy page, and `/imprint/` is reserved for the imprint. His app Macht links to both, so these two addresses must not change.

Plain HTML, CSS and JavaScript, with no build step and no package.json. The only library is Three.js, used for real 3D.
A push to `main` goes live within about a minute. **Ask the owner before every push.**

## Files

| File | Purpose | Edit it for |
|------|---------|-------------|
| `projects.js` | Name, intro, highlights, categories, contact and every project | **Projects and texts** |
| `experience.js` | Every job, with its goal, work and impact. Also papers, patents and skills | **The career** |
| `cybomeld/songs.js` | Every song and its address on each platform | **New songs** |
| `index.html`, `cybomeld/index.html` | Page structure | New sections only |
| `privacy/index.html` | Privacy page, German first, then English | When the site stores or loads something new (see Privacy) |
| `styles.css`, `cybomeld/cybomeld.css` | All styling; colours and fonts are variables at the top of `styles.css` | Visual changes |
| `main.js`, `cybomeld/page.js` | Build the pages from the files above | Behaviour changes only |
| `hexagons.js` | The hexagon tiles and the honeycomb they sit in, used by both pages | Rarely |
| `charts.js` | Draws the bar graphs from numbers in `projects.js` | New graph types |
| `viewer.js`, `models/*.js` | The 3D models on the project pages: turn, pull apart, pick out parts | Adding or fixing a model |
| `fx/portrait.js`, `fx/dive.js`, `fx/lattice.js` | The three moving scenes. `ship.js` and `printer.js` are parts of the dive | Changing a scene |
| `fx/kit.js`, `fx/kit3.js` | Shared engine: drawing loop, pointer, shaders, liquid, light | Rarely |
| `play/*.html`, `play/*.js` | Five small games, each a page and its script: `xray`, `heal`, `rust`, `sensor`, `print` | Changing a game |
| `cybomeld/player.js`, `lose-control.mp3` | Plays the song and lets the lattice hear it | A new song on top |
| `assets/stills` | A picture of every scene, shown while it loads or when it cannot run | After changing a scene |
| `assets/covers`, `figures`, `films` | Project covers, figures, sample films | Images and films |
| `assets/fonts` | The two fonts, their licences and `fonts.css`. Every page loads them from here, never from Google | Never |
| `assets/favicon.svg`, `link-preview*.jpg` | Tab icon and the pictures shown when a link is shared | Branding |
| `vendor/three.min.js` | Three.js r181 (MIT licence), bundled | Never |
| `.nojekyll` | Tells GitHub Pages to serve files as they are | Never |

## Adding or changing a project (`projects.js`)

Copy an existing object in `window.PROJECTS`. The comment above the list explains every field.

- The site sorts projects itself: science from the market down to the molecule, using each project's `scale` in the order of `SITE.scales`, then creative work.
- Each project tells one short story: `goal`, `role`, `outcome`, and at most three `stats`. Say what Toby did, not what the team did.
- `tile` is what shows inside its hexagon: a result of a few characters and what it means, such as `["93%", "better than the benchmark"]`.
- `SITE.highlights` picks the three projects shown first. Lead with business results, such as money raised or work won.
- `id` gives the project a direct link: `https://snowboardingtiger.github.io/#aerogel`. Opening a project adds a step to the browser's history, so Back closes it.
- `media` is what the viewer shows, in order. The first item opens first, and only the first three show before "more", so put the best three first. An outside player (`embed`, with `from`: whose it is) first says what that company receives and loads only after a tap.

```js
media: [
  { type: "play", play: "rust", name: "Play: beat the rust" },                          // a game from play/
  { type: "model", name: "3D model", model: "aerogel", caption: "Schematic model, not to scale." },
  { type: "chart", name: "Graph: uptake", title: "Fuel taken up (g/g)", unit: "",
    series: ["Graphene aerogel", "Polypropylene pad"],        // leave out for a single series
    bars: [{ label: "Diesel", values: [76, 14] }],            // add muted: true to a comparison bar
    caption: "Tested to ASTM F726." },
  { type: "image", name: "Making it", src: "assets/figures/aerogel-route.webp", alt: "...", caption: "..." },
  { type: "video", name: "Film", src: "assets/films/earbuds.mp4", poster: "assets/films/earbuds.webp" },
]
```

- **Covers:** 600 x 780 px WebP, under about 60 KB. The hexagon cuts off the corners, so keep the subject central. `crop: "50% 30%"` moves the picture inside it.
- **Figures:** WebP, 1800 px wide, under about 150 KB. Dark backgrounds (`#0a1030`) suit the page best.
- **Films:** MP4, under 5 MB each.

## Changing the career (`experience.js`)

The dive and the Experience section read the same list, newest job first.

- Each case has a `goal`, what Toby `did` and the `impact`, one or two short sentences each, plus the result in digits (`big`, `small`). With `project: "aerogel"` the case links to that project.
- `show` is how many cases are open at first. Put the strongest first and keep the weaker ones behind the button: readers average what they see, so a mildly good point next to a strong one makes both look weaker.
- `dive` makes the job a stop: a `scene` from `fx/dive.js`, the `size` on the ruler, one `line` with the result, and the games that open there (`play`). Leave it out if the job has no scene of its own.
- `https://snowboardingtiger.github.io/#job-sait` opens the page at a job.

## Adding a song (`cybomeld/songs.js`)

Copy a block to the top of `songs`, save the cover in `cybomeld/covers` (600 x 600 px WebP) and fill in the id from each platform's share link. A platform without an id is skipped for that song. The song on top of the page is `now`, with its file, its waveform and the moments that get a button. Use only his own recordings there: Spotify does not allow its audio to drive a visual.

## Moving scenes and games

- **The page must be complete without them.** Under every scene lies a picture from `assets/stills`. It shows while the scene loads, without WebGL 2, and for visitors who asked for less motion. All words are ordinary text in the page, never drawn in a scene.
- **Scrolling stays normal.** Nothing catches the mouse wheel, snaps or holds the page. The owner found an earlier version sticky.
- Only what is on screen draws (`when` in `run()`), and the picture gets coarser by itself on a slow computer.
- Shaders compile in the background. Before the first frame always wait for `k.settled()`, and for `renderer.compileAsync()` with Three.js, or the page freezes for a second or two.
- In a shader never raise a number to a power if it can be negative. One bad pixel spreads into black squares through the glow.
- **New game:** copy a page and its script from `play/`, add its name and hint to `LIST` in `fx/kit.js`, and give a project `{ type: "play", play: "<id>" }`. The site opens games in a frame that is made new each time. Changing the address of an existing frame would add a step to the browser's history.
- **New 3D model:** add an export to `models/science.js`. Each part has a name, a one-sentence `why`, an `explode` direction and a `build()` function that returns a Three.js object in its assembled position. The camera frames it automatically. Then use its export name as `model:` in `projects.js`.
- After changing a scene, replace its picture in `assets/stills`. For the dive and the Cybomeld page that is 1600 x 1000 px, and 780 x 1560 px (`-tall`) for narrow screens. For the portrait it is 2200 x 1000 px with the face 73.2% from the left, and 1600 x 1000 px (`-tall`) with the face in the middle, so that the still picture and the moving one lie exactly on top of each other.

## Privacy

What `privacy/index.html` says has to stay true, in German and in English:

- **No scripts from other companies.** Macht runs at the same address (`/macht`), so a script on this site could read what people keep in that app. The `Content-Security-Policy` line at the top of every page blocks foreign scripts, scripts written into a page, and sending anything to another server. Every new page needs the same line right after `charset`, and its scripts in files.
- **Nothing comes from other servers**, not even fonts, except the Spotify player, and that only after a tap on "Load the player".
- **Nothing is stored**, except `listen` in the browser: the music service a visitor chose on the Cybomeld page.
- To change any of this, ask the owner, then change the text and its date first. The words also live in the Macht project (`legal/privacy.md`, `legal/imprint.md`), so change them there too.

## Rules

1. **Facts only.** Use only what the owner has supplied or what is in his own records. Never invent or round up results. Keep "about" where a number is approximate.
2. **Keep the labels honest.** Models, simulations, games and illustrative curves must say so. Do not remove those captions.
3. **Say exactly what he did.** Work that a partner lab carried out was "planned and directed". ISO 13485 is practical experience, not a certificate.
4. **Confidentiality.** Do not name anonymised clients. Do not add process settings, compositions, UK patent application numbers or unpublished patent content. No phone number, street address or date of birth: what the imprint shows is the owner's decision.
5. Keep the site about his work. No filler such as copyright lines, "built with" credits or counters.
6. No new libraries, trackers, analytics or build step without the owner's approval.
7. Keep the look, with one job per colour: electric blue `#2f6bff` for science, neon purple `#b026ff` for creative work, sun yellow `#ffc83d` for whatever is selected, for results and for the main button. Fonts are Tektur (headlines) and Outfit (everything else). Two-series graphs use blue and amber, because blue and purple look alike to some colour-blind readers.
8. Keep text short and plain, with numbers as digits. Card titles should be about 35 characters or fewer.
9. Sound starts only after a press on Play. Keep it soft: no ripping, crackling or tearing noises.
10. Test at 1440, 669 and 390 px wide, with "reduce motion" on, and with no console errors, before asking to publish. Anything the Content-Security-Policy blocks shows up as a console error.

## Testing locally

```
python -m http.server 5510
```

Open http://localhost:5510, scroll to the end, open a project and a game, press Back, play the song, and check the console.
This simple server always sends whole files, so jumping within the song starts it again. GitHub Pages can send parts, and there it works.

## Publishing

GitHub Pages serves the `main` branch root. Commit and push to `main` after the owner's yes; nothing else is needed.
