/* The visitor sets the speed. Too slow overheats the metal, too fast leaves gaps. The right speed climbs as the part warms up. */
import { page, pointer, run, el, clamp, lerp, still } from "../fx/kit.js";
import { THREE, shared, finish } from "../fx/kit3.js";
import { makePrinter } from "../fx/printer.js";

const ui = page("print"), canvas = ui.canvas, { k, renderer, target, shoot, size } = shared(canvas), printer = makePrinter(renderer), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// ---- the speed scale at the top
const gauge = el("div", "say gauge"), ends = el("div", "ends"), line = el("div", "line"), zone = el("i", "zone"), mark = el("b", "mark"), word = el("p", ""); ends.append(el("span", "", "Too slow"), el("span", "", "Too fast")); line.append(zone, mark); gauge.append(ends, line, word); word.setAttribute("aria-live", "polite"); document.body.append(gauge);
const WIDE = 0.11, sweet = () => { const f = printer.share; return 0.36 + 0.26 * f + 0.09 * Math.sin(f * 15); }; // half the width of the zone, and where its middle is
let mode = "print", since = 0, L = 0, W = 1; const measure = () => { const r = line.getBoundingClientRect(); L = r.left; W = r.width; }; new ResizeObserver(measure).observe(line); measure();
const restart = () => { printer.clear(); mode = "print"; since = 0; };
const p = pointer(canvas, { path: () => [(L + W * sweet()) / Math.max(1, canvas.clientWidth), 0.5] });
ui.button("Start again", restart);
if (still) { printer.fill(1, true); mode = "show"; } // visitors who asked for less motion start with the finished part

const end = finish(k, { glow: 0.36, low: 0.95 }), say = (text) => { if (word.textContent !== text) word.textContent = text; }; let R, look = 0;
window.printing = { get mode() { return mode; }, get done() { return printer.share; }, get sound() { return printer.sound; }, get error() { return printer.error; }, jump: (f) => printer.fill(f) }; // for the tests
await renderer.compileAsync(printer.scene, camera); await k.settled();
run(canvas, {
  dpr: 1.6, least: 1.25,
  size(w, h) { size(w, h); R?.dispose(); R = target(w, h, { mip: true }); printer.size(h); },
  draw(t, dt) {
    p.update(t, dt); const w = canvas.clientWidth, h = canvas.clientHeight, asp = w / h, narrow = asp < 0.9;
    const v = clamp((p.x - L) / W, 0, 1), want = sweet(), off = v - want, bad = Math.sign(off) * clamp((Math.abs(off) - WIDE) / 0.26, 0, 1), printing = mode === "print" && (!still || p.used);
    if (!printing) since += dt; else if (printer.full) { mode = "show"; since = 0; }
    if (mode === "show" && since > 7 && !still) { mode = "melt"; since = 0; }
    if (mode === "melt") { printer.melt(Math.min(1, since / 3.5)); if (since > 3.5) restart(); }
    printer.step(dt, { layers: lerp(0.55, 1.4, v), off: bad, printing: mode === "print" && printing, still });
    // the scale
    zone.style.left = `${(want - WIDE) * 100}%`; zone.style.width = `${WIDE * 200}%`; mark.style.left = `${v * 100}%`; gauge.style.opacity = mode === "melt" ? 0 : 1; line.className = "line" + (bad ? "" : " ok"); line.style.visibility = ends.style.visibility = mode === "print" ? "" : "hidden";
    say(mode === "print" ? (bad < 0 ? "Too slow: it overheats" : bad > 0 ? "Too fast: it leaves gaps" : "Just right") : mode === "show" ? `${Math.round(printer.sound * 100)}% sound metal` : "");
    // camera
    look += ((p.x / w - 0.5) * (p.auto ? 0 : 1) - look) * (1 - Math.exp(-dt * 2)); const az = 0.16 + look * 0.16, up = 0.30, far = narrow ? 21.2 : 14.7, aim = narrow ? 1.0 : 2.28, side = narrow ? 0 : -0.75;
    camera.aspect = asp; camera.position.set(side + far * Math.cos(up) * Math.sin(az), aim + far * Math.sin(up), far * Math.cos(up) * Math.cos(az)); camera.lookAt(side, aim, 0); camera.updateProjectionMatrix();
    end(shoot(printer.scene, camera, R), asp, t);
  },
});
