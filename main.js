/* 3D hexagonal helix portfolio: plain JS, no libraries, no build step.
   Content comes from projects.js; see AGENTS.md before changing this file. */
(() => {
  "use strict";

  const SITE = window.SITE || {};
  const PROJECTS = window.PROJECTS || [];
  const CATS = SITE.categories || [];
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, "0");
  const flat = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (flat) document.documentElement.classList.add("flat");

  /* ---------- text content ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const v = SITE[el.dataset.bind];
    if (v) el.textContent = v;
    else if (el.classList.contains("lede")) el.hidden = true; // empty optional line
  });
  if (SITE.name) document.title = `${SITE.headline || "Portfolio of"} ${SITE.nickname || SITE.name} | ${SITE.name}`;
  if (SITE.photo) {
    const img = $("#portrait-img");
    img.src = SITE.photo; img.alt = SITE.name || "Portrait";
    $("#portrait").hidden = false;
  }
  if (!SITE.about) { $("#about").hidden = true; $("#nav-about").hidden = true; }
  if (SITE.email) {
    $("#mailto").href = `mailto:${SITE.email}`;
    $("#email").textContent = SITE.email;
  } else {
    $("#contact").hidden = true;
  }
  const links = $("#links");
  (SITE.links || []).filter((l) => l.url && l.url !== "#").forEach(({ label, url }) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = url; a.textContent = `${label} ↗`;
    if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
    li.append(a); links.append(li);
  });

  /* ---------- categories ---------- */
  const catOf = (id) => CATS.find((c) => c.id === id);
  const TINTS = {
    blue: ["var(--blue-rgb)", "var(--violet-rgb)"],
    purple: ["var(--violet-rgb)", "var(--blue-rgb)"],
    sun: ["var(--sun-rgb)", "var(--violet-rgb)"],
  };
  const DEFAULT_TINT = { science: "blue", creative: "purple" };
  let current = "all";

  function itemsFor(cat) {
    const list = PROJECTS.filter((p) => cat === "all" || p.category === cat).map((p) => ({ ...p, soon: false }));
    const min = SITE.minCards ?? 6;
    while (list.length < min) {
      list.push({ title: "Next project", kind: "", year: "", soon: true, category: cat === "all" ? "" : cat });
    }
    return list;
  }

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
    b.addEventListener("click", () => setCategory(c.id));
    catWrap.append(b);
  });

  /* ---------- cards ---------- */
  const helix = $("#helix");
  const ring = $("#ring");
  const rail = $("#rail");
  let items = [], cards = [], railBtns = [], N = 0;

  function artMarkup(it, n) {
    if (it.soon) return `<span class="big">${n}</span>`;
    if (it.image) return `<img src="${encodeURI(it.image)}" alt="" decoding="async" draggable="false">`;
    const [c1, c2] = TINTS[it.tint] || TINTS[DEFAULT_TINT[it.category]] || TINTS.blue;
    const ax = 22 + ((n * 37) % 30), ay = 26 + ((n * 53) % 34); // varied but stable per card
    return `<div class="art-gen" style="--c1:${c1};--c2:${c2};--ax:${ax}%;--ay:${ay}%"></div><span class="big">${n}</span>`;
  }
  const metaLine = (it) => [catOf(it.category)?.short, it.kind, it.year].filter(Boolean).join(" · ");

  function buildCards() {
    cards.forEach((c) => c.remove());
    rail.innerHTML = "";
    items = itemsFor(current);
    N = items.length;
    cards = items.map((it, i) => {
      const n = pad(i + 1);
      const el = document.createElement("div");
      el.className = "card" + (it.soon ? " soon" : "");
      if (it.category) el.dataset.cat = it.category;
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", it.soon ? `Card ${n}: next project` : `${it.title}, ${metaLine(it)}`);
      el.innerHTML = `
        <div class="face face-front"><div class="edge"></div><div class="inner">
          <div class="art">${artMarkup(it, n)}<span class="badge mono"></span></div>
          <div class="caption"><h3></h3><p class="mono"></p></div>
        </div></div>
        <div class="face face-back"><div class="edge"></div><div class="inner"><span class="num">${n}</span></div></div>`;
      el.querySelector("h3").textContent = it.title;
      el.querySelector(".caption p").textContent = it.soon ? "Coming soon" : [it.kind, it.year].filter(Boolean).join(" · ");
      const badge = el.querySelector(".badge");
      const cat = catOf(it.category);
      if (it.soon || !cat) badge.remove(); else badge.textContent = cat.short || cat.label;
      helix.append(el);
      wireCard(el, i);

      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Go to ${n}: ${it.title}`);
      b.title = it.title;
      b.addEventListener("click", () => goTo(i));
      li.append(b); rail.append(li);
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

  function openItem(i) {
    const it = items[i];
    if (!it || it.soon) return;
    dlg.dataset.cat = it.category || "";
    $("#detail-kicker").textContent = metaLine(it);
    $("#detail-title").textContent = it.title;
    $("#detail-blurb").textContent = it.blurb || "";

    const media = it.media && it.media.length ? it.media : it.image ? [{ type: "image", name: "Image", src: it.image, alt: it.title }] : [];
    $(".media").hidden = !media.length;
    dlg.classList.toggle("no-media", !media.length);
    tabs.innerHTML = "";
    tabs.hidden = media.length < 2;
    media.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = m.name; b.dataset.type = m.type;
      b.addEventListener("click", () => {
        tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        showMedia(m);
      });
      tabs.append(b);
    });

    const fill = (sel, list, make) => { const el = $(sel); el.innerHTML = ""; (list || []).forEach((x) => el.append(...[].concat(make(x)))); el.hidden = !(list && list.length); };
    const node = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
    fill("#detail-stats", it.stats, ([v, l]) => { const d = document.createElement("div"); d.append(node("dt", v), node("dd", l)); return d; });
    fill("#detail-points", it.points, (t) => node("li", t));
    fill("#detail-list", it.list, ({ label, url }) => { const li = document.createElement("li"), a = node("a", label); a.href = url; a.target = "_blank"; a.rel = "noopener"; li.append(a); return li; });
    fill("#detail-tags", (it.tags || []).slice(0, 5), (t) => node("li", t));
    const all = [...(it.link && it.link !== "#" ? [{ label: "Visit", url: it.link }] : []), ...(it.links || [])];
    fill("#detail-links", all, ({ label, url }) => { const a = node("a", label + " ↗"); a.className = "btn"; a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; });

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
  const stage = $("#stage");
  const scene = $("#scene");
  const root = document.documentElement;
  const PER_TURN = 6;                 // 6 cards per turn = a hexagonal tower
  const STEP = 360 / PER_TURN;        // degrees between cards
  const TILT = -6;                    // camera tilt (deg)
  const GAP = 1.16;                   // space between neighbouring cards (1 = edges touch)
  let W, H, R, PITCH, STEP_PX, workTop, vh;

  const RING_TEXT = `${(SITE.name || "").toUpperCase()} ⬡ ${CATS.map((c) => c.label.toUpperCase()).join(" ⬡ ")} ⬡ `;
  function buildRing() {
    ring.innerHTML = "";
    const r = R * 1.12;                          // apothem of the hexagon
    const half = r * Math.tan(Math.PI / 6);      // half the side length
    const perSide = Math.max(6, Math.floor((half * 2) / 16));
    let k = 0;
    for (let side = 0; side < 6; side++) {
      for (let j = 0; j < perSide; j++) {
        const x = -half + ((j + 0.5) * (half * 2)) / perSide;
        const s = document.createElement("span");
        s.textContent = RING_TEXT[k++ % RING_TEXT.length];
        s.style.transform = `rotateY(${side * 60}deg) translateZ(${r}px) translateX(${x}px)`;
        ring.append(s);
      }
    }
  }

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
    if (flat) return;
    vh = window.innerHeight;
    const vw = window.innerWidth;
    W = Math.round(Math.max(170, Math.min(300, vw * 0.6, vh * 0.4)));
    H = Math.round(W * 1.3);
    R = (W * GAP) / (2 * Math.tan(Math.PI / PER_TURN)); // apothem of the hexagon
    PITCH = (H * 1.14) / PER_TURN;
    // long lists scroll a little faster per card, so the whole spiral stays quick to browse
    STEP_PX = N > 12 ? Math.max(170, vh * 0.28) : Math.max(240, vh * 0.42);
    root.style.setProperty("--card-w", W + "px");
    root.style.setProperty("--card-h", H + "px");
    scene.style.perspective = Math.round(R * 4.2) + "px";
    work.style.height = vh + (N - 1) * STEP_PX + "px";
    workTop = work.getBoundingClientRect().top + window.scrollY;
    buildRing();
  }

  /* ---------- scroll <-> spiral ---------- */
  const targetIndex = () => clamp((window.scrollY - workTop) / STEP_PX, 0, N - 1);
  function goTo(i) {
    if (flat) return;
    i = clamp(i, 0, N - 1);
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
    $("#hud-index").textContent = pad(i + 1);
    $("#hud-title").textContent = it.title;
    $("#hud-meta").textContent = it.soon ? "Coming soon" : metaLine(it);
    $("#hud-open").disabled = it.soon;
    ["#hud-title", "#hud-meta"].forEach((s) => { const el = $(s); el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); });
  }
  $("#hud-open").addEventListener("click", () => openItem(active));

  function setCategory(id) {
    current = id;
    catWrap.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === id)));
    buildCards();
    active = -1;
    if (flat) return;
    layout();
    if (window.scrollY > workTop) window.scrollTo({ top: workTop }); // back to the first card
    P = prevP = targetIndex();
    introStart = null;                     // cards fly in again
    setActive(clamp(Math.round(P), 0, N - 1));
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // the spiral assembles itself when it comes into view
    if (introStart === null && work.getBoundingClientRect().top < vh * 0.65) introStart = now;
    const tIntro = introStart === null ? 0 : (now - introStart) / 1000;

    P += (targetIndex() - P) * (1 - Math.exp(-dt * 9));
    const vel = dt > 0 ? (P - prevP) / dt : 0;  // cards per second
    prevP = P;
    spread += (clamp(Math.abs(vel) * 0.045, 0, 0.24) - spread) * (1 - Math.exp(-dt * 6));
    lean += (clamp(vel * -1.6, -7, 7) - lean) * (1 - Math.exp(-dt * 6));

    helix.style.transform =
      `translate3d(0,0,${-R}px) rotateX(${TILT}deg) rotateZ(${lean * 0.25}deg) ` +
      `translateY(${-P * PITCH}px) rotateY(${-P * STEP}deg)`;
    ring.style.transform = `translateY(${P * PITCH + H * 0.62}px) rotateY(${P * STEP * 1.6 + now * 0.006}deg)`;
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

  // gentle snap to the nearest card once scrolling stops inside the spiral
  window.addEventListener("scroll", () => {
    if (flat) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      if (drag) return;
      const y = window.scrollY;
      if (y <= workTop + 2 || y >= workTop + (N - 1) * STEP_PX - 2) return;
      const t = targetIndex();
      if (Math.abs(t - Math.round(t)) > 0.02) goTo(Math.round(t));
    }, 170);
  }, { passive: true });

  /* ---------- drag to spin (mouse + touch) ---------- */
  let drag = null, suppressClick = false;
  stage.addEventListener("pointerdown", (e) => {
    if (flat || e.button !== 0 || e.target.closest(".hud, .rail, .cats")) return;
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
    const act = () => (flat || i === active ? openItem(i) : goTo(i));
    c.addEventListener("click", () => { if (!suppressClick) act(); });
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    c.addEventListener("focus", () => { if (!flat && i !== active) goTo(i); });
  }
  window.addEventListener("keydown", (e) => {
    if (flat || dlg.open) return;
    const r = work.getBoundingClientRect();
    if (r.top > 1 || r.bottom < vh - 1) return; // only while the spiral fills the screen
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
  });

  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 120); });

  /* ---------- start ---------- */
  catWrap.querySelector('[data-cat="all"]').setAttribute("aria-pressed", "true");
  buildCards();
  // links such as #aerogel open that project straight away
  const direct = items.findIndex((it) => it.id && "#" + it.id === location.hash);
  if (flat) { if (direct >= 0) openItem(direct); return; }
  layout();
  if (direct >= 0) { window.scrollTo(0, workTop + direct * STEP_PX); openItem(direct); }
  P = prevP = targetIndex();
  requestAnimationFrame(frame);
  if (document.fonts) document.fonts.ready.then(layout);
})();
