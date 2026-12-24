/* Hexagons with two faces: one shows, the other opens inside it under the cursor. Used on the main page and on cybomeld/.
   The look is in styles.css (.comb and .tile). This file lays them out like a honeycomb and moves the opening. */
window.Hexagons = (() => {
  "use strict";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), combs = [];
  const tidy = (s) => String(s).replace(/(\d) (?=(?:m|cm|mm|nm|µm|K|°C|kg|t|g)(?!\w))/g, "$1\u00a0"); // a number and its unit stay on one line
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = tidy(text); return n; };

  /** image + title on one face, big + small on the other. crop: which part of the picture to show, like "50% 70%". first: the face that shows ("pic" or "num"). Give it `act` (a button) or `url` (a link to another site). */
  function tile({ cat, image, crop, art, title, big, small, first = "pic", act, url }) {
    const a = node(url ? "a" : "button", "tile"), pic = node("span", "pic"), num = node("span", "num"), ring = node("span", "ring shut"), img = node("img"), words = node("span", "", title), b = node("b", "", big), longest = Math.max(...tidy(big).split(" ").map((w) => w.length));
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; } else { a.type = "button"; a.addEventListener("click", act); }
    a.dataset.cat = cat; a.setAttribute("aria-label", `${title}: ${big} ${small}`);
    if (art) pic.classList.add("art"); if (image) { img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.addEventListener("error", () => { img.remove(); pic.classList.add("art"); }); img.src = image; if (crop) img.style.objectPosition = crop; pic.append(img); } else pic.classList.add("art"); if (title.length > 34) words.className = "long"; pic.append(words);
    num.style.setProperty("--k", longest > 8 ? 0.135 : longest > 6 ? 0.165 : longest > 4 || big.length > 7 ? 0.195 : 0.235); num.append(b, node("small", "", small));
    const [out, inn] = first === "pic" ? [pic, num] : [num, pic]; inn.classList.add("in", "shut"); a.append(out, ring, inn);
    const m = { a, ring, inn, x: 0.5, y: 0.5, r: 0, tx: 0.5, ty: 0.5, over: false, open: false };
    const at = (e) => { const r = a.getBoundingClientRect(); m.tx = clamp((e.clientX - r.left) / r.width, 0, 1); m.ty = clamp((e.clientY - r.top) / r.height, 0, 1); };
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { at(e); m.over = true; } }); a.addEventListener("pointerleave", () => (m.over = false));
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { m.tx = m.ty = 0.5; m.over = true; } }); a.addEventListener("blur", () => (m.over = false));
    return m;
  }

  /** Rows whose lengths differ by one interlock like a honeycomb. Finds the most even rows for n hexagons, at most `most` wide. */
  function rowsFor(n, most) {
    let best = null, score = 1e9; const row = [];
    const go = (left) => {
      if (!left) { const uneven = row.reduce((s, v, i) => s + Math.abs(v - row[row.length - 1 - i]), 0), s = row.length * 10 + uneven * 4 - row[0] - row[row.length - 1]; if (s < score) { score = s; best = [...row]; } return; }
      if (row.length * 10 > score) return;
      const l = row[row.length - 1]; for (const v of row.length ? [l + 1, l - 1] : Array.from({ length: most }, (_, i) => most - i)) if (v > 0 && v <= most && v <= left) { row.push(v); go(left - v); row.pop(); }
    };
    go(n); return best || [n];
  }

  /** Lays the tiles out in `host`, and again when its width changes. big: one row of large ones (two and one on a phone). most: the widest row, max: the largest hexagon in pixels. */
  function comb(host, tiles, { big = false, most = 6, max } = {}) {
    const c = { host, tiles, seen: false, turn: 0, next: 0, show: null }; let wide = 0;
    c.lay = () => {
      const W = (wide = host.clientWidth), n = tiles.length; if (!W) return; let rows, w, brick = false; const gap = big ? 14 : W < 560 ? 7 : 10;
      if (big) { rows = W < 560 ? [2, 1] : [n]; w = Math.min(max || 350, (W - gap * (rows[0] - 1)) / rows[0]); }
      else if (W < 560) { brick = true; rows = Array.from({ length: Math.ceil(n / 2) }, (_, i) => Math.min(2, n - i * 2)); w = (W - gap) / 2.5; } // phones: two in a row, every second row moved by half
      else { rows = rowsFor(n, Math.min(most, W > 1000 ? 6 : W > 760 ? 5 : 4)); w = Math.min(max || (n < 12 ? 236 : 204), (W - gap * (Math.max(...rows) - 1)) / Math.max(...rows)); }
      const all = document.createDocumentFragment(); let k = 0;
      rows.forEach((len, i) => { const r = node("div", "line"); for (let j = 0; j < len; j++) r.append(tiles[k++].a); if (brick) r.style.transform = `translateX(${(i % 2 ? 1 : -1) * (w + gap) / 4 - (len === 1 ? (w + gap) / 2 : 0)}px)`; all.append(r); });
      host.style.setProperty("--w", w.toFixed(1) + "px"); host.style.setProperty("--gap", gap + "px"); c.w = w; host.replaceChildren(all);
    };
    c.lay(); new ResizeObserver(() => { if (host.clientWidth !== wide) c.lay(); }).observe(host);
    new IntersectionObserver((es) => (c.seen = es[es.length - 1].isIntersecting)).observe(host);
    host.addEventListener("click", () => tiles.forEach((m) => (m.over = false)));
    combs.push(c); return c;
  }

  const api = { tile, comb, tidy, busy: () => false }; // busy: replaced by the page, true while something covers the hexagons
  function move(now) {
    for (const c of combs) if (c.seen && !api.busy()) {
      const over = c.tiles.some((m) => m.over); // while nobody points at them, one opens now and then to show what they do
      if (over) c.next = now + 2600; else if (!c.next) c.next = now + 1500;
      else if (!still && now > c.next) { const vis = c.tiles.filter((m) => { const r = m.a.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight - 20; }); c.show = c.show ? null : vis[(c.turn += 5) % (vis.length || 1)]; c.next = now + (c.show ? 2300 : 1300); }
      for (const m of c.tiles) {
        m.open = m.over || (!over && m === c.show); if (!m.open && m.r === 0) continue;
        if (m.r < 0.02 && m.open) { m.x = m.over ? m.tx : 0.5; m.y = m.over ? m.ty : 0.5; }
        const e = still ? 1 : 0.15; m.x += (0.5 - m.x) * e; m.y += (0.5 - m.y) * e; m.r += ((m.open ? 0.6 : 0) - m.r) * e; if (!m.open && m.r < 0.012) m.r = 0;
        const s = m.a.style; m.ring.classList.toggle("shut", !m.r); m.inn.classList.toggle("shut", !m.r); s.setProperty("--x", m.x * 100 + "%"); s.setProperty("--y", m.y * 100 + "%"); s.setProperty("--r", (m.r * c.w).toFixed(1) + "px");
      }
    }
    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);
  return api;
})();
