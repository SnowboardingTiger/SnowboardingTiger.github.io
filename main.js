/* 3D hexagonal helix portfolio: plain JS, no libraries, no build step.
   Content comes from projects.js; see AGENTS.md before changing this file. */
(() => {
  "use strict";

  const SITE = window.SITE || {};
  const PROJECTS = window.PROJECTS || [];
  const CATS = SITE.categories || [];
  const SCALES = SITE.scales || [];
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, "0");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches; // these visitors get the list only
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ext = (a, url) => { a.href = url; if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; } return a; };

  // science from the smallest thing to the largest, then creative work
  const rank = (p) => (p.category === "science" ? SCALES.findIndex((s) => s.id === p.scale) : SCALES.length);
  PROJECTS.sort((a, b) => rank(a) - rank(b));

  /* ---------- text content ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const v = SITE[el.dataset.bind];
    if (v) el.textContent = v;
    else el.hidden = true; // empty optional line
  });
  if (SITE.name) document.title = `${SITE.headline || "Portfolio of"} ${SITE.nickname || SITE.name} | ${SITE.name}`;
  if (SITE.photo) {
    const img = $("#portrait-img");
    img.src = SITE.photo; img.alt = SITE.name || "Portrait";
    $("#portrait").hidden = false;
  }
  document.querySelectorAll("[data-cv]").forEach((a) => {
    if (SITE.cv) { a.href = SITE.cv; a.download = ""; a.hidden = false; }
  });
  if (SITE.email) {
    $("#mailto").href = `mailto:${SITE.email}`;
    $("#email").textContent = SITE.email;
  } else {
    $("#contact").hidden = true;
  }
  (SITE.links || []).filter((l) => l.url && l.url !== "#").forEach(({ label, url }) => {
    $("#links").append(ext(node("a", "btn", `${label} ↗`), url));
  });

  /* ---------- categories ---------- */
  const catOf = (id) => CATS.find((c) => c.id === id);
  let current = "all";

  const catWrap = $("#cats");
  [{ id: "all", label: "All" }, ...CATS].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.cat = c.id;
    const count = c.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.category === c.id).length;
    b.innerHTML = `<span class="lbl-long"></span><span class="lbl-short"></span><span class="count"></span>`;
    b.querySelector(".lbl-long").textContent = c.label;
    b.querySelector(".lbl-short").textContent = c.short || c.label; // shown on phones
    b.querySelector(".count").textContent = count;
    b.addEventListener("click", () => { setCategory(c.id); toWorkTop(); });
    catWrap.append(b);
  });

  /* ---------- highlights ---------- */
  (SITE.highlights || []).forEach(({ id, big, small }) => {
    const it = PROJECTS.find((p) => p.id === id);
    if (!it) return;
    const b = node("button", "hl");
    b.type = "button"; b.dataset.cat = it.category;
    const inner = node("span", "hl-inner"), img = node("img"), text = node("span", "hl-text");
    img.src = it.image; img.alt = "";
    text.append(node("strong", "", big), node("span", "hl-small", small), node("span", "hl-name mono", it.title));
    inner.append(img, text); b.append(inner);
    b.addEventListener("click", () => openProject(it));
    $("#hl-grid").append(b);
  });
  if (!$("#hl-grid").children.length) $("#highlights").hidden = true;

  /* ---------- cards, side ruler and list ---------- */
  const helix = $("#helix");
  const rail = $("#rail");
  const list = $("#project-list");
  let items = [], cards = [], railBtns = [], N = 0;

  const metaLine = (it) => [catOf(it.category)?.short, it.kind, it.year].filter(Boolean).join(" · ");
  // the heading a project sits under: its size, or its category for creative work
  const groupOf = (it) => SCALES.find((s) => it.category === "science" && s.id === it.scale) || { id: it.category, label: catOf(it.category)?.label || "", size: "" };

  function buildCards() {
    cards.forEach((c) => c.remove());
    rail.innerHTML = list.innerHTML = "";
    items = PROJECTS.filter((p) => current === "all" || p.category === current);
    N = items.length;
    let group = null, dots, rows;
    cards = items.map((it, i) => {
      const el = node("div", "card");
      el.dataset.cat = it.category;
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", `${it.title}, ${metaLine(it)}`);
      el.innerHTML = `
        <div class="face face-front"><div class="edge"></div><div class="inner">${it.image ? `<img src="${encodeURI(it.image)}" alt="" decoding="async" draggable="false">` : `<div class="art-gen"></div>`}</div></div>
        <div class="face face-back"><div class="edge"></div><div class="inner"></div></div>`;
      helix.append(el);
      wireCard(el, i);

      const g = groupOf(it);
      if (g.id !== group) {
        group = g.id;
        const li = node("li"); li.dataset.cat = it.category;
        li.append(node("span", "rail-size mono", g.size || catOf(it.category)?.short));
        dots = node("span", "rail-dots"); li.append(dots); rail.append(li);
        const sec = node("section"); sec.dataset.cat = it.category;
        const head = node("h3", "", g.label);
        if (g.size) head.append(node("span", "mono", g.size));
        rows = node("div", "rows"); sec.append(head, rows); list.append(sec);
      }
      const b = node("button");
      b.type = "button"; b.title = it.title;
      b.setAttribute("aria-label", `Go to ${it.title}`);
      b.addEventListener("click", () => goTo(i));
      dots.append(b);

      const row = node("button", "row");
      row.type = "button";
      row.append(node("span", "row-title", it.title), node("span", "row-kind", it.kind), node("span", "row-year", it.year));
      row.addEventListener("click", () => openProject(it));
      rows.append(row);
      return el;
    });
    railBtns = [...rail.querySelectorAll("button")];
    $("#hud-total").textContent = pad(N);
  }

  /* ---------- project dialog ---------- */
  const dlg = $("#detail");
  const view = $("#media-view"), cap = $("#media-cap"), tabs = $("#media-tabs");
  let live = null, turn = 0; // the mounted 3D model, and which request is current

  function clearView() {
    turn++;
    if (live) { live.dispose(); live = null; }
    view.innerHTML = ""; view.className = "view";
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
      tag.className = "mono";
      const size = (big) => { dlg.classList.toggle("enlarged", big); tag.textContent = big ? "Smaller" : "Enlarge"; b.setAttribute("aria-label", `${big ? "Shrink" : "Enlarge"} picture: ${m.name}`); };
      size(dlg.classList.contains("enlarged"));
      b.addEventListener("click", () => { size(!dlg.classList.contains("enlarged")); b.scrollIntoView({ block: "nearest" }); });
      b.append(img, tag); view.append(b);
    } else if (m.type === "video") {
      const v = document.createElement("video");
      v.src = m.src; v.poster = m.poster || ""; v.controls = true; v.playsInline = true; v.preload = "none";
      view.append(v);
    } else if (m.type === "embed") {
      const f = document.createElement("iframe");
      f.src = m.src; f.title = m.name + ": " + $("#detail-title").textContent;
      f.allow = "encrypted-media; clipboard-write; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin";
      view.append(f);
    } else if (m.type === "chart") {
      window.drawChart(view, m);
    } else if (m.type === "model") {
      const wait = document.createElement("p");
      wait.className = "wait mono"; wait.textContent = "Loading 3D model";
      view.append(wait);
      import("./viewer.js").then(async ({ mountModel }) => {
        if (mine !== turn) return;
        const v = await mountModel(view, m.model, { explode: m.explode ?? 0.35 });
        if (mine !== turn) { v.dispose(); return; }
        wait.remove(); live = v;
      }).catch((err) => { console.error(err); wait.textContent = "This 3D model needs WebGL, which is not available here."; });
    }
  }

  const SHOWN = 3; // tabs shown before "more"
  function openProject(it) {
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
    fill("#detail-links", it.links, ({ label, url }) => ext(node("a", "btn", label + " ↗"), url));

    dlg.showModal();
    dlg.scrollTop = 0;
    if (media.length) tabs.firstChild.click();
    if (it.id) history.replaceState(null, "", "#" + it.id);
  }
  $("#detail-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { clearView(); dlg.classList.remove("enlarged"); history.replaceState(null, "", location.pathname + location.search); });

  /* ---------- geometry ---------- */
  const work = $("#work");
  const portrait = $("#portrait");
  const stage = $("#stage");
  const scene = $("#scene");
  const root = document.documentElement;
  const PER_TURN = 6;                 // 6 cards per turn = a hexagonal tower
  const STEP = 360 / PER_TURN;        // degrees between cards
  const TILT = -6;                    // camera tilt (deg)
  const GAP = 1.16;                   // space between neighbouring cards (1 = edges touch)
  let W, H, R, PITCH, STEP_PX, workTop, vh;

  // drifting specks of light inside the beam
  const motes = $("#motes");
  for (let k = 0; k < 34; k++) {
    const m = document.createElement("i");
    const rnd = (a, b) => a + Math.random() * (b - a);
    m.style.cssText =
      `--x:${rnd(30, 70)}%;--y:${rnd(0, 60)}%;--s:${rnd(1.5, 3.6).toFixed(1)}px;` +
      `--d:${rnd(7, 16).toFixed(1)}s;--delay:${rnd(-16, 0).toFixed(1)}s;` +
      `--o:${rnd(0.35, 0.95).toFixed(2)};--sway:${rnd(-26, 26).toFixed(0)}px`;
    motes.append(m);
  }
  const beam = $("#beam");

  function layout() {
    vh = window.innerHeight;
    if (asList) return;
    const vw = window.innerWidth;
    W = Math.round(Math.max(170, Math.min(300, vw * 0.6, vh * 0.4)));
    H = Math.round(W * 1.3);
    R = (W * GAP) / (2 * Math.tan(Math.PI / PER_TURN)); // apothem of the hexagon
    PITCH = (H * 1.14) / PER_TURN;
    STEP_PX = 100; // one mouse-wheel notch, so one notch turns to the next project
    root.style.setProperty("--card-w", W + "px");
    root.style.setProperty("--card-h", H + "px");
    scene.style.perspective = Math.round(R * 4.2) + "px";
    work.style.height = vh + (N - 1) * STEP_PX + "px";
    workTop = work.getBoundingClientRect().top + window.scrollY;
  }

  /* ---------- scroll <-> spiral ---------- */
  const targetIndex = () => clamp((window.scrollY - workTop) / STEP_PX, 0, N - 1);
  let settled = 0; // the card the spiral last came to rest on
  function goTo(i) {
    i = settled = clamp(i, 0, N - 1);
    window.scrollTo({ top: workTop + i * STEP_PX, behavior: "smooth" });
  }

  let P = 0, prevP = 0, spread = 0, lean = 0, active = -1;
  let introStart = null, last = performance.now(), snapTimer = 0;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function setActive(i) {
    if (i === active) return;
    if (cards[active]) { cards[active].classList.remove("is-active"); railBtns[active].classList.remove("on"); }
    active = i;
    cards[i].classList.add("is-active");
    railBtns[i].classList.add("on");
    const it = items[i];
    stage.dataset.cat = it.category;          // turns the beam and glow blue or purple
    rail.querySelectorAll("li").forEach((li) => li.classList.toggle("on", li.contains(railBtns[i])));
    $("#hud-index").textContent = pad(i + 1);
    $("#hud-group").textContent = " · " + groupOf(it).label;
    $("#hud-title").textContent = it.title;
    $("#hud-meta").textContent = [it.kind, it.year].filter(Boolean).join(" · ");
    ["#hud-title", "#hud-meta"].forEach((s) => { const el = $(s); el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); });
  }
  $("#hud-open").addEventListener("click", () => openProject(items[active]));

  function setCategory(id) {
    current = id;
    catWrap.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === id)));
    buildCards();
    active = -1;
    if (asList) return;
    layout();
    P = prevP = targetIndex();
    introStart = null;                     // cards fly in again
    setActive(settled = clamp(Math.round(P), 0, N - 1));
  }
  const toWorkTop = () => { if (window.scrollY > work.offsetTop) window.scrollTo({ top: work.offsetTop }); };

  /* ---------- spiral or list ---------- */
  let asList = still;
  const viewBtn = $("#view-btn");
  function setView(listed) {
    asList = listed;
    work.classList.toggle("as-list", listed);
    stage.hidden = listed; list.hidden = !listed;
    viewBtn.textContent = listed ? "Spiral" : "List";
    viewBtn.setAttribute("aria-label", listed ? "Show the spiral" : "Show a plain list");
    if (listed) work.style.height = "";
    else setCategory(current);
  }
  viewBtn.hidden = still;
  viewBtn.addEventListener("click", () => { setView(!asList); toWorkTop(); });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // the portrait is the first card: it turns away as the page moves down the beam
    if (window.scrollY < vh) portrait.style.transform = `perspective(1100px) rotateY(${(window.scrollY / vh) * 80}deg)`;
    const box = work.getBoundingClientRect();
    if (asList || box.top > vh * 1.1 || box.bottom < 0) { requestAnimationFrame(frame); return; } // spiral not on screen

    // the spiral assembles itself when it comes into view
    if (introStart === null && box.top < vh * 0.65) introStart = now;
    const tIntro = introStart === null ? 0 : (now - introStart) / 1000;

    P += (targetIndex() - P) * (1 - Math.exp(-dt * 12));
    const vel = dt > 0 ? (P - prevP) / dt : 0;  // cards per second
    prevP = P;
    spread += (clamp(Math.abs(vel) * 0.045, 0, 0.24) - spread) * (1 - Math.exp(-dt * 6));
    lean += (clamp(vel * -1.6, -7, 7) - lean) * (1 - Math.exp(-dt * 6));

    helix.style.transform =
      `translate3d(0,0,${-R}px) rotateX(${TILT}deg) rotateZ(${lean * 0.25}deg) ` +
      `translateY(${-P * PITCH}px) rotateY(${-P * STEP}deg)`;
    // the beam counter-rotates so it always faces the viewer, like real light
    beam.style.transform = `translateY(${P * PITCH}px) rotateY(${P * STEP}deg)`;

    for (let i = 0; i < N; i++) {
      const d = i - P;
      const e = ease(clamp((tIntro - i * 0.07) / 1.1, 0, 1));
      const ang = (d * STEP * Math.PI) / 180;
      const front = (Math.cos(ang) + 1) / 2;
      const fade = clamp(1 - (Math.abs(d) - 2.6) / 1.8, 0, 1);
      const op = (0.1 + 0.9 * Math.pow(front, 1.6)) * fade * e;
      const c = cards[i];
      if (op < 0.01) { c.style.visibility = "hidden"; continue; }
      c.style.visibility = "visible";
      const r = R * (1 + spread) + (1 - e) * 1100;
      c.style.transform =
        `translateY(${i * PITCH - (1 - e) * 260}px) rotateY(${i * STEP - (1 - e) * 140}deg) ` +
        `translateZ(${r}px) rotateY(${lean}deg)`;
      c.style.opacity = op.toFixed(3);
      c.style.setProperty("--shine", Math.sin(ang).toFixed(3));
    }
    setActive(clamp(Math.round(P), 0, N - 1));
    requestAnimationFrame(frame);
  }

  // once scrolling stops, settle on a card, always onwards in the direction of travel and never back
  window.addEventListener("scroll", () => {
    if (asList) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      if (drag) return;
      const t = targetIndex(), y = window.scrollY;
      let i = Math.round(t);
      if (i === settled && Math.abs(t - i) > 0.1) i += Math.sign(t - i);
      settled = clamp(i, 0, N - 1);
      if (y <= workTop + 2 || y >= workTop + (N - 1) * STEP_PX - 2) return;
      if (Math.abs(t - settled) > 0.02) goTo(settled);
    }, 140);
  }, { passive: true });

  /* ---------- drag to spin (mouse + touch) ---------- */
  let drag = null, suppressClick = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".hud, .rail")) return;
    drag = { x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved) {
      const ax = Math.abs(e.clientX - drag.x), ay = Math.abs(e.clientY - drag.y);
      if (ax > 6 && ax > ay) { drag.moved = true; stage.classList.add("dragging"); }
      else if (ay > 10) { drag = null; return; }
      else return;
    }
    const dx = e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    window.scrollBy(0, (-dx / W) * STEP_PX * 1.15);
  });
  const endDrag = () => {
    if (drag && drag.moved) { suppressClick = true; setTimeout(() => (suppressClick = false), 0); }
    drag = null;
    stage.classList.remove("dragging");
    window.dispatchEvent(new Event("scroll")); // re-arm the snap
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  /* ---------- click / keyboard ---------- */
  function wireCard(c, i) {
    const act = () => (i === active ? openProject(items[i]) : goTo(i));
    c.addEventListener("click", () => { if (!suppressClick) act(); });
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    c.addEventListener("focus", () => { if (i !== active) goTo(i); });
  }
  window.addEventListener("keydown", (e) => {
    if (asList || dlg.open) return;
    const r = work.getBoundingClientRect();
    if (r.top > 1 || r.bottom < vh - 1) return; // only while the spiral fills the screen
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(settled + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(settled - 1); }
  });

  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 120); });

  /* ---------- start ---------- */
  catWrap.querySelector('[data-cat="all"]').setAttribute("aria-pressed", "true");
  const hash = location.hash.slice(1);
  if (asList || hash === "list") { buildCards(); setView(true); } else setView(false);
  layout();
  if (hash === "list") window.scrollTo(0, work.offsetTop);
  // links such as #aerogel open that project straight away
  const direct = items.findIndex((it) => it.id === hash);
  if (direct >= 0) { if (!asList) { window.scrollTo(0, workTop + direct * STEP_PX); settled = direct; } openProject(items[direct]); }
  if (still) return;
  P = prevP = targetIndex();
  requestAnimationFrame(frame);
  if (document.fonts) document.fonts.ready.then(layout);
})();
