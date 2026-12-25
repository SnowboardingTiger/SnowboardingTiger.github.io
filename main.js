/* Builds the page from projects.js and experience.js: plain JS, no libraries, no build step.
   The moving pictures are modules in fx/, loaded once they are needed. See AGENTS.md before changing this file. */
(() => {
  "use strict";

  const SITE = window.SITE || {}, PROJECTS = window.PROJECTS || [], CAREER = window.EXPERIENCE || { jobs: [] };
  const CATS = SITE.categories || [], SCALES = SITE.scales || [];
  const GAMES = new Map(PROJECTS.flatMap((p) => (p.media || []).filter((m) => m.type === "play").map((m) => [m.play, m.name])));
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const { tidy } = window.Hexagons; // keeps a number and its unit on one line
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = tidy(text); return n; };
  const ext = (a, url) => { a.href = url; if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; } return a; };
  const button = (cls, text, act) => { const b = node("button", cls, text); b.type = "button"; if (act) b.addEventListener("click", act); return b; };
  const project = (id) => PROJECTS.find((p) => p.id === id);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let webgl = !!window.WebGL2RenderingContext; const NARROW = "(max-aspect-ratio: 23/20), (max-width: 899px)";
  const plain = () => { // no 3D here: pictures instead, the helmet half open, and no games
    webgl = false; document.documentElement.classList.remove("live"); document.documentElement.classList.add("no-gl");
    $("#portrait-still").querySelectorAll("source, img").forEach((n) => { const a = n.srcset ? "srcset" : "src"; n[a] = n.getAttribute(a).replace(/portrait(-tall)?\.webp/, "portrait-open$1.webp"); });
  };
  const moving = webgl && !still; // otherwise every scene stays a picture
  if (!webgl) plain(); document.documentElement.classList.toggle("live", moving);

  // science in the order of SITE.scales (market down to molecule), then creative work
  const rank = (p) => (p.category === "science" ? SCALES.findIndex((s) => s.id === p.scale) : SCALES.length);
  PROJECTS.sort((a, b) => rank(a) - rank(b));

  /* ---------- words ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => { const v = SITE[el.dataset.bind]; if (v) el.textContent = v; else el.hidden = true; });
  if (SITE.name) document.title = `${SITE.headline || "Portfolio of"} ${SITE.nickname || SITE.name} | ${SITE.name}`;
  (SITE.proof || []).forEach((t) => $("#proof").append(node("li", "", t)));
  $("#mailto").href = `mailto:${SITE.email}`; $("#email").append(node("span", "", SITE.email), " ", node("span", "", SITE.place));
  (SITE.links || []).filter((l) => l.url && l.url !== "#").forEach(({ label, url }) => $("#links").append(ext(node("a", "btn", `${label} ↗`), url)));

  const hexagon = (it, first, [big, small] = it.tile) => Hexagons.tile({ cat: it.category, image: it.image, crop: it.crop, title: it.title, big, small, first, act: () => openProject(it) });

  /* ---------- highlights: the number first, the picture inside ---------- */
  Hexagons.comb($("#trio"), (SITE.highlights || []).filter((h) => project(h.id)).map((h) => hexagon(project(h.id), "num", [h.big, h.small])), { big: true });

  /* ---------- the dive ---------- */
  const stops = CAREER.jobs.filter((j) => j.dive);
  stops.forEach((j, n) => {
    const li = node("li", "stop"), pic = node("picture"), tall = node("source"), img = node("img"), text = node("div", "stop-text"), act = node("div", "actions"), when = node("p", "when"), d = j.dive;
    tall.media = NARROW; tall.srcset = `assets/stills/dive-${d.scene}-tall.webp`; img.alt = ""; img.loading = "lazy"; if (!moving) img.src = `assets/stills/dive-${d.scene}.webp`; pic.append(tall, img);
    when.append(node("span", "size", d.size), j.when); text.append(when, node("h3", "", d.title), node("p", "result", d.line));
    d.play.forEach((id, i) => act.append(button(i ? "btn game-btn" : "btn btn-main game-btn", GAMES.get(id), () => openGame(id))));
    const more = node("a", "more-link", "What I did"); more.href = "#job-" + j.id; more.setAttribute("aria-label", `What I did: ${d.title}`); act.append(more);
    text.append(act); li.append(pic, text); $("#stops").append(li);
    const tick = node("a"); tick.append(node("span", "", d.size)); tick.href = "#dive"; tick.style.top = `${(n / (stops.length - 1)) * 100}%`; tick.setAttribute("aria-label", `${d.size}: ${d.title}`); tick.setAttribute("aria-current", String(!n)); $("#ruler").append(tick);
  });

  /* ---------- experience ---------- */
  CAREER.jobs.forEach((j) => {
    const art = node("article", "job"), head = node("header", "job-head"), who = node("div"), org = node("p", "org", j.org); art.id = "job-" + j.id;
    if (j.place) org.append(node("span", "", ", " + j.place)); who.append(node("h4", "", j.title), org); if (j.about) who.append(node("p", "about", j.about)); head.append(node("p", "when", j.when), who); art.append(head);
    const rest = [];
    j.cases.forEach((c, i) => {
      const it = project(c.project), row = node("div", "case"), dl = node("dl"), name = it ? button("case-name", it.title, () => openProject(it)) : node("p", "case-name", c.name);
      const cell = (label, text) => { const d = node("div"), dd = node("dd", "", text); d.append(node("dt", "", label), dd); dl.append(d); return [d, dd]; };
      cell("Goal", c.goal); cell("What I did", c.did); const [box, dd] = cell("Impact"); box.className = "impact"; dd.append(node("b", "", c.big), node("strong", "", c.small), c.impact);
      row.append(name, dl); art.append(row); if (i >= (j.show ?? 99)) rest.push(row);
    });
    if (j.also) { const ul = node("ul", "also"); j.also.forEach((t) => ul.append(node("li", "", t))); art.append(ul); rest.push(ul); }
    if (rest.length) {
      const n = rest.filter((r) => r.className === "case").length, b = button("btn unfold", n ? `Show ${n} more` : "Show more", () => { rest.forEach((r) => (r.hidden = false)); b.remove(); (rest[0].querySelector("button") || rest[0]).focus?.({ preventScroll: true }); });
      b.setAttribute("aria-label", `${b.textContent} from ${j.org}`); rest.forEach((r) => (r.hidden = true)); art.append(b); art.unfold = () => b.isConnected && b.click();
    }
    $(j.education ? "#education" : "#jobs").append(art);
  });
  (CAREER.papers || []).forEach((p) => { const li = node("li"), d = node("div"), t = p.url ? ext(node("a", "", p.title), p.url) : node("strong", "", p.title); d.append(t, node("small", "", p.role)); li.append(node("p", "kind", [p.kind, p.year].filter(Boolean).join(", ")), d); $("#papers").append(li); });
  (CAREER.skills || []).forEach(([k, v]) => { const d = node("div"); d.append(node("dt", "", k), node("dd", "", v)); $("#skills").append(d); });
  addEventListener("click", (e) => { const a = e.target.closest?.('a[href^="#job-"]'); if (a) $(a.getAttribute("href"))?.unfold?.(); }); // coming from the dive: show everything about that job

  /* ---------- all projects: hexagons or a plain list ---------- */
  const catOf = (id) => CATS.find((c) => c.id === id);
  const metaLine = (it) => [catOf(it.category)?.short, it.kind, it.year].filter(Boolean).join(", ");
  // the heading a project sits under in the list: its size, or its category for creative work
  const groupOf = (it) => SCALES.find((s) => it.category === "science" && s.id === it.scale) || { id: it.category, label: catOf(it.category)?.label || "", size: "" };
  const wall = $("#wall"), list = $("#project-list"), viewBtn = $("#view-btn"); let wallComb = null, listed = false, current = "all";
  const all = new Map(PROJECTS.map((p) => [p, hexagon(p, "pic")]));
  [{ id: "all", label: "All" }, ...CATS].forEach((c) => { const b = button("", null, () => setCategory(c.id)); b.dataset.cat = c.id; b.append(node("span", "lbl-long", c.label), node("span", "lbl-short", c.short || c.label)); $("#cats").append(b); });
  function setCategory(id) {
    current = id; const items = PROJECTS.filter((p) => id === "all" || p.category === id);
    $("#cats").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === id)));
    const tiles = items.map((p) => all.get(p)); if (wallComb) { wallComb.tiles.length = 0; wallComb.tiles.push(...tiles); wallComb.show = null; wallComb.lay(); } else wallComb = Hexagons.comb(wall, tiles);
    list.innerHTML = ""; let group = null, rows;
    items.forEach((it) => {
      const g = groupOf(it);
      if (g.id !== group) { group = g.id; const sec = node("section"), h = node("h3", "", g.label); sec.dataset.cat = it.category; if (g.size) h.append(node("span", "", g.size)); rows = node("div", "rows"); sec.append(h, rows); list.append(sec); }
      const row = button("row", null, () => openProject(it)); row.append(node("span", "row-title", it.title), node("span", "row-kind", it.kind), node("span", "row-year", it.year)); rows.append(row);
    });
  }
  function setView(l) { listed = l; wall.hidden = l; list.hidden = !l; viewBtn.textContent = l ? "Show as hexagons" : "Show as a list"; if (!l) wallComb?.lay(); }
  viewBtn.addEventListener("click", () => setView(!listed));

  /* ---------- project dialog ---------- */
  const dlg = $("#detail");
  const view = $("#media-view"), cap = $("#media-cap"), tabs = $("#media-tabs");
  let model = null, turn = 0, shown = null; // the mounted 3D model, which request is current, and which project is open

  function clearView() {
    turn++;
    if (model) { model.dispose(); model = null; }
    view.innerHTML = ""; view.className = "view"; view.removeAttribute("tabindex");
  }
  function showMedia(m) {
    clearView();
    if (m.type !== "image") dlg.classList.remove("enlarged");
    const mine = turn;
    view.classList.add("is-" + m.type);
    cap.textContent = m.caption || "";
    if (m.type === "image") {
      const b = document.createElement("button");
      b.type = "button"; b.className = "zoom";
      const img = document.createElement("img"), tag = document.createElement("span");
      img.src = m.src; img.alt = m.alt || m.caption || m.name;
      const size = (big) => { dlg.classList.toggle("enlarged", big); tag.textContent = big ? "Smaller" : "Enlarge"; b.setAttribute("aria-label", `${big ? "Shrink" : "Enlarge"} picture: ${m.name}`); };
      size(dlg.classList.contains("enlarged"));
      b.addEventListener("click", () => { size(!dlg.classList.contains("enlarged")); b.scrollIntoView({ block: "nearest" }); });
      b.append(img, tag); view.append(b);
    } else if (m.type === "video") {
      const v = document.createElement("video");
      v.src = m.src; v.poster = m.poster || ""; v.controls = true; v.playsInline = true; v.preload = "none";
      view.append(v);
    } else if (m.type === "embed") { // an outside player: first what that company receives, then a tap loads it. privacy/ says the same
      const ask = node("div", "ask"), more = node("a", "", "Privacy"); more.href = "privacy/";
      ask.append(node("p", "", `This player comes from ${m.from}. Once you load it, ${m.from} and its service providers receive your IP address and may store cookies.`), button("btn btn-main", "Load the player", () => {
        const f = node("iframe"); f.src = m.src; f.title = `${m.name}: ${$("#detail-title").textContent}`;
        f.allow = "encrypted-media; clipboard-write; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin";
        view.tabIndex = -1; ask.replaceWith(f); view.focus({ preventScroll: true }); // around the player, not in it: there Escape would belong to that company. Tab leads in
      }), more); view.append(ask);
    } else if (m.type === "play") { // on a big screen it runs right here, on a phone it opens full screen
      const here = webgl && fine && innerWidth > 899, img = node("img"), open = node("button", "btn btn-main", here ? "Full screen" : "Play");
      img.src = `assets/stills/${m.play}.webp`; img.alt = ""; view.append(img);
      if (here) { const f = node("iframe"); f.src = `play/${m.play}.html?pane`; f.title = m.name; view.append(f); }
      open.type = "button"; open.addEventListener("click", () => openGame(m.play)); if (webgl) view.append(open);
    } else if (m.type === "chart") {
      window.drawChart(view, m);
    } else if (m.type === "model") {
      const wait = document.createElement("p");
      wait.className = "wait"; wait.textContent = "Loading 3D model";
      view.append(wait);
      import("./viewer.js").then(async ({ mountModel }) => {
        if (mine !== turn) return;
        const v = await mountModel(view, m.model, { explode: m.explode ?? 0.35 });
        if (mine !== turn) { v.dispose(); return; }
        wait.remove(); model = v;
      }).catch((err) => { console.error(err); wait.textContent = "This 3D model needs WebGL, which is not available here."; });
    }
  }

  // An open project or game is a step in the browser's history, so Back closes it instead of leaving the site.
  const here = () => { const h = location.hash.slice(1), g = /^play-(\w+)$/.exec(h)?.[1]; return { project: PROJECTS.find((p) => p.id === h), game: GAMES.has(g) ? g : null }; };
  const step = (hash) => { history.scrollRestoration = "manual"; history.pushState({ open: hash }, "", "#" + hash); }; // the page behind does not move, so closing must not scroll it either
  const SHOWN = 3; // tabs shown before "more"
  function openProject(it) {
    shown = it;
    dlg.dataset.cat = it.category || "";
    $("#detail-kicker").textContent = metaLine(it);
    $("#detail-title").textContent = it.title;

    const media = it.media && it.media.length ? it.media : it.image ? [{ type: "image", name: "Image", src: it.image, alt: it.title }] : [];
    $(".media").hidden = !media.length;
    dlg.classList.toggle("no-media", !media.length);
    tabs.innerHTML = "";
    tabs.hidden = media.length < 2;
    media.forEach((m, i) => {
      const b = document.createElement("button");
      b.hidden = i >= SHOWN && media.length > SHOWN + 1;
      b.type = "button"; b.textContent = m.name; b.dataset.type = m.type;
      b.addEventListener("click", () => {
        tabs.querySelectorAll("button[data-type]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        showMedia(m);
      });
      tabs.append(b);
    });
    const extra = tabs.querySelectorAll("[hidden]");
    if (extra.length) {
      const more = node("button", "more", `+ ${extra.length} more`);
      more.type = "button";
      more.addEventListener("click", () => { extra.forEach((b) => (b.hidden = false)); more.remove(); extra[0].focus(); });
      tabs.append(more);
    }

    const fill = (sel, rows, make) => { const el = $(sel); el.innerHTML = ""; (rows || []).forEach((x) => el.append(make(x))); el.hidden = !(rows && rows.length); };
    const pair = ([a, b]) => { const d = node("div"); d.append(node("dt", "", a), node("dd", "", b)); return d; };
    fill("#detail-story", [["Goal", it.goal], ["My role", it.role], ["Outcome", it.outcome]].filter((x) => x[1]), pair);
    fill("#detail-stats", it.stats, pair);
    fill("#detail-list", it.list, ({ label, url }) => { const li = node("li"); li.append(ext(node("a", "", label), url)); return li; });
    fill("#detail-links", it.links, ({ label, url, main }) => ext(node("a", main ? "btn btn-main" : "btn", /^https?:/.test(url) ? label + " ↗" : label), url));

    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    if (media.length) tabs.firstChild.click();
    if (here().project !== it) step(it.id);
  }

  /* ---------- games, full screen ---------- */
  const game = $("#game"), busy = (Hexagons.busy = () => dlg.open || game.open);
  function openGame(id) {
    if (!webgl || !GAMES.has(id)) return;
    view.querySelectorAll("iframe").forEach((f) => (f.hidden = true)); // the small one on the project page rests meanwhile
    game.querySelector("iframe")?.remove(); const f = node("iframe"); f.src = `play/${id}.html`; f.title = GAMES.get(id); game.prepend(f); // a new frame each time: changing the address of an old one would add a step to the browser's history
    game.setAttribute("aria-label", GAMES.get(id)); if (!game.open) game.showModal(); f.focus();
    if (here().game !== id) step("play-" + id);
  }
  $("#game-close").addEventListener("click", () => game.close());
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data === "close" && game.open) game.close(); }); // Escape inside the game
  game.addEventListener("close", () => { game.querySelector("iframe")?.remove(); view.querySelectorAll("iframe").forEach((f) => (f.hidden = false)); if (here().game) history.back(); });

  $("#detail-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { clearView(); shown = null; dlg.classList.remove("enlarged"); if (here().project) history.back(); });
  addEventListener("popstate", () => {
    const at = here();
    if (!at.game && game.open) game.close();
    if (at.game && !game.open) openGame(at.game);
    if (at.project) { if (shown !== at.project) openProject(at.project); } else if (dlg.open && !at.game) dlg.close();
    setTimeout(() => (history.scrollRestoration = "auto"));
  });

  /* ---------- the moving pictures. Each one draws only while it is on screen and nothing covers it ---------- */
  const near = (el, margin, act) => { const o = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) { o.disconnect(); act(); } }, { rootMargin: margin }); o.observe(el); };
  const seen = (el) => { let on = false; new IntersectionObserver((es) => (on = es[es.length - 1].isIntersecting)).observe(el); return () => on && !busy(); };
  const once = (act) => { let p; return () => (p ||= act()); };
  const failed = (what) => (err) => { console.warn(`${what} stays a picture:`, err.message); if (/WebGL 2 is missing/.test(err.message)) plain(); };
  if (moving) {
    const hero = $("#hero"), dive = $("#dive"), music = $("#music");
    const startDive = once(() => import("./fx/dive.js").then(({ mountDive }) => mountDive({ canvas: $("#depth"), section: dive, stops: [...$("#stops").children], scenes: stops.map((j) => j.dive.scene), ruler: $("#ruler"), still: $("#dive-still"), when: seen(dive) }))
      .catch((err) => { document.documentElement.classList.remove("live"); $("#stops").querySelectorAll("img").forEach((n, i) => (n.src = `assets/stills/dive-${stops[i].dive.scene}.webp`)); failed("The dive")(err); }));
    import("./fx/portrait.js").then(({ mountPortrait }) => mountPortrait($("#portrait"), hero, { photo: "assets/toby-science.webp", name: (SITE.nickname || "Toby").toUpperCase(), when: seen(hero) }))
      .then(() => hero.classList.add("drawn")).catch(failed("The portrait")).then(() => setTimeout(startDive, 4200)); // the helmet has its moment first
    addEventListener("scroll", startDive, { once: true, passive: true }); // unless the visitor is already on the way
    near(music, "120% 0px", () => Promise.all([import("./fx/lattice.js"), import("./cybomeld/player.js")]).then(([{ mountLattice }, { makePlayer }]) => {
      const player = makePlayer("cybomeld/lose-control.mp3", $("#song")); return mountLattice($("#lattice"), { area: music, player, when: seen(music) });
    }).then(() => music.classList.add("drawn")).catch(failed("The lattice")));
  } else import("./cybomeld/player.js").then(({ makePlayer }) => makePlayer("cybomeld/lose-control.mp3", $("#song")));

  /* ---------- start ---------- */
  setView(location.hash === "#list"); setCategory("all");
  const at = here(), target = location.hash === "#list" ? $("#work") : !at.project && !at.game && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (target) { target.unfold?.(); requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" })); }
  // links such as #aerogel or #play-rust open that straight away, with the main page underneath
  if (at.project || at.game) { if (!history.state?.open) history.replaceState(null, "", location.pathname + location.search); if (at.project) openProject(at.project); else openGame(at.game); }
})();
