/* Builds the Cybomeld page from songs.js. Plain JS, no libraries. */
(() => {
  "use strict";
  const { now, platforms, songs, extra } = window.CYBOMELD, $ = (s) => document.querySelector(s), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const out = (cls, text, url) => { const a = node("a", cls, text + " ↗"); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; };
  const min = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, month = (ym) => new Date(ym + "-15").toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  /* ---------- the songs: covers outside, length and platform inside ---------- */
  const has = (p) => songs.some((s) => s.ids[p.id]); let saved = null; try { saved = localStorage.getItem("listen"); } catch {}
  const tiles = songs.map((s) => Hexagons.tile({ cat: "creative", image: s.cover, title: s.title, big: min(s.seconds), small: month(s.released), url: "#" }));
  function choose(id) {
    const p = platforms.find((x) => x.id === id && has(x)) || platforms[0];
    songs.forEach((s, i) => { const q = s.ids[p.id] ? p : platforms.find((x) => s.ids[x.id]), a = tiles[i].a; a.href = q.song.replace("{id}", s.ids[q.id]); a.querySelector("small").textContent = `${month(s.released)}\non ${q.name}`; a.setAttribute("aria-label", `${s.title}, ${min(s.seconds)}, ${month(s.released)}. Opens in ${q.name}`); });
    $("#platforms").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === p.id)));
  }
  platforms.filter(has).forEach((p) => { const b = node("button", "", p.name); b.type = "button"; b.dataset.id = p.id; b.addEventListener("click", () => { choose(p.id); try { localStorage.setItem("listen", p.id); } catch {} }); $("#platforms").append(b); });
  choose(saved); Hexagons.comb($("#covers"), tiles, { most: 5, max: 250 });
  extra.forEach(([title, id]) => $("#extra").append(out("btn", title, "https://soundcloud.com/cybomeld/" + id)));
  platforms.forEach((p) => $("#follow").append(out("btn", p.name, p.page)));

  /* ---------- the song on top ---------- */
  if (matchMedia("(hover: hover)").matches) $("#hint").textContent = "Click the hexagons to play along.";
  $("#now-title").textContent = now.title; $("#now-kind").textContent = now.kind;
  const wave = $("#wave"), seek = $("#seek"), clock = $("#clock"), mini = $("#mini"), W = 6, bars = now.wave.map((v, i) => `<rect x="${i * W}" y="${(50 - v / 2).toFixed(1)}" width="${W - 2.2}" height="${v}" rx="1.4"/>`).join("");
  for (const cls of ["rest", "done"]) { const box = node("div", cls); box.innerHTML = `<svg viewBox="0 0 ${now.wave.length * W - 2.2} 100" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`; wave.prepend(box); } wave.append(...wave.querySelectorAll(".done"), seek);
  seek.max = now.seconds; let player = null, seen = true;
  const show = () => { const t = player && player.song.currentTime || 0; wave.style.setProperty("--at", (t / now.seconds) * 100 + "%"); clock.textContent = `${min(t)} / ${min(now.seconds)}`; };
  const changed = () => { show(); if (document.activeElement !== seek) seek.value = player ? player.song.currentTime : 0; seek.setAttribute("aria-valuetext", clock.textContent); mini.hidden = !player?.playing || seen; };
  const follow = () => { if (player?.playing) show(); requestAnimationFrame(follow); };
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; changed(); }).observe($("#stage"));

  import("./player.js").then(({ makePlayer }) => {
    player = makePlayer(now.file, $("#song"), { title: now.title, onchange: () => player && changed() });
    seek.addEventListener("input", () => player.seek(+seek.value)); mini.addEventListener("click", player.toggle);
    now.marks.forEach(([s, name]) => { const b = node("button", "", name); b.type = "button"; b.style.left = (s / now.seconds) * 100 + "%"; b.setAttribute("aria-label", `${name}, ${min(s)}`); b.addEventListener("click", () => { player.seek(s - (/drop/i.test(name) ? 240 / player.bpm : 0)); if (!player.playing) player.toggle(); }); $("#marks").append(b); }); // a drop starts one bar early
    changed(); requestAnimationFrame(follow);
    const plain = (err) => { $("#hint").hidden = true; if (err) console.warn("The lattice stays a picture:", err.message); };
    if (still || !window.WebGL2RenderingContext) return plain();
    return import("../fx/lattice.js").then(({ mountLattice }) => mountLattice($("#lattice"), { area: $("#stage"), player, when: () => seen, lift: 2.2 })).then(() => $("#stage").classList.add("drawn")).catch(plain);
  });
})();
